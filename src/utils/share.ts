import { Quote } from '../types/quote';
import { nativeCopyText } from './nativeAndroid';

export type QuoteCardThemeId =
  | 'warm-cream'
  | 'twilight-lavender'
  | 'peach-sunset'
  | 'midnight-ink'
  | 'sage-mist';

export interface QuoteCardTheme {
  id: QuoteCardThemeId;
  name: string;
  swatchStart: string;
  swatchEnd: string;
  bgStart: string;
  bgEnd: string;
  glowTop: string;
  glowBottom: string;
  cardFill: string;
  cardBorder: string;
  categoryColor: string;
  quoteMarkColor: string;
  textColor: string;
  authorColor: string;
  dividerColor: string;
  footerColor: string;
}

export const QUOTE_CARD_THEMES: QuoteCardTheme[] = [
  {
    id: 'warm-cream',
    name: 'Warm Cream',
    swatchStart: '#faf6f0',
    swatchEnd: '#dfd4f6',
    bgStart: '#faf6f0',
    bgEnd: '#f1e9f7',
    glowTop: 'rgba(139, 124, 246, 0.2)',
    glowBottom: 'rgba(244, 169, 142, 0.24)',
    cardFill: 'rgba(255, 253, 249, 0.92)',
    cardBorder: 'rgba(222, 212, 198, 0.9)',
    categoryColor: '#5b49be',
    quoteMarkColor: 'rgba(233, 139, 107, 0.36)',
    textColor: '#1f2024',
    authorColor: '#4a4752',
    dividerColor: 'rgba(222, 212, 198, 0.85)',
    footerColor: '#7d7887',
  },
  {
    id: 'twilight-lavender',
    name: 'Twilight',
    swatchStart: '#1f1a33',
    swatchEnd: '#7c6be6',
    bgStart: '#161421',
    bgEnd: '#271f42',
    glowTop: 'rgba(167, 152, 245, 0.28)',
    glowBottom: 'rgba(244, 169, 142, 0.18)',
    cardFill: 'rgba(28, 25, 43, 0.88)',
    cardBorder: 'rgba(167, 152, 245, 0.26)',
    categoryColor: '#c4b5fd',
    quoteMarkColor: 'rgba(244, 169, 142, 0.38)',
    textColor: '#f8f5ff',
    authorColor: '#d5cff0',
    dividerColor: 'rgba(167, 152, 245, 0.2)',
    footerColor: '#9f96c4',
  },
  {
    id: 'peach-sunset',
    name: 'Peach Glow',
    swatchStart: '#fff1ea',
    swatchEnd: '#f4a98e',
    bgStart: '#fff3ec',
    bgEnd: '#fbe0d6',
    glowTop: 'rgba(244, 169, 142, 0.32)',
    glowBottom: 'rgba(167, 152, 245, 0.18)',
    cardFill: 'rgba(255, 251, 248, 0.9)',
    cardBorder: 'rgba(239, 192, 174, 0.85)',
    categoryColor: '#b45338',
    quoteMarkColor: 'rgba(139, 124, 246, 0.28)',
    textColor: '#291d1a',
    authorColor: '#5f4740',
    dividerColor: 'rgba(235, 194, 178, 0.8)',
    footerColor: '#8f7269',
  },
  {
    id: 'midnight-ink',
    name: 'Midnight',
    swatchStart: '#0f121a',
    swatchEnd: '#3b4263',
    bgStart: '#0e1017',
    bgEnd: '#1a2030',
    glowTop: 'rgba(129, 140, 248, 0.22)',
    glowBottom: 'rgba(94, 234, 212, 0.12)',
    cardFill: 'rgba(20, 24, 36, 0.9)',
    cardBorder: 'rgba(148, 163, 184, 0.2)',
    categoryColor: '#a5b4fc',
    quoteMarkColor: 'rgba(165, 180, 252, 0.32)',
    textColor: '#f8fafc',
    authorColor: '#cbd5e1',
    dividerColor: 'rgba(148, 163, 184, 0.18)',
    footerColor: '#8b97ab',
  },
  {
    id: 'sage-mist',
    name: 'Sage Mist',
    swatchStart: '#f2f6f2',
    swatchEnd: '#cde0d3',
    bgStart: '#f3f7f3',
    bgEnd: '#e3ede5',
    glowTop: 'rgba(116, 168, 138, 0.24)',
    glowBottom: 'rgba(244, 169, 142, 0.16)',
    cardFill: 'rgba(253, 255, 253, 0.92)',
    cardBorder: 'rgba(196, 214, 200, 0.9)',
    categoryColor: '#2d6a4f',
    quoteMarkColor: 'rgba(45, 106, 79, 0.22)',
    textColor: '#1b2621',
    authorColor: '#45594f',
    dividerColor: 'rgba(196, 214, 200, 0.8)',
    footerColor: '#6d8277',
  },
];

