import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Copy, Heart, NotebookPen, RefreshCw, Share2 } from 'lucide-react';
import { CategoryFilter, Quote } from '../types/quote';
import { QuoteMarkIllustration } from './QuoteMarkIllustration';
import { triggerHaptic } from '../utils/nativeAndroid';

interface QuoteCardProps {
  quote: Quote;
  selectedCategory: CategoryFilter;
  poolSize: number;
  isFavorite: boolean;
  justCopied: boolean;
  onNewQuote: () => void;
  onToggleFavorite: (quote: Quote) => void;
  onCopy: (quote: Quote) => void;
  onShare: (quote: Quote) => void;
  onJournal?: (quote: Quote) => void;
}

export const QuoteCard: React.FC<QuoteCardProps> = ({
  quote,
  selectedCategory,
  poolSize,
  isFavorite,
  justCopied,
  onNewQuote,
  onToggleFavorite,
  onCopy,
  onShare,
  onJournal,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [spinStep, setSpinStep] = useState(0);
  const [heartBeatKey, setHeartBeatKey] = useState(0);

  const handleNewQuoteClick = () => {
    void triggerHaptic('medium');
    setSpinStep((prev) => prev + 1);
    onNewQuote();
  };

  const handleFavoriteClick = () => {
    void triggerHaptic('light');
    if (!isFavorite) {
      setHeartBeatKey((prev) => prev + 1);
    }
    onToggleFavorite(quote);
  };

  return (
    <section
      aria-label="Featured inspirational quote"
      className="relative rounded-[30px] p-[1.5px] bg-gradient-to-br from-[#dfd1f5] via-[#ecd6cf] to-[#e6d1aa] dark:from-[#3d3358] dark:via-[#362835] dark:to-[#45382c] shadow-[0_28px_72px_-26px_rgba(78,52,126,0.22)] dark:shadow-[0_28px_72px_-26px_rgba(0,0,0,0.78)] transition-shadow duration-300 hover:shadow-[0_34px_82px_-26px_rgba(78,52,126,0.28)] dark:hover:shadow-[0_34px_82px_-26px_rgba(0,0,0,0.88)]"
    >
      <div className="relative overflow-hidden rounded-[28.5px] bg-[#fffcf7]/94 dark:bg-[#1b1826]/94 px-6 py-7 sm:px-10 sm:py-9 md:px-12 md:py-10 backdrop-blur-md">
        {/* Soft atmospheric pastel lavender, dusty rose & warm gold washes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-16 h-60 w-60 rounded-full bg-[#eae0fb]/70 dark:bg-[#4e3d85]/22 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-14 h-64 w-64 rounded-full bg-[#fae6df]/65 dark:bg-[#5c3638]/18 blur-3xl"
        />

        {/* Delicate inner editorial hairline border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[20px] border border-[#e7dacd]/55 dark:border-[#322c42]/60"
        />

        <div className="relative z-10 flex flex-col">
          {/* Top bar: Sculptural quote marks + subtle category label & pool metadata */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <QuoteMarkIllustration className="h-9 w-12 sm:h-11 sm:w-14 shrink-0" />

            <div className="flex flex-wrap items-center justify-end gap-2.5 text-xs text-[#6c5e7b] dark:text-[#a8a0bd] tabular-nums">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d6f4] dark:border-[#3b3358] bg-[#f5effd] dark:bg-[#292242] px-3 py-1 text-[11px] sm:text-xs font-semibold text-[#5b3eb2] dark:text-[#c4b5fd]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#c99442] dark:bg-[#e2b86d]"
                />
                {quote.category}
              </span>

              {quote.isCustom && (
                <span className="font-medium text-[#b55550] dark:text-[#eba29c]">
                  Your Quote
                </span>
              )}

              <span className="text-[#817490] dark:text-[#8f87a5]">
                {selectedCategory === 'All'
                  ? `${poolSize} curated`
                  : `${poolSize} in ${selectedCategory}`}
              </span>
            </div>
          </div>

          {/* Animated Quote & Author Stage */}
          <div className="my-7 sm:my-8 min-h-[140px] sm:min-h-[164px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={quote.id}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 12, scale: 0.99 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -10, scale: 0.99 }
                }
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <blockquote className="font-serif text-[1.48rem] leading-[1.44] sm:text-[1.92rem] sm:leading-[1.4] md:text-[2.18rem] md:leading-[1.36] font-medium tracking-[-0.015em] text-[#241934] dark:text-[#f7f4ef] text-balance">
                  “{quote.text}”
                </blockquote>

                <figcaption className="mt-6 flex items-center gap-3 text-sm sm:text-base font-medium text-[#4f4261] dark:text-[#cbc3dc]">
                  <span
                    aria-hidden="true"
                    className="inline-block h-px w-8 bg-gradient-to-r from-[#c99442] to-[#8a6cd8] dark:from-[#e2b86d] dark:to-[#b7a3f5]"
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 12 12"
                    className="h-2.5 w-2.5 shrink-0 text-[#c99442] dark:text-[#e2b86d]"
                  >
                    <path
                      d="M6 0L7.3 4.7L12 6L7.3 7.3L6 12L4.7 7.3L0 6L4.7 4.7L6 0Z"
                      fill="currentColor"
                    />
                  </svg>
                  <span className="tracking-[0.01em]">{quote.author}</span>
                </figcaption>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Hairline divider with subtle gold-lavender sheen */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#e2d4c8] to-transparent dark:via-[#342e45]" />

          {/* Action Toolbar */}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
              <button
                type="button"
                onClick={handleFavoriteClick}
                aria-pressed={isFavorite}
                className={`inline-flex min-h-[46px] sm:min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4] dark:focus-visible:ring-[#b7a3f5] hover:-translate-y-[1px] active:scale-[0.97] ${
                  isFavorite
                    ? 'border-[#e6b1b6] bg-gradient-to-r from-[#fdf0ee] to-[#fbe7eb] text-[#a33e53] shadow-xs hover:from-[#fae5e2] hover:to-[#f8dce2] dark:border-[#6e3d48] dark:from-[#362028] dark:to-[#321d2a] dark:text-[#f5a8b6]'
                    : 'border-[#e5dad4] bg-[#faf4ee]/90 text-[#3e324f] hover:border-[#cfc0df] hover:bg-[#f3ecfa] hover:text-[#241934] dark:border-[#2f2a3e] dark:bg-[#242032] dark:text-[#e2dceb] dark:hover:border-[#493f66] dark:hover:bg-[#2c2740]'
                }`}
              >
                <motion.span
                  key={heartBeatKey}
                  initial={
                    !prefersReducedMotion && isFavorite
                      ? { scale: 0.7 }
                      : false
                  }
                  animate={
                    !prefersReducedMotion && isFavorite
                      ? { scale: [0.85, 1.32, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex"
                >
                  <Heart
                    className={`h-4 w-4 transition-colors duration-150 ${
                      isFavorite ? 'fill-current' : ''
                    }`}
                    aria-hidden="true"
                  />
                </motion.span>
                <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void triggerHaptic('light');
                  onCopy(quote);
                }}
                className="inline-flex min-h-[46px] sm:min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#e5dad4] bg-[#faf4ee]/90 px-4 py-2 text-xs sm:text-sm font-medium text-[#3e324f] hover:border-[#cfc0df] hover:bg-[#f3ecfa] hover:text-[#241934] dark:border-[#2f2a3e] dark:bg-[#242032] dark:text-[#e2dceb] dark:hover:border-[#493f66] dark:hover:bg-[#2c2740] hover:-translate-y-[1px] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4] dark:focus-visible:ring-[#b7a3f5] active:scale-[0.97]"
              >
                {justCopied ? (
                  <>
                    <Check
                      className="h-4 w-4 text-[#2d8558] dark:text-[#6fd19c]"
                      aria-hidden="true"
                    />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  void triggerHaptic('light');
                  onShare(quote);
                }}
                className="inline-flex min-h-[46px] sm:min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#e5dad4] bg-[#faf4ee]/90 px-4 py-2 text-xs sm:text-sm font-medium text-[#3e324f] hover:border-[#cfc0df] hover:bg-[#f3ecfa] hover:text-[#241934] dark:border-[#2f2a3e] dark:bg-[#242032] dark:text-[#e2dceb] dark:hover:border-[#493f66] dark:hover:bg-[#2c2740] hover:-translate-y-[1px] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4] dark:focus-visible:ring-[#b7a3f5] active:scale-[0.97]"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>Share</span>
              </button>

              {onJournal && (
                <button
                  type="button"
                  onClick={() => {
                    void triggerHaptic('light');
                    onJournal(quote);
                  }}
                  className="inline-flex min-h-[46px] sm:min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#e5dad4] bg-[#faf4ee]/90 px-4 py-2 text-xs sm:text-sm font-medium text-[#3e324f] hover:border-[#cbb8e6] hover:bg-[#efeafd] hover:text-[#5538a8] dark:border-[#2f2a3e] dark:bg-[#242032] dark:text-[#e2dceb] dark:hover:border-[#514478] dark:hover:bg-[#2c2444] dark:hover:text-[#c4b5fd] hover:-translate-y-[1px] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4] dark:focus-visible:ring-[#b7a3f5] active:scale-[0.97]"
                >
                  <NotebookPen className="h-4 w-4" aria-hidden="true" />
                  <span>Journal</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleNewQuoteClick}
              className="group relative inline-flex w-full sm:w-auto min-h-[50px] sm:min-h-[46px] items-center justify-center gap-2.5 overflow-hidden rounded-full border border-[#b9a3f7]/45 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_12px_26px_-8px_rgba(88,55,170,0.58),inset_0_1px_1px_rgba(255,255,255,0.35)] hover:shadow-[0_16px_32px_-8px_rgba(88,55,170,0.72)] hover:-translate-y-[1px] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffcf7] dark:focus-visible:ring-[#b7a3f5] dark:focus-visible:ring-offset-[#1b1826] active:scale-[0.98]"
              style={{
                background:
                  'linear-gradient(135deg, #7656ca 0%, #5637aa 58%, #452894 100%)',
              }}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />
              <motion.span
                animate={prefersReducedMotion ? undefined : { rotate: spinStep * 180 }}
                transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 inline-flex"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </motion.span>
              <span className="relative z-10">New Quote</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
