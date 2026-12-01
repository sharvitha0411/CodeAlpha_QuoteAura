import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Ban,
  Check,
  Download,
  Heart,
  Leaf,
  Palette,
  RotateCcw,
  Search,
  Shapes,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  PosterAlignment,
  PosterBackgroundType,
  PosterDecoration,
  PosterDesignConfig,
  PosterFontStyle,
  Quote,
} from '../types/quote';
import {
  DEFAULT_POSTER_DESIGN,
  POSTER_TEMPLATES,
  downloadPosterPng,
  drawPosterToCanvas,
} from '../utils/poster';

interface PosterStudioViewProps {
  allQuotes: Quote[];
  favoriteQuotes: Quote[];
  currentHomeQuote: Quote;
  dailyQuote: Quote;
  onPosterCreated?: () => void;
  onNotify: (message: string, tone?: 'success' | 'info' | 'error') => void;
}

const FONT_OPTIONS: {
  id: PosterFontStyle;
  label: string;
  previewClass: string;
}[] = [
  { id: 'editorial', label: 'Editorial Serif', previewClass: 'font-serif font-medium' },
  { id: 'italic', label: 'Classic Italic', previewClass: 'font-serif italic font-medium' },
  { id: 'modern', label: 'Modern Sans', previewClass: 'font-sans font-semibold' },
  { id: 'classic', label: 'Literary Serif', previewClass: 'font-serif font-normal' },
];

const ALIGNMENT_OPTIONS: {
  id: PosterAlignment;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'left', label: 'Left', icon: AlignLeft },
  { id: 'center', label: 'Center', icon: AlignCenter },
  { id: 'right', label: 'Right', icon: AlignRight },
];

const DECORATION_OPTIONS: {
  id: PosterDecoration;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'none', label: 'None', icon: Ban },
  { id: 'stars', label: 'Stars', icon: Star },
  { id: 'leaves', label: 'Leaves', icon: Leaf },
  { id: 'sparkles', label: 'Sparkles', icon: Sparkles },
  { id: 'shapes', label: 'Minimalist Shapes', icon: Shapes },
];

const QUICK_BG_COLORS = [
  '#faf6f0',
  '#efeafd',
  '#fdf0ea',
  '#e5efe7',
  '#1f2024',
  '#161421',
];

const QUICK_TEXT_COLORS = [
  '#1f2024',
  '#2a1d19',
  '#1a2720',
  '#5b49be',
  '#faf6f0',
  '#f8f5ff',
];

