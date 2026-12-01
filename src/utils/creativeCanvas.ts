import QRCode from 'qrcode';
import {
  ArtworkPatternStyle,
  ColorEmotionMood,
  SecretMessagePayload,
  SecretMessageThemeId,
} from '../types/quote';
import { COLOR_EMOTION_PALETTES } from '../data/experiencesData';

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

export function renderColorEmotionCanvas(params: {
  quoteText: string;
  quoteAuthor: string;
  mood: ColorEmotionMood;
  paletteIndex: number;
  pattern: ArtworkPatternStyle;
  seed?: number;
}): HTMLCanvasElement | null {
  try {
    const palettes = COLOR_EMOTION_PALETTES[params.mood];
    const palette = palettes[params.paletteIndex % palettes.length] ?? palettes[0];
    const width = 1200;
    const height = 1200;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // 1. Multi-stop emotion gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, palette.bgStart);
    bgGrad.addColorStop(0.52, palette.bgMid);
    bgGrad.addColorStop(1, palette.bgEnd);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const seed = params.seed ?? 1;
    const pseudo = (n: number) => {
      const x = Math.sin(seed * 93.7 + n * 41.3) * 10000;
      return x - Math.floor(x);
    };

    // 2. Generative pattern layer
    if (params.pattern === 'orbs') {
      for (let i = 0; i < 6; i += 1) {
        const cx = (0.15 + pseudo(i * 3) * 0.7) * width;
        const cy = (0.15 + pseudo(i * 3 + 1) * 0.7) * height;
        const r = 180 + pseudo(i * 3 + 2) * 260;
        const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, r);
        grad.addColorStop(0, i % 2 === 0 ? `${palette.accentA}55` : `${palette.accentB}55`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (params.pattern === 'waves') {
      for (let layer = 0; layer < 5; layer += 1) {
        ctx.beginPath();
        const baseY = 260 + layer * 175;
        ctx.moveTo(0, height);
        ctx.lineTo(0, baseY);
        for (let x = 0; x <= width; x += 40) {
          const wave =
            Math.sin((x / width) * Math.PI * (2 + (layer % 2)) + seed + layer) *
            (55 + layer * 12);
          ctx.lineTo(x, baseY + wave);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle =
          layer % 2 === 0 ? `${palette.accentA}24` : `${palette.accentB}22`;
        ctx.fill();
      }
    } else if (params.pattern === 'constellation') {
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < 16; i += 1) {
        pts.push({
          x: 110 + pseudo(i * 2) * (width - 220),
          y: 110 + pseudo(i * 2 + 1) * (height - 220),
        });
      }
      ctx.strokeStyle = `${palette.accentA}44`;
      ctx.lineWidth = 2;
      for (let i = 0; i < pts.length - 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
        ctx.stroke();
      }
      for (let i = 0; i < pts.length; i += 1) {
        const glow = ctx.createRadialGradient(pts[i].x, pts[i].y, 2, pts[i].x, pts[i].y, 44);
        glow.addColorStop(0, i % 2 === 0 ? `${palette.accentA}aa` : `${palette.accentB}aa`);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pts[i].x, pts[i].y, 44, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = palette.textColor;
        ctx.beginPath();
        ctx.arc(pts[i].x, pts[i].y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // horizon
      const sunX = width * (0.35 + pseudo(5) * 0.3);
      const sunY = height * 0.44;
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 340);
      sunGrad.addColorStop(0, `${palette.accentB}88`);
      sunGrad.addColorStop(0.6, `${palette.accentA}33`);
      sunGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 340, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `${palette.accentA}2b`;
      ctx.fillRect(0, height * 0.62, width, height * 0.38);
      ctx.strokeStyle = `${palette.accentB}55`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(100, height * 0.62);
      ctx.lineTo(width - 100, height * 0.62);
      ctx.stroke();
    }

    // 3. Soft glass veil behind typography for clean contrast
    const pad = 110;
    ctx.fillStyle = palette.textColor === '#1f2330' || palette.textColor.startsWith('#1') || palette.textColor.startsWith('#2')
      ? 'rgba(255, 253, 249, 0.56)'
      : 'rgba(18, 17, 26, 0.48)';
    ctx.strokeStyle = `${palette.accentA}44`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pad, pad + 70, width - pad * 2, height - pad * 2 - 110, 36);
    ctx.fill();
    ctx.stroke();

    // 4. Mood & Palette metadata
    ctx.textAlign = 'center';
    ctx.fillStyle = palette.subTextColor;
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      `${params.mood.toUpperCase()}  ·  ${palette.name.toUpperCase()}`,
      width / 2,
      pad + 146
    );

    // 5. Quote body
    const maxW = width - pad * 2 - 140;
    const sizes = [50, 44, 38, 34, 30, 26];
    let chosenSize = 26;
    let lines: string[] = [];
    for (const s of sizes) {
      ctx.font = `500 ${s}px "Playfair Display", Georgia, serif`;
      const wrapped = wrapTextLines(ctx, `“${params.quoteText}”`, maxW);
      if (wrapped.length * (s * 1.45) <= 460) {
        chosenSize = s;
        lines = wrapped;
        break;
      }
      lines = wrapped;
    }

    ctx.fillStyle = palette.textColor;
    ctx.font = `500 ${chosenSize}px "Playfair Display", Georgia, serif`;
    const lh = chosenSize * 1.45;
    const startY = height / 2 - (lines.length * lh) / 2 + chosenSize * 0.45;
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startY + idx * lh);
    });

    // 6. Author & Footer
    ctx.fillStyle = palette.subTextColor;
    ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`— ${params.quoteAuthor}`, width / 2, height - pad - 135);

    ctx.font = '600 20px "Playfair Display", Georgia, serif';
    ctx.fillText('QuoteAura · Color Emotion', width / 2, height - pad - 82);

    return canvas;
  } catch {
    return null;
  }
}

