import React, { useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Download,
  Palette,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { COLOR_EMOTION_PALETTES } from '../data/experiencesData';
import {
  ArtworkPatternStyle,
  ColorEmotionMood,
  Quote,
  SavedColorArtwork,
} from '../types/quote';
import { downloadColorEmotionPng } from '../utils/creativeCanvas';

const MOODS: ColorEmotionMood[] = [
  'Peace',
  'Happiness',
  'Courage',
  'Sadness',
  'Ambition',
  'Love',
  'Hope',
  'Confidence',
];

const PATTERNS: Array<{ id: ArtworkPatternStyle; label: string }> = [
  { id: 'waves', label: 'Flowing Waves' },
  { id: 'orbs', label: 'Aurora Orbs' },
  { id: 'constellation', label: 'Constellation' },
  { id: 'horizon', label: 'Dawn Horizon' },
];

interface ColorEmotionViewProps {
  allQuotes: Quote[];
  currentHomeQuote: Quote;
  savedArtworks: SavedColorArtwork[];
  onSaveArtwork: (
    artwork: Omit<SavedColorArtwork, 'id' | 'createdAt'>
  ) => void;
  onDeleteArtwork: (id: string) => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'error') => void;
}

export const ColorEmotionView: React.FC<ColorEmotionViewProps> = ({
  allQuotes,
  currentHomeQuote,
  savedArtworks,
  onSaveArtwork,
  onDeleteArtwork,
  onNotify,
}) => {
  const [selectedQuoteId, setSelectedQuoteId] = useState(currentHomeQuote.id);
  const [customQuoteText, setCustomQuoteText] = useState('');
  const [customAuthor, setCustomAuthor] = useState('');
  const [mood, setMood] = useState<ColorEmotionMood>('Peace');
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [pattern, setPattern] = useState<ArtworkPatternStyle>('waves');
  const [seed, setSeed] = useState(1);

  const selectedQuote = useMemo(
    () => allQuotes.find((q) => q.id === selectedQuoteId) ?? currentHomeQuote,
    [allQuotes, selectedQuoteId, currentHomeQuote]
  );

  const displayQuoteText = customQuoteText.trim() || selectedQuote.text;
  const displayQuoteAuthor = customAuthor.trim() || selectedQuote.author;

  const palettes = COLOR_EMOTION_PALETTES[mood];
  const palette = palettes[paletteIndex % palettes.length] ?? palettes[0];

  const handleDownload = () => {
    const ok = downloadColorEmotionPng({
      quoteText: displayQuoteText,
      quoteAuthor: displayQuoteAuthor,
      mood,
      paletteIndex,
      pattern,
      seed,
    });
    if (ok) {
      onNotify('Color Emotion artwork downloaded as PNG!', 'success');
    } else {
      onNotify('Could not export PNG artwork.', 'error');
    }
  };

  const handleSave = () => {
    onSaveArtwork({
      quoteText: displayQuoteText,
      quoteAuthor: displayQuoteAuthor,
      mood,
      paletteIndex,
      pattern,
    });
  };

  const orbPositions = useMemo(() => {
    const pseudo = (n: number) => {
      const x = Math.sin(seed * 61.3 + n * 29.7) * 10000;
      return x - Math.floor(x);
    };
    return Array.from({ length: 5 }, (_, i) => ({
      cx: 18 + pseudo(i * 2) * 64,
      cy: 18 + pseudo(i * 2 + 1) * 64,
      r: 14 + pseudo(i * 3 + 2) * 18,
    }));
  }, [seed]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Quote Color Emotion
        </h1>
        <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Transform any quote and emotional mood into bespoke abstract art you
          can customize, save, and download as a high-resolution PNG.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-5 rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="emotion-quote-select"
              className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]"
            >
              Choose Quote
            </label>
            <select
              id="emotion-quote-select"
              value={selectedQuote.id}
              onChange={(e) => {
                setSelectedQuoteId(e.target.value);
                setCustomQuoteText('');
                setCustomAuthor('');
              }}
              className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3 py-2 text-xs text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
            >
              {allQuotes.slice(0, 60).map((q) => (
                <option key={q.id} value={q.id}>
                  “{q.text.slice(0, 52)}...” — {q.author}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="emotion-custom-quote"
              className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]"
            >
              Or Type Custom Words
            </label>
            <input
              id="emotion-custom-quote"
              type="text"
              value={customQuoteText}
              onChange={(e) => setCustomQuoteText(e.target.value)}
              placeholder="Optional custom line..."
              className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3 py-2 text-xs text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691]"
            />
            {customQuoteText.trim() && (
              <input
                type="text"
                value={customAuthor}
                onChange={(e) => setCustomAuthor(e.target.value)}
                placeholder="Author or Your Name"
                className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3 py-2 text-xs text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691]"
              />
            )}
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]">
              Emotion Mood
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    mood === m
                      ? 'bg-[#6d5bd0] text-white'
                      : 'bg-[#f4eee5] text-[#4a4752] dark:bg-[#262430] dark:text-[#c7c3d1]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]">
              Palette Variation ({palette.name})
            </span>
            <div className="grid grid-cols-2 gap-2">
              {palettes.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPaletteIndex(idx)}
                  className={`flex items-center gap-2 rounded-xl border p-2 text-xs font-medium cursor-pointer ${
                    paletteIndex % palettes.length === idx
                      ? 'border-[#6d5bd0] bg-[#efeafd]/60 text-[#4e3db2] dark:bg-[#2a2444] dark:text-[#cfc5ff]'
                      : 'border-[#e5ddd2] dark:border-[#2d2b36] text-[#4a4752] dark:text-[#c7c3d1]'
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-md shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${p.bgStart}, ${p.accentA})`,
                    }}
                  />
                  <span className="truncate">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]">
              Abstract Pattern
            </span>
            <div className="grid grid-cols-2 gap-2">
              {PATTERNS.map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setPattern(pt.id)}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer ${
                    pattern === pt.id
                      ? 'border-[#6d5bd0] bg-[#efeafd] text-[#4e3db2] dark:bg-[#2a2444] dark:text-[#cfc5ff]'
                      : 'border-[#e5ddd2] dark:border-[#2d2b36] text-[#4a4752] dark:text-[#c7c3d1]'
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] px-3 py-2 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#262430] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Regenerate</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#6d5bd0]/40 bg-[#efeafd] dark:bg-[#2a2444] px-3 py-2 text-xs font-medium text-[#4e3db2] dark:text-[#cfc5ff] cursor-pointer"
            >
              <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Art</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-4 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download PNG (1200×1200)</span>
          </button>
        </div>

        {/* Live Generative SVG Artwork Preview */}
        <div className="lg:col-span-7 space-y-5">
          <div
            className="relative aspect-square w-full overflow-hidden rounded-3xl border border-[#e3d9ca] dark:border-[#302c3d] shadow-md flex items-center justify-center p-8 sm:p-12"
            style={{
              background: `linear-gradient(135deg, ${palette.bgStart} 0%, ${palette.bgMid} 52%, ${palette.bgEnd} 100%)`,
            }}
          >
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {pattern === 'orbs' &&
                orbPositions.map((orb, idx) => (
                  <circle
                    key={idx}
                    cx={orb.cx}
                    cy={orb.cy}
                    r={orb.r}
                    fill={idx % 2 === 0 ? palette.accentA : palette.accentB}
                    opacity={0.28}
                  />
                ))}

              {pattern === 'waves' &&
                [0, 1, 2, 3].map((layer) => {
                  const y = 30 + layer * 16;
                  const shift = ((seed * 7 + layer * 11) % 14) - 7;
                  return (
                    <path
                      key={layer}
                      d={`M 0 ${y} Q 25 ${y - 10 + shift}, 50 ${y} T 100 ${y} L 100 100 L 0 100 Z`}
                      fill={layer % 2 === 0 ? palette.accentA : palette.accentB}
                      opacity={0.18}
                    />
                  );
                })}

              {pattern === 'constellation' && (
                <>
                  {orbPositions.map((p, idx) => {
                    const next = orbPositions[(idx + 1) % orbPositions.length];
                    return (
                      <line
                        key={`l-${idx}`}
                        x1={p.cx}
                        y1={p.cy}
                        x2={next.cx}
                        y2={next.cy}
                        stroke={palette.accentA}
                        strokeWidth={0.4}
                        opacity={0.45}
                      />
                    );
                  })}
                  {orbPositions.map((p, idx) => (
                    <circle
                      key={`c-${idx}`}
                      cx={p.cx}
                      cy={p.cy}
                      r={1.6}
                      fill={idx % 2 === 0 ? palette.accentA : palette.accentB}
                      opacity={0.8}
                    />
                  ))}
                </>
              )}

              {pattern === 'horizon' && (
                <>
                  <circle
                    cx={50}
                    cy={46}
                    r={22}
                    fill={palette.accentB}
                    opacity={0.35}
                  />
                  <rect
                    x={0}
                    y={60}
                    width={100}
                    height={40}
                    fill={palette.accentA}
                    opacity={0.22}
                  />
                </>
              )}
            </svg>

            <div
              className="relative z-10 w-full max-w-md rounded-2xl border p-6 sm:p-8 text-center space-y-4 backdrop-blur-sm"
              style={{
                backgroundColor: palette.bgStart.startsWith('#1') || palette.bgStart.startsWith('#2')
                  ? 'rgba(18, 17, 26, 0.52)'
                  : 'rgba(255, 253, 249, 0.62)',
                borderColor: `${palette.accentA}44`,
              }}
            >
              <span
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em]"
                style={{ color: palette.subTextColor }}
              >
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {mood} · {palette.name}
                </span>
              </span>

              <blockquote
                className="font-serif text-xl sm:text-2xl leading-relaxed"
                style={{ color: palette.textColor }}
              >
                “{displayQuoteText}”
              </blockquote>

              <p
                className="text-sm font-medium"
                style={{ color: palette.subTextColor }}
              >
                — {displayQuoteAuthor}
              </p>
            </div>
          </div>

          {/* Saved Artworks */}
          {savedArtworks.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                Saved Emotion Artworks ({savedArtworks.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedArtworks.map((art) => {
                  const artPals = COLOR_EMOTION_PALETTES[art.mood];
                  const artPal = artPals[art.paletteIndex % artPals.length] ?? artPals[0];
                  return (
                    <div
                      key={art.id}
                      className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9] dark:bg-[#1c1b23] p-4 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className="h-10 w-10 rounded-xl shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${artPal.bgStart}, ${artPal.accentA})`,
                          }}
                        />
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                            {art.mood} · {art.pattern}
                          </p>
                          <p className="truncate text-xs text-[#5a5861] dark:text-[#b5b2bf]">
                            “{art.quoteText}”
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteArtwork(art.id)}
                        aria-label="Delete saved artwork"
                        className="rounded-lg p-1 text-[#8a8691] hover:text-[#c94a4a] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
