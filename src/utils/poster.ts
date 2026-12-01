import {
  PosterDesignConfig,
  PosterFontStyle,
  PosterTemplate,
  Quote,
} from '../types/quote';

export const POSTER_WIDTH = 1200;
export const POSTER_HEIGHT = 1500;

export const POSTER_TEMPLATES: PosterTemplate[] = [
  // Gradients
  {
    id: 'warm-lavender',
    name: 'Warm Lavender',
    type: 'gradient',
    bgStart: '#faf5ef',
    bgEnd: '#e6dcf8',
    textColor: '#221f29',
    accentColor: '#6d5bd0',
  },
  {
    id: 'peach-sunset',
    name: 'Peach Sunset',
    type: 'gradient',
    bgStart: '#fff3ec',
    bgEnd: '#f7cfc0',
    textColor: '#2a1d19',
    accentColor: '#b45338',
  },
  {
    id: 'twilight-dusk',
    name: 'Twilight Dusk',
    type: 'gradient',
    bgStart: '#181526',
    bgEnd: '#322652',
    textColor: '#f8f5ff',
    accentColor: '#c4b5fd',
  },
  {
    id: 'sage-breeze',
    name: 'Sage Breeze',
    type: 'gradient',
    bgStart: '#f2f7f3',
    bgEnd: '#d5e6da',
    textColor: '#1b2620',
    accentColor: '#2d6a4f',
  },
  {
    id: 'oceanic-mist',
    name: 'Oceanic Mist',
    type: 'gradient',
    bgStart: '#eef4fc',
    bgEnd: '#d1dff6',
    textColor: '#1a2438',
    accentColor: '#3f5ca8',
  },
  {
    id: 'midnight-plum',
    name: 'Midnight Plum',
    type: 'gradient',
    bgStart: '#14111d',
    bgEnd: '#2e1d35',
    textColor: '#faf4f8',
    accentColor: '#f4a98e',
  },

  // Elegant Solid Colors
  {
    id: 'editorial-cream',
    name: 'Editorial Cream',
    type: 'solid',
    bgStart: '#faf6f0',
    bgEnd: '#faf6f0',
    textColor: '#1f2024',
    accentColor: '#6d5bd0',
  },
  {
    id: 'charcoal-slate',
    name: 'Charcoal Slate',
    type: 'solid',
    bgStart: '#1b1b22',
    bgEnd: '#1b1b22',
    textColor: '#f5f3ef',
    accentColor: '#f4a98e',
  },
  {
    id: 'soft-blush',
    name: 'Soft Blush',
    type: 'solid',
    bgStart: '#f9ece7',
    bgEnd: '#f9ece7',
    textColor: '#2b1e1b',
    accentColor: '#a5482e',
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    type: 'solid',
    bgStart: '#e5efe7',
    bgEnd: '#e5efe7',
    textColor: '#1a2720',
    accentColor: '#2f6b4f',
  },
  {
    id: 'deep-midnight',
    name: 'Deep Midnight',
    type: 'solid',
    bgStart: '#111624',
    bgEnd: '#111624',
    textColor: '#f4f7fb',
    accentColor: '#9fb4f5',
  },
  {
    id: 'linen-sand',
    name: 'Linen Sand',
    type: 'solid',
    bgStart: '#efe7da',
    bgEnd: '#efe7da',
    textColor: '#29241e',
    accentColor: '#8c5a3c',
  },
];

export const DEFAULT_POSTER_DESIGN: PosterDesignConfig = {
  templateId: 'warm-lavender',
  backgroundType: 'gradient',
  bgStart: '#faf5ef',
  bgEnd: '#e6dcf8',
  textColor: '#221f29',
  accentColor: '#6d5bd0',
  fontStyle: 'editorial',
  alignment: 'center',
  decoration: 'sparkles',
};

function parseHexColor(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return { r: r || 0, g: g || 0, b: b || 0 };
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return {
      r: Number.isNaN(r) ? 32 : r,
      g: Number.isNaN(g) ? 32 : g,
      b: Number.isNaN(b) ? 32 : b,
    };
  }
  return { r: 32, g: 32, b: 36 };
}

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = parseHexColor(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function isLightColor(hex: string): boolean {
  const { r, g, b } = parseHexColor(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}

function getFontDeclaration(style: PosterFontStyle, size: number): string {
  switch (style) {
    case 'italic':
      return `italic 500 ${size}px "Playfair Display", Georgia, serif`;
    case 'modern':
      return `600 ${size}px "Plus Jakarta Sans", system-ui, sans-serif`;
    case 'classic':
      return `400 ${size}px Georgia, "Times New Roman", serif`;
    case 'editorial':
    default:
      return `500 ${size}px "Playfair Display", Georgia, serif`;
  }
}

function wrapPosterText(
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

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotationRad: number,
  fill: string,
  veinStroke: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotationRad);

  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(
    size * 0.68,
    -size * 0.45,
    size * 0.68,
    size * 0.45,
    0,
    size
  );
  ctx.bezierCurveTo(
    -size * 0.68,
    size * 0.45,
    -size * 0.68,
    -size * 0.45,
    0,
    -size
  );
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = veinStroke;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.78);
  ctx.lineTo(0, size * 0.85);
  ctx.stroke();

  ctx.restore();
}