export function downloadColorEmotionPng(params: {
  quoteText: string;
  quoteAuthor: string;
  mood: ColorEmotionMood;
  paletteIndex: number;
  pattern: ArtworkPatternStyle;
  seed?: number;
}): boolean {
  const canvas = renderColorEmotionCanvas(params);
  if (!canvas) return false;
  try {
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `quoteaura-emotion-${params.mood.toLowerCase()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}

export const SECRET_MESSAGE_THEMES: Record<
  SecretMessageThemeId,
  {
    name: string;
    bgStart: string;
    bgEnd: string;
    cardFill: string;
    accent: string;
    text: string;
    muted: string;
  }
> = {
  'velvet-lavender': {
    name: 'Velvet Lavender',
    bgStart: '#efeafd',
    bgEnd: '#fbe7de',
    cardFill: '#fffdf9',
    accent: '#6d5bd0',
    text: '#1f2024',
    muted: '#656072',
  },
  'warm-parchment': {
    name: 'Warm Parchment',
    bgStart: '#faf4e6',
    bgEnd: '#f1e3cb',
    cardFill: '#fffcf5',
    accent: '#9c6b2f',
    text: '#261e14',
    muted: '#6e5c45',
  },
  'midnight-gold': {
    name: 'Midnight Gold',
    bgStart: '#141320',
    bgEnd: '#241e38',
    cardFill: '#1d1b2b',
    accent: '#e5b869',
    text: '#f8f5ef',
    muted: '#b8b1c8',
  },
  'rose-dusk': {
    name: 'Rose Dusk',
    bgStart: '#fdf0f2',
    bgEnd: '#f5dce6',
    cardFill: '#fffbfd',
    accent: '#c25972',
    text: '#291a20',
    muted: '#6d4f5b',
  },
};

export function encodeSecretMessagePayload(
  payload: SecretMessagePayload
): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSecretMessagePayload(
  encoded: string
): SecretMessagePayload | null {
  try {
    const cleaned = encoded.trim().replace(/^#?secret=/, '');
    if (!cleaned) return null;
    const base64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4;
    const padded = pad ? base64 + '='.repeat(4 - pad) : base64;
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<SecretMessagePayload>;
    if (
      typeof parsed.quoteText !== 'string' ||
      typeof parsed.personalMessage !== 'string'
    ) {
      return null;
    }
    return {
      id: typeof parsed.id === 'string' ? parsed.id : `sec-${Date.now()}`,
      quoteText: parsed.quoteText,
      quoteAuthor:
        typeof parsed.quoteAuthor === 'string' ? parsed.quoteAuthor : 'Unknown',
      quoteCategory: parsed.quoteCategory ?? 'Wisdom',
      personalMessage: parsed.personalMessage,
      senderName:
        typeof parsed.senderName === 'string' && parsed.senderName.trim()
          ? parsed.senderName.trim()
          : 'A thoughtful friend',
      themeId:
        parsed.themeId && parsed.themeId in SECRET_MESSAGE_THEMES
          ? parsed.themeId
          : 'velvet-lavender',
      createdAt:
        typeof parsed.createdAt === 'string'
          ? parsed.createdAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function generateSecretQrDataUrl(
  value: string
): Promise<string | null> {
  try {
    return await QRCode.toDataURL(value, {
      width: 280,
      margin: 2,
      color: {
        dark: '#1f2024',
        light: '#fffdf9',
      },
    });
  } catch {
    return null;
  }
}

export function downloadSecretMessageCardPng(
  payload: SecretMessagePayload
): boolean {
  try {
    const theme = SECRET_MESSAGE_THEMES[payload.themeId];
    const width = 1200;
    const height = 900;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, theme.bgStart);
    bg.addColorStop(1, theme.bgEnd);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const pad = 76;
    ctx.fillStyle = theme.cardFill;
    ctx.strokeStyle = `${theme.accent}44`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, 32);
    ctx.fill();
    ctx.stroke();

    const innerLeft = pad + 72;
    const maxW = width - (pad + 72) * 2;

    ctx.textAlign = 'left';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('SECRET QUOTE MESSAGE · QUOTEAURA', innerLeft, pad + 82);

    ctx.fillStyle = theme.text;
    ctx.font = '500 36px "Playfair Display", Georgia, serif';
    const qLines = wrapTextLines(ctx, `“${payload.quoteText}”`, maxW).slice(0, 5);
    qLines.forEach((line, idx) => {
      ctx.fillText(line, innerLeft, pad + 170 + idx * 52);
    });

    const authorY = pad + 185 + qLines.length * 52;
    ctx.fillStyle = theme.muted;
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`— ${payload.quoteAuthor}`, innerLeft, authorY);

    // Personal note box
    const noteTop = authorY + 48;
    ctx.fillStyle = `${theme.accent}12`;
    ctx.beginPath();
    ctx.roundRect(innerLeft, noteTop, maxW, 210, 20);
    ctx.fill();

    ctx.fillStyle = theme.accent;
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Personal Note', innerLeft + 28, noteTop + 42);

    ctx.fillStyle = theme.text;
    ctx.font = '400 24px "Plus Jakarta Sans", system-ui, sans-serif';
    const noteLines = wrapTextLines(ctx, payload.personalMessage, maxW - 56).slice(0, 4);
    noteLines.forEach((line, idx) => {
      ctx.fillText(line, innerLeft + 28, noteTop + 86 + idx * 34);
    });

    ctx.fillStyle = theme.muted;
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      `From ${payload.senderName || 'a thoughtful friend'}`,
      innerLeft,
      height - pad - 56
    );

    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `quoteaura-secret-message.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}

export function downloadRemixCardPng(params: {
  text: string;
  authorLabel: string;
  themeId: string;
}): boolean {
  try {
    const isNight = params.themeId === 'midnight';
    const isPeach = params.themeId === 'peach';
    const bgStart = isNight ? '#161421' : isPeach ? '#fff2eb' : '#faf6f0';
    const bgEnd = isNight ? '#282044' : isPeach ? '#fad8cb' : '#ebe3fa';
    const cardFill = isNight ? '#1f1c2e' : '#fffdf9';
    const textColor = isNight ? '#f8f5ff' : '#1f2024';
    const accentColor = isNight ? '#b9acff' : isPeach ? '#c45b3e' : '#5b49be';

    const width = 1200;
    const height = 900;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, bgStart);
    bg.addColorStop(1, bgEnd);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const pad = 76;
    ctx.fillStyle = cardFill;
    ctx.strokeStyle = `${accentColor}40`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, 32);
    ctx.fill();
    ctx.stroke();

    const innerLeft = pad + 76;
    const maxW = width - innerLeft * 2;
    ctx.textAlign = 'left';
    ctx.fillStyle = accentColor;
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('ORIGINAL QUOTE REMIX', innerLeft, pad + 88);

    ctx.fillStyle = textColor;
    ctx.font = '500 44px "Playfair Display", Georgia, serif';
    const lines = wrapTextLines(ctx, `“${params.text}”`, maxW);
    const lh = 64;
    const startY = height / 2 - (lines.length * lh) / 2 + 24;
    lines.forEach((line, idx) => {
      ctx.fillText(line, innerLeft, startY + idx * lh);
    });

    ctx.fillStyle = accentColor;
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`— ${params.authorLabel}`, innerLeft, height - pad - 64);

    ctx.textAlign = 'right';
    ctx.font = '600 20px "Playfair Display", Georgia, serif';
    ctx.fillText('QuoteAura', width - innerLeft, height - pad - 64);

    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = 'quoteaura-original-remix.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}
