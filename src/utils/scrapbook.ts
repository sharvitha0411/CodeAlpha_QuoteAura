import {
  Quote,
  ScrapbookElement,
  ScrapbookElementType,
  ScrapbookPage,
  ScrapbookPaperTexture,
  ScrapbookStickerKind,
  ScrapbookTextStyle,
} from '../types/quote';

export interface ScrapbookPaperMeta {
  id: ScrapbookPaperTexture;
  name: string;
  bgColor: string;
  bgSecondary: string;
  pattern: 'linen' | 'dots' | 'grid' | 'kraft' | 'clouds' | 'stars';
  isDark: boolean;
  titleColor: string;
  subtleColor: string;
  borderColor: string;
}

export const SCRAPBOOK_PAPERS: ScrapbookPaperMeta[] = [
  {
    id: 'cream-linen',
    name: 'Warm Cream Linen',
    bgColor: '#fbf7f0',
    bgSecondary: '#f3ece0',
    pattern: 'linen',
    isDark: false,
    titleColor: '#242024',
    subtleColor: '#7a726a',
    borderColor: '#e4dacd',
  },
  {
    id: 'blush-dot',
    name: 'Rose Polka Paper',
    bgColor: '#fdf2ee',
    bgSecondary: '#f6ddd5',
    pattern: 'dots',
    isDark: false,
    titleColor: '#2d1f1d',
    subtleColor: '#8d6b65',
    borderColor: '#efd6cd',
  },
  {
    id: 'lavender-grid',
    name: 'Lavender Graph',
    bgColor: '#f6f3fc',
    bgSecondary: '#e5dcf7',
    pattern: 'grid',
    isDark: false,
    titleColor: '#221d33',
    subtleColor: '#6f658f',
    borderColor: '#dfd6f2',
  },
  {
    id: 'sage-kraft',
    name: 'Botanical Sage',
    bgColor: '#eff5f0',
    bgSecondary: '#dce9df',
    pattern: 'kraft',
    isDark: false,
    titleColor: '#1c2921',
    subtleColor: '#5b7364',
    borderColor: '#d3e2d6',
  },
  {
    id: 'sky-cloud',
    name: 'Soft Sky Wash',
    bgColor: '#f0f5fc',
    bgSecondary: '#dbe6f7',
    pattern: 'clouds',
    isDark: false,
    titleColor: '#1b2436',
    subtleColor: '#5c6c8a',
    borderColor: '#d4e0f2',
  },
  {
    id: 'midnight-ink',
    name: 'Midnight Journal',
    bgColor: '#1a1824',
    bgSecondary: '#272438',
    pattern: 'stars',
    isDark: true,
    titleColor: '#f5f2fa',
    subtleColor: '#aba4bf',
    borderColor: '#353147',
  },
];

export const SCRAPBOOK_TEXT_STYLES: {
  id: ScrapbookTextStyle;
  label: string;
  previewClass: string;
  canvasFontFamily: string;
  isItalic?: boolean;
}[] = [
  {
    id: 'editorial',
    label: 'Editorial Serif',
    previewClass: 'font-serif',
    canvasFontFamily: '"Playfair Display", Georgia, serif',
  },
  {
    id: 'handwritten',
    label: 'Journal Script',
    previewClass: 'font-serif italic',
    canvasFontFamily: 'Georgia, "Times New Roman", serif',
    isItalic: true,
  },
  {
    id: 'clean',
    label: 'Modern Sans',
    previewClass: 'font-sans',
    canvasFontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
  },
  {
    id: 'typewriter',
    label: 'Typewriter',
    previewClass: 'font-mono',
    canvasFontFamily: '"Courier New", Courier, monospace',
  },
];

export const SCRAPBOOK_NOTE_TONES: {
  id: 'butter' | 'blush' | 'lavender' | 'sage';
  label: string;
  bg: string;
  border: string;
  text: string;
}[] = [
  {
    id: 'butter',
    label: 'Warm Butter',
    bg: '#fef6db',
    border: '#ebd99d',
    text: '#382f1b',
  },
  {
    id: 'blush',
    label: 'Soft Blush',
    bg: '#fde9e3',
    border: '#f0c4b7',
    text: '#3b211b',
  },
  {
    id: 'lavender',
    label: 'Lilac Slip',
    bg: '#efeafd',
    border: '#d3c5f3',
    text: '#271e42',
  },
  {
    id: 'sage',
    label: 'Mint Leaf',
    bg: '#e6f3ea',
    border: '#bfd9c8',
    text: '#1c2f23',
  },
];