function drawDecorations(
  ctx: CanvasRenderingContext2D,
  config: PosterDesignConfig
) {
  const w = POSTER_WIDTH;
  const h = POSTER_HEIGHT;
  const accentSoft = rgba(config.accentColor, 0.24);
  const accentMed = rgba(config.accentColor, 0.42);
  const textSoft = rgba(config.textColor, 0.14);

  if (config.decoration === 'none') {
    return;
  }

  if (config.decoration === 'stars') {
    const stars = [
      { x: 185, y: 195, r: 16, five: true, color: accentMed },
      { x: 245, y: 155, r: 9, five: false, color: accentSoft },
      { x: w - 190, y: 215, r: 19, five: true, color: accentMed },
      { x: w - 255, y: 170, r: 8, five: false, color: textSoft },
      { x: 170, y: h - 250, r: 14, five: false, color: accentSoft },
      { x: 225, y: h - 200, r: 10, five: true, color: accentMed },
      { x: w - 180, y: h - 230, r: 17, five: true, color: accentMed },
      { x: w - 240, y: h - 285, r: 8, five: false, color: accentSoft },
      { x: w / 2 - 280, y: 145, r: 7, five: false, color: accentSoft },
      { x: w / 2 + 270, y: 155, r: 9, five: false, color: accentMed },
    ];
    for (const s of stars) {
      ctx.fillStyle = s.color;
      if (s.five) {
        drawFivePointStar(ctx, s.x, s.y, s.r, s.r * 0.44);
      } else {
        drawFourPointStar(ctx, s.x, s.y, s.r, s.r * 0.35);
      }
    }
    return;
  }

  if (config.decoration === 'sparkles') {
    const sparkles = [
      { x: 190, y: 205, r: 22, color: accentMed },
      { x: 235, y: 170, r: 10, color: accentSoft },
      { x: 165, y: 255, r: 8, color: accentSoft },
      { x: w - 195, y: 210, r: 24, color: accentMed },
      { x: w - 245, y: 175, r: 11, color: accentSoft },
      { x: 185, y: h - 220, r: 18, color: accentSoft },
      { x: w - 195, y: h - 215, r: 20, color: accentMed },
      { x: w - 240, y: h - 255, r: 9, color: accentSoft },
    ];
    for (const sp of sparkles) {
      ctx.fillStyle = sp.color;
      drawFourPointStar(ctx, sp.x, sp.y, sp.r, sp.r * 0.24);
    }

    const dots = [
      [270, 210, 4],
      [w - 275, 235, 4],
      [230, h - 185, 3.5],
      [w - 165, h - 265, 4],
      [w / 2, 160, 3.5],
    ];
    for (const [dx, dy, dr] of dots) {
      ctx.fillStyle = accentMed;
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (config.decoration === 'leaves') {
    const fillMain = rgba(config.accentColor, 0.22);
    const fillAlt = rgba(config.accentColor, 0.14);
    const vein = rgba(config.accentColor, 0.35);

    // Top-left botanical cluster
    drawLeaf(ctx, 168, 195, 46, -0.55, fillMain, vein);
    drawLeaf(ctx, 218, 165, 34, 0.28, fillAlt, vein);
    drawLeaf(ctx, 148, 248, 30, -1.05, fillAlt, vein);

    // Bottom-right botanical cluster
    drawLeaf(ctx, w - 168, h - 195, 48, 2.55, fillMain, vein);
    drawLeaf(ctx, w - 220, h - 165, 34, -2.78, fillAlt, vein);
    drawLeaf(ctx, w - 148, h - 250, 30, 2.05, fillAlt, vein);
    return;
  }

  if (config.decoration === 'shapes') {
    ctx.strokeStyle = rgba(config.accentColor, 0.25);
    ctx.lineWidth = 2.5;

    // Top-right concentric circles
    ctx.beginPath();
    ctx.arc(w - 175, 200, 58, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(w - 175, 200, 34, 0, Math.PI * 2);
    ctx.stroke();

    // Bottom-left minimalist arch & dot
    ctx.fillStyle = rgba(config.accentColor, 0.12);
    ctx.beginPath();
    ctx.arc(178, h - 195, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = rgba(config.accentColor, 0.28);
    ctx.beginPath();
    ctx.arc(210, h - 220, 52, Math.PI * 0.85, Math.PI * 1.9);
    ctx.stroke();

    // Top-left fine corner bracket
    ctx.strokeStyle = rgba(config.textColor, 0.16);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(135, 190);
    ctx.lineTo(135, 135);
    ctx.lineTo(190, 135);
    ctx.stroke();
  }
}

export function drawPosterToCanvas(
  canvas: HTMLCanvasElement,
  quote: Quote,
  config: PosterDesignConfig
): boolean {
  try {
    canvas.width = POSTER_WIDTH;
    canvas.height = POSTER_HEIGHT;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const w = POSTER_WIDTH;
    const h = POSTER_HEIGHT;

    // 1. Background (Gradient or Solid)
    if (config.backgroundType === 'gradient') {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, config.bgStart);
      grad.addColorStop(1, config.bgEnd);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = config.bgStart;
    }
    ctx.fillRect(0, 0, w, h);

    // 2. Subtle atmospheric glow so both solids and gradients have studio depth
    const lightBg = isLightColor(config.bgStart);
    const glow = ctx.createRadialGradient(
      w * 0.8,
      h * 0.18,
      30,
      w * 0.8,
      h * 0.18,
      620
    );
    glow.addColorStop(
      0,
      rgba(config.accentColor, lightBg ? 0.12 : 0.18)
    );
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // 3. Outer editorial hairline frame
    const frameInset = 76;
    ctx.strokeStyle = rgba(config.textColor, 0.14);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(
      frameInset,
      frameInset,
      w - frameInset * 2,
      h - frameInset * 2,
      28
    );
    ctx.stroke();

    // 4. Decorative elements
    drawDecorations(ctx, config);

    // 5. Text anchor & alignment setup
    const contentLeft = 152;
    const contentRight = w - 152;
    const maxTextWidth = contentRight - contentLeft;
    const anchorX =
      config.alignment === 'left'
        ? contentLeft
        : config.alignment === 'right'
        ? contentRight
        : w / 2;

    ctx.textAlign = config.alignment;

    // 6. Top category label + subtle accent mark
    ctx.fillStyle = config.accentColor;
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(quote.category.toUpperCase(), anchorX, 232);

    // Opening quotation glyph
    ctx.fillStyle = rgba(config.accentColor, 0.34);
    ctx.font = '700 112px Georgia, serif';
    ctx.fillText('“', anchorX, 342);

    // 7. Adaptive quote body sizing so long quotes fit cleanly
    const bodyTop = 360;
    const bodyBottom = h - 320;
    const maxBodyHeight = bodyBottom - bodyTop;
    const candidateSizes = [60, 54, 48, 44, 40, 36, 32, 28, 24];

    let chosenSize = 24;
    let chosenLines: string[] = [];

    for (const size of candidateSizes) {
      ctx.font = getFontDeclaration(config.fontStyle, size);
      const wrapped = wrapPosterText(ctx, quote.text, maxTextWidth);
      const lineHeight = size * 1.42;
      if (wrapped.length * lineHeight <= maxBodyHeight) {
        chosenSize = size;
        chosenLines = wrapped;
        break;
      }
      chosenLines = wrapped;
    }

    ctx.fillStyle = config.textColor;
    ctx.font = getFontDeclaration(config.fontStyle, chosenSize);
    const lineHeight = chosenSize * 1.42;
    const totalBlockHeight = chosenLines.length * lineHeight;
    const startY =
      bodyTop +
      Math.max(0, (maxBodyHeight - totalBlockHeight) / 2) +
      chosenSize * 0.84;

    chosenLines.forEach((line, idx) => {
      ctx.fillText(line, anchorX, startY + idx * lineHeight);
    });

    // 8. Author attribution
    const authorDividerY = h - 268;
    ctx.strokeStyle = rgba(config.accentColor, 0.55);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (config.alignment === 'left') {
      ctx.moveTo(contentLeft, authorDividerY);
      ctx.lineTo(contentLeft + 68, authorDividerY);
    } else if (config.alignment === 'right') {
      ctx.moveTo(contentRight - 68, authorDividerY);
      ctx.lineTo(contentRight, authorDividerY);
    } else {
      ctx.moveTo(w / 2 - 34, authorDividerY);
      ctx.lineTo(w / 2 + 34, authorDividerY);
    }
    ctx.stroke();

    ctx.fillStyle = rgba(config.textColor, 0.84);
    ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`— ${quote.author}`, anchorX, h - 212);

    // 9. Subtle QuoteAura branding footer
    ctx.textAlign = 'center';
    ctx.fillStyle = rgba(config.textColor, 0.48);
    ctx.font = '600 20px "Playfair Display", Georgia, serif';
    ctx.fillText('QuoteAura', w / 2, h - 122);

    return true;
  } catch {
    return false;
  }
}

export function downloadPosterPng(
  quote: Quote,
  config: PosterDesignConfig
): boolean {
  try {
    const canvas = document.createElement('canvas');
    const ok = drawPosterToCanvas(canvas, quote, config);
    if (!ok) return false;

    const dataUrl = canvas.toDataURL('image/png');
    const safeSlug = quote.author
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 28);

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `quoteaura-poster-${safeSlug || quote.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}