export function formatQuoteForShare(quote: Quote): string {
  return `"${quote.text}" — ${quote.author}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  return nativeCopyText(text);
}

export function getSocialShareUrls(quote: Quote) {
  const formatted = formatQuoteForShare(quote);
  const encodedText = encodeURIComponent(formatted);
  const encodedSubject = encodeURIComponent(`Quote by ${quote.author} · QuoteAura`);

  return {
    x: `https://twitter.com/intent/tweet?text=${encodedText}`,
    whatsapp: `https://wa.me/?text=${encodedText}`,
    linkedin: `https://www.linkedin.com/feed/?shareActive=true&text=${encodedText}`,
    email: `mailto:?subject=${encodedSubject}&body=${encodedText}`,
  };
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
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

export function renderQuoteCardCanvas(
  quote: Quote,
  themeId: QuoteCardThemeId
): HTMLCanvasElement | null {
  try {
    const theme =
      QUOTE_CARD_THEMES.find((t) => t.id === themeId) ?? QUOTE_CARD_THEMES[0];

    const width = 1200;
    const height = 900;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // 1. Base gradient background
    const bgGradient = ctx.createLinearGradient(0, 0, width, height);
    bgGradient.addColorStop(0, theme.bgStart);
    bgGradient.addColorStop(1, theme.bgEnd);
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // 2. Soft corner radial glows
    const topGlow = ctx.createRadialGradient(
      width * 0.84,
      height * 0.16,
      40,
      width * 0.84,
      height * 0.16,
      520
    );
    topGlow.addColorStop(0, theme.glowTop);
    topGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, width, height);

    const bottomGlow = ctx.createRadialGradient(
      width * 0.16,
      height * 0.86,
      40,
      width * 0.16,
      height * 0.86,
      480
    );
    bottomGlow.addColorStop(0, theme.glowBottom);
    bottomGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bottomGlow;
    ctx.fillRect(0, 0, width, height);

    // 3. Elevated inner editorial card frame
    const pad = 72;
    const cardW = width - pad * 2;
    const cardH = height - pad * 2;
    ctx.fillStyle = theme.cardFill;
    ctx.strokeStyle = theme.cardBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pad, pad, cardW, cardH, 32);
    ctx.fill();
    ctx.stroke();

    const innerLeft = pad + 76;
    const innerRight = width - pad - 76;
    const maxTextWidth = innerRight - innerLeft;

    // 4. Category header & subtle quote mark
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.categoryColor;
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    const headerLabel = quote.isCustom
      ? `${quote.category}  ·  Personal Quote`
      : quote.category;
    ctx.fillText(headerLabel, innerLeft, pad + 88);

    ctx.fillStyle = theme.quoteMarkColor;
    ctx.font = '700 120px Georgia, serif';
    ctx.fillText('“', innerLeft - 6, pad + 206);

    // 5. Adaptive quote typography so both short and long quotes fit cleanly
    const bodyTop = pad + 220;
    const bodyBottom = height - pad - 155;
    const maxBodyHeight = bodyBottom - bodyTop;

    const candidateSizes = [52, 46, 42, 38, 34, 30, 26];
    let chosenSize = 26;
    let chosenLines: string[] = [];

    for (const size of candidateSizes) {
      ctx.font = `500 ${size}px "Playfair Display", Georgia, serif`;
      const wrapped = wrapTextLines(ctx, `“${quote.text}”`, maxTextWidth);
      const lineHeight = size * 1.44;
      if (wrapped.length * lineHeight <= maxBodyHeight) {
        chosenSize = size;
        chosenLines = wrapped;
        break;
      }
      chosenLines = wrapped;
    }

    ctx.fillStyle = theme.textColor;
    ctx.font = `500 ${chosenSize}px "Playfair Display", Georgia, serif`;
    const lineHeight = chosenSize * 1.44;
    const blockHeight = chosenLines.length * lineHeight;
    const startY =
      bodyTop + Math.max(0, (maxBodyHeight - blockHeight) / 2) + chosenSize * 0.85;

    chosenLines.forEach((line, idx) => {
      ctx.fillText(line, innerLeft, startY + idx * lineHeight);
    });

    // 6. Subtle hairline divider & footer (Author + QuoteAura branding)
    const dividerY = height - pad - 118;
    ctx.strokeStyle = theme.dividerColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(innerLeft, dividerY);
    ctx.lineTo(innerRight, dividerY);
    ctx.stroke();

    const footerY = height - pad - 62;
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.authorColor;
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`— ${quote.author}`, innerLeft, footerY);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.footerColor;
    ctx.font = '600 20px "Playfair Display", Georgia, serif';
    ctx.fillText('QuoteAura', innerRight, footerY);

    return canvas;
  } catch {
    return null;
  }
}

export function renderQuoteCardDataUrl(
  quote: Quote,
  themeId: QuoteCardThemeId
): string | null {
  const canvas = renderQuoteCardCanvas(quote, themeId);
  if (!canvas) return null;
  try {
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export async function renderQuoteCardBlob(
  quote: Quote,
  themeId: QuoteCardThemeId
): Promise<Blob | null> {
  const canvas = renderQuoteCardCanvas(quote, themeId);
  if (!canvas) return null;
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    } catch {
      resolve(null);
    }
  });
}

export function downloadQuoteCardPng(
  quote: Quote,
  themeId: QuoteCardThemeId
): boolean {
  const dataUrl = renderQuoteCardDataUrl(quote, themeId);
  if (!dataUrl) return false;
  try {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `quoteaura-${quote.id}-${themeId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}