export const SCRAPBOOK_STICKERS: {
  id: ScrapbookStickerKind;
  label: string;
  defaultColor: string;
}[] = [
  { id: 'star', label: 'Star', defaultColor: '#e8a838' },
  { id: 'heart', label: 'Heart', defaultColor: '#dc6b6b' },
  { id: 'flower', label: 'Flower', defaultColor: '#d97aa5' },
  { id: 'cloud', label: 'Cloud', defaultColor: '#7ea6d9' },
  { id: 'sparkle', label: 'Sparkle', defaultColor: '#7c6be6' },
  { id: 'tape', label: 'Washi Tape', defaultColor: '#e4a68e' },
  { id: 'moon', label: 'Moon', defaultColor: '#9b87e8' },
  { id: 'ribbon', label: 'Ribbon', defaultColor: '#5fa888' },
];

export const SCRAPBOOK_STICKER_COLORS = [
  '#e8a838',
  '#dc6b6b',
  '#d97aa5',
  '#7c6be6',
  '#5fa888',
  '#7ea6d9',
  '#e4a68e',
];

export function getPaperMeta(id: ScrapbookPaperTexture): ScrapbookPaperMeta {
  return SCRAPBOOK_PAPERS.find((p) => p.id === id) ?? SCRAPBOOK_PAPERS[0];
}

export function clampCoord(value: number, min = 12, max = 88): number {
  return Math.max(min, Math.min(max, Math.round(value * 10) / 10));
}

export function findOpenSlot(
  elements: ScrapbookElement[],
  type: ScrapbookElementType
): { x: number; y: number; rotation: number } {
  const candidateSlots =
    type === 'sticker'
      ? [
          { x: 84, y: 20, rotation: 8 },
          { x: 16, y: 22, rotation: -8 },
          { x: 86, y: 80, rotation: -6 },
          { x: 15, y: 80, rotation: 7 },
          { x: 50, y: 18, rotation: -4 },
          { x: 50, y: 84, rotation: 5 },
          { x: 26, y: 50, rotation: -9 },
          { x: 76, y: 50, rotation: 9 },
        ]
      : [
          { x: 27, y: 34, rotation: -2 },
          { x: 72, y: 36, rotation: 2 },
          { x: 28, y: 71, rotation: 1.5 },
          { x: 72, y: 72, rotation: -1.5 },
          { x: 50, y: 52, rotation: 0 },
          { x: 50, y: 28, rotation: -1 },
          { x: 50, y: 76, rotation: 1 },
        ];

  let bestSlot = candidateSlots[0];
  let bestMinDist = -1;

  for (const slot of candidateSlots) {
    if (elements.length === 0) {
      return slot;
    }
    let minDist = Infinity;
    for (const el of elements) {
      const dx = el.x - slot.x;
      const dy = el.y - slot.y;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist) {
        minDist = dist;
      }
    }
    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      bestSlot = slot;
    }
  }

  return bestSlot;
}

export function tidyScrapbookLayout(
  elements: ScrapbookElement[]
): ScrapbookElement[] {
  const cards = elements.filter((e) => e.type !== 'sticker');
  const stickers = elements.filter((e) => e.type === 'sticker');

  const cardGridSlots = [
    { x: 27, y: 34, rotation: -1.5 },
    { x: 73, y: 34, rotation: 1.5 },
    { x: 27, y: 72, rotation: 1 },
    { x: 73, y: 72, rotation: -1 },
    { x: 50, y: 52, rotation: 0 },
    { x: 50, y: 26, rotation: -1 },
    { x: 50, y: 78, rotation: 1 },
  ];

  const stickerCornerSlots = [
    { x: 14, y: 18, rotation: -8 },
    { x: 86, y: 18, rotation: 8 },
    { x: 86, y: 84, rotation: -6 },
    { x: 14, y: 84, rotation: 6 },
    { x: 50, y: 16, rotation: -3 },
    { x: 50, y: 87, rotation: 4 },
  ];

  const arrangedCards = cards.map((card, idx) => {
    const slot = cardGridSlots[idx % cardGridSlots.length];
    return {
      ...card,
      x: slot.x,
      y: slot.y,
      rotation: slot.rotation,
    };
  });

  const arrangedStickers = stickers.map((st, idx) => {
    const slot = stickerCornerSlots[idx % stickerCornerSlots.length];
    return {
      ...st,
      x: slot.x,
      y: slot.y,
      rotation: slot.rotation,
    };
  });

  return [...arrangedCards, ...arrangedStickers];
}