export const PosterStudioView: React.FC<PosterStudioViewProps> = ({
  allQuotes,
  favoriteQuotes,
  currentHomeQuote,
  dailyQuote,
  onPosterCreated,
  onNotify,
}) => {
  const [selectedQuote, setSelectedQuote] = useState<Quote>(currentHomeQuote);
  const [quoteSource, setQuoteSource] = useState<'all' | 'favorites'>('all');
  const [quoteSearch, setQuoteSearch] = useState('');
  const [showQuoteBrowser, setShowQuoteBrowser] = useState(false);

  const [design, setDesign] = useState<PosterDesignConfig>(DEFAULT_POSTER_DESIGN);
  const [templateFilter, setTemplateFilter] =
    useState<PosterBackgroundType>('gradient');
  const [downloadedRecently, setDownloadedRecently] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const downloadTimerRef = useRef<number | null>(null);

  // Render instant high-res WYSIWYG poster preview on canvas
  useEffect(() => {
    let cancelled = false;
    const render = () => {
      if (cancelled || !previewCanvasRef.current) return;
      drawPosterToCanvas(previewCanvasRef.current, selectedQuote, design);
    };

    const rafId = window.requestAnimationFrame(render);

    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) render();
      });
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [selectedQuote, design]);

  useEffect(() => {
    return () => {
      if (downloadTimerRef.current) {
        window.clearTimeout(downloadTimerRef.current);
      }
    };
  }, []);

  const sourcePool = useMemo(
    () => (quoteSource === 'favorites' ? favoriteQuotes : allQuotes),
    [quoteSource, favoriteQuotes, allQuotes]
  );

  const filteredQuotes = useMemo(() => {
    const q = quoteSearch.trim().toLowerCase();
    const list = !q
      ? sourcePool
      : sourcePool.filter(
          (item) =>
            item.text.toLowerCase().includes(q) ||
            item.author.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q)
        );
    return list.slice(0, 24);
  }, [sourcePool, quoteSearch]);

  const visibleTemplates = useMemo(
    () => POSTER_TEMPLATES.filter((t) => t.type === templateFilter),
    [templateFilter]
  );

  const handleSelectTemplate = (templateId: string) => {
    const tpl = POSTER_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setDesign((prev) => ({
      ...prev,
      templateId: tpl.id,
      backgroundType: tpl.type,
      bgStart: tpl.bgStart,
      bgEnd: tpl.bgEnd,
      textColor: tpl.textColor,
      accentColor: tpl.accentColor,
    }));
  };

  const handleCustomBgColor = (hex: string) => {
    setDesign((prev) => ({
      ...prev,
      templateId: 'custom',
      backgroundType: 'solid',
      bgStart: hex,
      bgEnd: hex,
    }));
  };

  const handleCustomTextColor = (hex: string) => {
    setDesign((prev) => ({
      ...prev,
      textColor: hex,
    }));
  };

  const handleDownloadPoster = () => {
    const ok = downloadPosterPng(selectedQuote, design);
    if (ok) {
      setDownloadedRecently(true);
      if (downloadTimerRef.current) {
        window.clearTimeout(downloadTimerRef.current);
      }
      downloadTimerRef.current = window.setTimeout(() => {
        setDownloadedRecently(false);
      }, 2200);
      onPosterCreated?.();
      onNotify('High-resolution poster downloaded as PNG.', 'success');
    } else {
      onNotify('Could not export poster image in this browser.', 'error');
    }
  };

  const handleResetDesign = () => {
    setDesign(DEFAULT_POSTER_DESIGN);
    setTemplateFilter('gradient');
    onNotify('Poster design reset to default.', 'info');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Studio Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            Quote Poster Studio
          </h1>
          <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
            Customize backgrounds, typography, alignment, and decorative accents
            to craft shareable quote posters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleResetDesign}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f4eee5] dark:hover:bg-[#262430] hover:-translate-y-[0.5px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Design</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPoster}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:shadow-md hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
          >
            {downloadedRecently ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Downloaded</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Poster</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor Workspace: Preview (left) + Controls (right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        {/* Live Poster Preview Area */}
        <section
          aria-label="Live poster preview"
          className="lg:sticky lg:top-24 rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-5 sm:p-7 shadow-[0_16px_44px_-24px_rgba(31,32,36,0.14)] flex flex-col items-center"
        >
          <div className="mb-4 flex w-full items-center justify-between text-xs text-[#6b6873] dark:text-[#a6a3b0]">
            <span className="font-semibold text-[#5b49be] dark:text-[#b9acff]">
              Live Preview
            </span>
            <span className="tabular-nums">1200 × 1500 px · PNG</span>
          </div>

          <div className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-[#e5ddd2] dark:border-[#2f2c3a] bg-[#f4eee5] dark:bg-[#141318] shadow-[0_22px_50px_-24px_rgba(31,32,36,0.28)]">
            <canvas
              ref={previewCanvasRef}
              aria-label={`Poster preview for quote by ${selectedQuote.author}`}
              className="block w-full aspect-[4/5] h-auto"
            />
          </div>

          <p className="mt-4 text-center text-xs text-[#6b6873] dark:text-[#a6a3b0]">
            Currently displaying: <strong className="font-medium text-[#2c2b30] dark:text-[#e3e0ea]">{selectedQuote.author}</strong> ({selectedQuote.category})
          </p>
        </section>

        {/* Customization Panel */}
        <section
          aria-label="Poster customization controls"
          className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-5 sm:p-7 shadow-[0_14px_40px_-24px_rgba(31,32,36,0.12)] space-y-7"
        >
          {/* 1. Quote Source Selector */}
          <div className="space-y-3 border-b border-[#efe8de] dark:border-[#2a2833] pb-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5b49be] dark:text-[#b9acff]">
                1. Choose Quote
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedQuote(currentHomeQuote);
                    setShowQuoteBrowser(false);
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    selectedQuote.id === currentHomeQuote.id
                      ? 'border-[#6d5bd0] bg-[#efeafd] text-[#5b49be] dark:border-[#8f7ee8] dark:bg-[#292440] dark:text-[#b9acff]'
                      : 'border-[#e6dfd4] bg-[#faf6f0] text-[#4f4d57] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1]'
                  }`}
                >
                  Current Quote
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedQuote(dailyQuote);
                    setShowQuoteBrowser(false);
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    selectedQuote.id === dailyQuote.id
                      ? 'border-[#6d5bd0] bg-[#efeafd] text-[#5b49be] dark:border-[#8f7ee8] dark:bg-[#292440] dark:text-[#b9acff]'
                      : 'border-[#e6dfd4] bg-[#faf6f0] text-[#4f4d57] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1]'
                  }`}
                >
                  Daily Quote
                </button>
                <button
                  type="button"
                  onClick={() => setShowQuoteBrowser((prev) => !prev)}
                  className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-2.5 py-1 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f4eee5] dark:hover:bg-[#2a2835] transition-colors cursor-pointer"
                >
                  {showQuoteBrowser ? 'Hide Browser' : 'Browse Collection / Favorites'}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0]/80 dark:bg-[#17161e] px-4 py-3">
              <p className="font-serif text-sm sm:text-base text-[#1f2024] dark:text-[#f6f4f0] line-clamp-2">
                “{selectedQuote.text}”
              </p>
              <p className="mt-1 text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                — {selectedQuote.author} · {selectedQuote.category}
              </p>
            </div>

            {showQuoteBrowser && (
              <div className="rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#16151c] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label="Quote source pool"
                    className="inline-flex rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] p-1"
                  >
                    <button
                      type="button"
                      onClick={() => setQuoteSource('all')}
                      className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        quoteSource === 'all'
                          ? 'bg-[#6d5bd0] text-white dark:bg-[#7c6be6]'
                          : 'text-[#5a5861] dark:text-[#a6a3b0]'
                      }`}
                    >
                      All Quotes ({allQuotes.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuoteSource('favorites')}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        quoteSource === 'favorites'
                          ? 'bg-[#6d5bd0] text-white dark:bg-[#7c6be6]'
                          : 'text-[#5a5861] dark:text-[#a6a3b0]'
                      }`}
                    >
                      <Heart className="h-3 w-3" aria-hidden="true" />
                      <span>Favorites ({favoriteQuotes.length})</span>
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8a8691]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={quoteSearch}
                    onChange={(e) => setQuoteSearch(e.target.value)}
                    placeholder={`Search ${quoteSource === 'favorites' ? 'favorite' : 'collection'} quotes or authors...`}
                    aria-label="Search quotes for poster"
                    className="min-h-[38px] w-full rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] pl-9 pr-3 text-xs sm:text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:border-[#6d5bd0] focus:outline-none"
                  />
                </div>

                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                  {quoteSource === 'favorites' && favoriteQuotes.length === 0 ? (
                    <div className="py-5 text-center space-y-2">
                      <p className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                        You haven’t saved any favorite quotes yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => setQuoteSource('all')}
                        className="text-xs font-semibold text-[#5b49be] dark:text-[#b9acff] hover:underline cursor-pointer"
                      >
                        Browse All Quotes instead
                      </button>
                    </div>
                  ) : filteredQuotes.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[#6b6873] dark:text-[#9c98a8]">
                      No quotes match your search.
                    </p>
                  ) : (
                    filteredQuotes.map((item) => {
                      const active = selectedQuote.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedQuote(item)}
                          className={`w-full rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-[#6d5bd0] bg-[#efeafd] dark:border-[#8f7ee8] dark:bg-[#2a2444]'
                              : 'border-[#e8e1d7] bg-[#fffdf9] hover:border-[#cfc4b6] hover:bg-[#f7f2ea] dark:border-[#2d2b36] dark:bg-[#1c1b23] dark:hover:bg-[#25232e]'
                          }`}
                        >
                          <p className="font-serif text-sm text-[#1f2024] dark:text-[#f6f4f0] line-clamp-2">
                            “{item.text}”
                          </p>
                          <div className="mt-1 flex items-center justify-between text-[11px] text-[#6b6873] dark:text-[#a6a3b0]">
                            <span>— {item.author}</span>
                            <span className="font-medium text-[#5b49be] dark:text-[#b9acff]">
                              {item.category}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 2. Background Templates (Gradients & Solids) */}
          <div className="space-y-3 border-b border-[#efe8de] dark:border-[#2a2833] pb-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5b49be] dark:text-[#b9acff]">
                2. Background Templates
              </h2>

              <div
                role="group"
                aria-label="Template background style"
                className="inline-flex rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#16151c] p-1"
              >
                <button
                  type="button"
                  onClick={() => setTemplateFilter('gradient')}
                  aria-pressed={templateFilter === 'gradient'}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    templateFilter === 'gradient'
                      ? 'bg-[#fffdf9] dark:bg-[#292734] text-[#5b49be] dark:text-[#b9acff] shadow-xs'
                      : 'text-[#6b6873] dark:text-[#a6a3b0]'
                  }`}
                >
                  Gradients
                </button>
                <button
                  type="button"
                  onClick={() => setTemplateFilter('solid')}
                  aria-pressed={templateFilter === 'solid'}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    templateFilter === 'solid'
                      ? 'bg-[#fffdf9] dark:bg-[#292734] text-[#5b49be] dark:text-[#b9acff] shadow-xs'
                      : 'text-[#6b6873] dark:text-[#a6a3b0]'
                  }`}
                >
                  Solid Colors
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {visibleTemplates.map((tpl) => {
                const isSelected = design.templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectTemplate(tpl.id)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.98] ${
                      isSelected
                        ? 'border-[#6d5bd0] bg-[#efeafd]/70 text-[#3a2d88] dark:border-[#8f7ee8] dark:bg-[#2a2444] dark:text-[#efeafd]'
                        : 'border-[#e6dfd4] bg-[#faf6f0]/80 text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#2d2a38]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-6 w-6 shrink-0 rounded-full border border-black/10 dark:border-white/15"
                      style={{
                        background:
                          tpl.type === 'gradient'
                            ? `linear-gradient(135deg, ${tpl.bgStart}, ${tpl.bgEnd})`
                            : tpl.bgStart,
                      }}
                    />
                    <span className="truncate">{tpl.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Custom Background & Text Colors */}
          <div className="space-y-4 border-b border-[#efe8de] dark:border-[#2a2833] pb-6">
            <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5b49be] dark:text-[#b9acff]">
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              <span>3. Custom Colors</span>
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Background Color */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="poster-bg-color"
                    className="font-semibold text-[#4f4d57] dark:text-[#c7c4d1]"
                  >
                    Background Color
                  </label>
                  <span className="font-mono text-[11px] uppercase text-[#8a8691]">
                    {design.bgStart}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id="poster-bg-color"
                    type="color"
                    value={design.bgStart}
                    onChange={(e) => handleCustomBgColor(e.target.value)}
                    aria-label="Choose custom background color"
                    className="h-9 w-10 cursor-pointer rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] bg-transparent p-0.5"
                  />
                  {QUICK_BG_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => handleCustomBgColor(hex)}
                      aria-label={`Set background color ${hex}`}
                      className={`h-7 w-7 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                        design.backgroundType === 'solid' &&
                        design.bgStart.toLowerCase() === hex.toLowerCase()
                          ? 'ring-2 ring-[#6d5bd0] ring-offset-1 border-white'
                          : 'border-black/15 dark:border-white/20'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Text Color */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="poster-text-color"
                    className="font-semibold text-[#4f4d57] dark:text-[#c7c4d1]"
                  >
                    Text Color
                  </label>
                  <span className="font-mono text-[11px] uppercase text-[#8a8691]">
                    {design.textColor}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id="poster-text-color"
                    type="color"
                    value={design.textColor}
                    onChange={(e) => handleCustomTextColor(e.target.value)}
                    aria-label="Choose custom text color"
                    className="h-9 w-10 cursor-pointer rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] bg-transparent p-0.5"
                  />
                  {QUICK_TEXT_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => handleCustomTextColor(hex)}
                      aria-label={`Set text color ${hex}`}
                      className={`h-7 w-7 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                        design.textColor.toLowerCase() === hex.toLowerCase()
                          ? 'ring-2 ring-[#6d5bd0] ring-offset-1 border-white'
                          : 'border-black/15 dark:border-white/20'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4. Typography & Alignment */}
          <div className="space-y-4 border-b border-[#efe8de] dark:border-[#2a2833] pb-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5b49be] dark:text-[#b9acff]">
              4. Typography &amp; Alignment
            </h2>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#4f4d57] dark:text-[#c7c4d1]">
                Font Style
              </span>
              <div className="grid grid-cols-2 gap-2">
                {FONT_OPTIONS.map((font) => {
                  const active = design.fontStyle === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setDesign((prev) => ({ ...prev, fontStyle: font.id }))
                      }
                      className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-left text-xs sm:text-sm transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] ${
                        font.previewClass
                      } ${
                        active
                          ? 'border-[#6d5bd0] bg-[#efeafd] text-[#3a2d88] dark:border-[#8f7ee8] dark:bg-[#2a2444] dark:text-[#efeafd]'
                          : 'border-[#e6dfd4] bg-[#faf6f0]/80 text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#2d2a38]'
                      }`}
                    >
                      {font.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#4f4d57] dark:text-[#c7c4d1]">
                Text Alignment
              </span>
              <div className="grid grid-cols-3 gap-2">
                {ALIGNMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = design.alignment === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setDesign((prev) => ({ ...prev, alignment: opt.id }))
                      }
                      className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] ${
                        active
                          ? 'border-[#6d5bd0] bg-[#efeafd] text-[#3a2d88] dark:border-[#8f7ee8] dark:bg-[#2a2444] dark:text-[#efeafd]'
                          : 'border-[#e6dfd4] bg-[#faf6f0]/80 text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#2d2a38]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 5. Decorative Elements */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#5b49be] dark:text-[#b9acff]">
              5. Decorative Elements
            </h2>
            <div className="flex flex-wrap gap-2">
              {DECORATION_OPTIONS.map((dec) => {
                const Icon = dec.icon;
                const active = design.decoration === dec.id;
                return (
                  <button
                    key={dec.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setDesign((prev) => ({ ...prev, decoration: dec.id }))
                    }
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.98] ${
                      active
                        ? 'border-[#6d5bd0] bg-[#efeafd] text-[#3a2d88] dark:border-[#8f7ee8] dark:bg-[#2a2444] dark:text-[#efeafd]'
                        : 'border-[#e6dfd4] bg-[#faf6f0]/80 text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#2d2a38]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{dec.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