export function createDefaultScrapbookPage(
  starterQuote?: Quote
): ScrapbookPage {
  const nowIso = new Date().toISOString();
  const quoteToUse = starterQuote ?? {
    id: 'mot-01',
    text: 'The secret of getting ahead is getting started.',
    author: 'Mark Twain',
    category: 'Motivation',
  };

  return {
    id: `scrap-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: 'Quiet Morning Reflections',
    background: 'cream-linen',
    createdAt: nowIso,
    updatedAt: nowIso,
    elements: [
      {
        id: `el-q-${Date.now()}`,
        type: 'quote',
        x: 31,
        y: 44,
        rotation: -1.5,
        textStyle: 'editorial',
        quoteText: quoteToUse.text,
        quoteAuthor: quoteToUse.author,
      },
      {
        id: `el-n-${Date.now() + 1}`,
        type: 'note',
        x: 72,
        y: 62,
        rotation: 2,
        textStyle: 'handwritten',
        noteTone: 'butter',
        noteText:
          'Add your favorite quote, a personal memory, or upload a photo to make this spread yours.',
      },
      {
        id: `el-s1-${Date.now() + 2}`,
        type: 'sticker',
        x: 15,
        y: 22,
        rotation: -10,
        stickerKind: 'sparkle',
        stickerColor: '#7c6be6',
        stickerSize: 'md',
      },
      {
        id: `el-s2-${Date.now() + 3}`,
        type: 'sticker',
        x: 84,
        y: 24,
        rotation: 8,
        stickerKind: 'flower',
        stickerColor: '#d97aa5',
        stickerSize: 'md',
      },
    ],
  };
}

// ============================================================
// Canvas PNG Exporter (1200x900 4:3 Scrapbook Spread)
// ============================================================

const CANVAS_W = 1200;
const CANVAS_H = 900;

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const allLines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      allLines.push('');
      continue;
    }
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        allLines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) allLines.push(line);
  }

  return allLines;
}

function getCanvasFont(
  style: ScrapbookTextStyle | undefined,
  sizePx: number,
  weight = 500
): string {
  switch (style) {
    case 'handwritten':
      return `italic ${weight} ${sizePx}px Georgia, "Times New Roman", serif`;
    case 'clean':
      return `${weight} ${sizePx}px "Plus Jakarta Sans", system-ui, sans-serif`;
    case 'typewriter':
      return `${weight} ${sizePx}px "Courier New", Courier, monospace`;
    case 'editorial':
    default:
      return `${weight} ${sizePx}px "Playfair Display", Georgia, serif`;
  }
}

function drawPaperBackground(
  ctx: CanvasRenderingContext2D,
  paper: ScrapbookPaperMeta
) {
  const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
  grad.addColorStop(0, paper.bgColor);
  grad.addColorStop(1, paper.bgSecondary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.save();
  if (paper.pattern === 'dots') {
    ctx.fillStyle = 'rgba(216, 138, 122, 0.22)';
    for (let y = 32; y < CANVAS_H; y += 44) {
      for (let x = 32; x < CANVAS_W; x += 44) {
        ctx.beginPath();
        ctx.arc(x + ((y / 44) % 2 === 0 ? 0 : 22), y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (paper.pattern === 'grid') {
    ctx.strokeStyle = 'rgba(116, 98, 196, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= CANVAS_W; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_H);
      ctx.stroke();
    }
    for (let y = 0; y <= CANVAS_H; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_W, y);
      ctx.stroke();
    }
  } else if (paper.pattern === 'linen' || paper.pattern === 'kraft') {
    ctx.strokeStyle =
      paper.pattern === 'kraft'
        ? 'rgba(72, 118, 86, 0.08)'
        : 'rgba(145, 128, 108, 0.08)';
    ctx.lineWidth = 1;
    for (let y = 12; y < CANVAS_H; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_W, y);
      ctx.stroke();
    }
  } else if (paper.pattern === 'stars') {
    ctx.fillStyle = 'rgba(196, 181, 253, 0.25)';
    const pts = [
      [110, 140],
      [280, 90],
      [540, 120],
      [890, 105],
      [1080, 180],
      [150, 740],
      [420, 810],
      [960, 770],
      [1110, 640],
    ];
    for (const [sx, sy] of pts) {
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (paper.pattern === 'clouds') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.arc(210, 170, 120, 0, Math.PI * 2);
    ctx.arc(980, 720, 160, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Inner page hairline border
  ctx.strokeStyle = paper.borderColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(28, 28, CANVAS_W - 56, CANVAS_H - 56, 22);
  ctx.stroke();
}

function drawCanvasSticker(
  ctx: CanvasRenderingContext2D,
  el: ScrapbookElement
) {
  const cx = (el.x / 100) * CANVAS_W;
  const cy = (el.y / 100) * CANVAS_H;
  const scale =
    el.stickerSize === 'sm' ? 0.78 : el.stickerSize === 'lg' ? 1.32 : 1.05;
  const color = el.stickerColor || '#e8a838';
  const kind = el.stickerKind || 'star';

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((el.rotation * Math.PI) / 180);
  ctx.scale(scale, scale);

  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;

  if (kind === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? 34 : 15;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'sparkle') {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? 34 : 10;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'heart') {
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.bezierCurveTo(-36, -2, -32, -30, -12, -26);
    ctx.bezierCurveTo(-2, -24, 0, -14, 0, -14);
    ctx.bezierCurveTo(0, -14, 2, -24, 12, -26);
    ctx.bezierCurveTo(32, -30, 36, -2, 0, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'flower') {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.ellipse(
        Math.cos(a) * 16,
        Math.sin(a) * 16,
        13,
        10,
        a,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'cloud') {
    ctx.beginPath();
    ctx.arc(-14, 4, 15, 0, Math.PI * 2);
    ctx.arc(4, -6, 19, 0, Math.PI * 2);
    ctx.arc(20, 5, 14, 0, Math.PI * 2);
    ctx.roundRect(-24, 4, 54, 15, 7);
    ctx.fill();
  } else if (kind === 'tape') {
    ctx.globalAlpha = 0.72;
    ctx.fillRect(-48, -14, 96, 28);
    ctx.globalAlpha = 1;
  } else if (kind === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    // Avoid punching hole in paper — instead overlay small highlight circle
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(10, -5, 18, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'ribbon') {
    ctx.beginPath();
    ctx.roundRect(-34, -15, 68, 30, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NOTE', 0, 1);
  }

  ctx.restore();
}

function loadHtmlImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function exportScrapbookPagePng(
  page: ScrapbookPage,
  imageUrlsById: Record<string, string>
): Promise<boolean> {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const paper = getPaperMeta(page.background);
    drawPaperBackground(ctx, paper);

    // Header Title + Date
    ctx.fillStyle = paper.titleColor;
    ctx.font = '600 32px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(page.title || 'Inspiration Scrapbook', 64, 84);

    const formattedDate = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(page.updatedAt || page.createdAt));

    ctx.fillStyle = paper.subtleColor;
    ctx.font = '500 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(formattedDate, CANVAS_W - 64, 82);

    // Preload images
    const loadedImgs: Record<string, HTMLImageElement | null> = {};
    for (const el of page.elements) {
      if (el.type === 'image' && el.imageId && imageUrlsById[el.imageId]) {
        loadedImgs[el.imageId] = await loadHtmlImage(imageUrlsById[el.imageId]);
      }
    }

    // Draw non-sticker elements first, then stickers on top
    const cards = page.elements.filter((e) => e.type !== 'sticker');
    const stickers = page.elements.filter((e) => e.type === 'sticker');

    for (const el of cards) {
      const cx = (el.x / 100) * CANVAS_W;
      const cy = (el.y / 100) * CANVAS_H;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((el.rotation * Math.PI) / 180);

      if (el.type === 'quote') {
        const cardW = 420;
        ctx.font = getCanvasFont(el.textStyle, 23, 500);
        const lines = wrapCanvasText(ctx, `“${el.quoteText || ''}”`, cardW - 64);
        const cardH = Math.max(170, 90 + lines.length * 32);

        ctx.shadowColor = 'rgba(20, 18, 28, 0.14)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 10;

        ctx.fillStyle = '#fffdf9';
        ctx.beginPath();
        ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 20);
        ctx.fill();

        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = '#e5ddd2';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Top washi accent strip
        ctx.fillStyle = 'rgba(109, 91, 208, 0.22)';
        ctx.fillRect(-44, -cardH / 2 - 10, 88, 20);

        ctx.fillStyle = '#1f2024';
        ctx.textAlign = 'left';
        ctx.font = getCanvasFont(el.textStyle, 22, 500);
        lines.forEach((line, idx) => {
          ctx.fillText(
            line,
            -cardW / 2 + 32,
            -cardH / 2 + 48 + idx * 31
          );
        });

        ctx.fillStyle = '#5b49be';
        ctx.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(
          `— ${el.quoteAuthor || 'Unknown'}`,
          -cardW / 2 + 32,
          cardH / 2 - 26
        );
      } else if (el.type === 'note') {
        const tone =
          SCRAPBOOK_NOTE_TONES.find((t) => t.id === el.noteTone) ??
          SCRAPBOOK_NOTE_TONES[0];
        const cardW = 320;
        ctx.font = getCanvasFont(el.textStyle ?? 'handwritten', 19, 500);
        const lines = wrapCanvasText(ctx, el.noteText || '', cardW - 48);
        const cardH = Math.max(140, 64 + lines.length * 26);

        ctx.shadowColor = 'rgba(20, 18, 28, 0.12)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;

        ctx.fillStyle = tone.bg;
        ctx.beginPath();
        ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);
        ctx.fill();

        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = tone.border;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Small pin dot at top
        ctx.fillStyle = '#d97757';
        ctx.beginPath();
        ctx.arc(0, -cardH / 2 + 14, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = tone.text;
        ctx.textAlign = 'left';
        ctx.font = getCanvasFont(el.textStyle ?? 'handwritten', 19, 500);
        lines.forEach((line, idx) => {
          ctx.fillText(
            line,
            -cardW / 2 + 24,
            -cardH / 2 + 46 + idx * 26
          );
        });
      } else if (el.type === 'image') {
        const frameW = 280;
        const imgAreaH = 200;
        const hasCaption = Boolean(el.imageCaption?.trim());
        const frameH = imgAreaH + (hasCaption ? 64 : 42);

        ctx.shadowColor = 'rgba(20, 18, 28, 0.16)';
        ctx.shadowBlur = 22;
        ctx.shadowOffsetY = 10;

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-frameW / 2, -frameH / 2, frameW, frameH, 10);
        ctx.fill();

        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = '#e5ddd2';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Tape corners
        ctx.fillStyle = 'rgba(228, 166, 142, 0.55)';
        ctx.fillRect(-38, -frameH / 2 - 9, 76, 18);

        const imgObj = el.imageId ? loadedImgs[el.imageId] : null;
        const imgX = -frameW / 2 + 16;
        const imgY = -frameH / 2 + 16;
        const imgW = frameW - 32;

        if (imgObj) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(imgX, imgY, imgW, imgAreaH, 6);
          ctx.clip();

          // Cover fit
          const scale = Math.max(
            imgW / (imgObj.naturalWidth || 1),
            imgAreaH / (imgObj.naturalHeight || 1)
          );
          const drawW = (imgObj.naturalWidth || imgW) * scale;
          const drawH = (imgObj.naturalHeight || imgAreaH) * scale;
          ctx.drawImage(
            imgObj,
            imgX + (imgW - drawW) / 2,
            imgY + (imgAreaH - drawH) / 2,
            drawW,
            drawH
          );
          ctx.restore();
        } else {
          ctx.fillStyle = '#f2ebe0';
          ctx.beginPath();
          ctx.roundRect(imgX, imgY, imgW, imgAreaH, 6);
          ctx.fill();
        }

        if (hasCaption) {
          ctx.fillStyle = '#3a3840';
          ctx.textAlign = 'center';
          ctx.font = getCanvasFont(el.textStyle ?? 'handwritten', 16, 500);
          ctx.fillText(
            (el.imageCaption ?? '').slice(0, 34),
            0,
            frameH / 2 - 16
          );
        }
      }

      ctx.restore();
    }

    for (const st of stickers) {
      drawCanvasSticker(ctx, st);
    }

    // Subtle QuoteAura footer mark
    ctx.fillStyle = paper.subtleColor;
    ctx.font = '600 15px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('QuoteAura Scrapbook', CANVAS_W / 2, CANVAS_H - 46);

    const dataUrl = canvas.toDataURL('image/png');
    const slug = (page.title || 'scrapbook')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `quoteaura-scrapbook-${slug || 'page'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}
