import React, { useState } from 'react';
import { ArrowRight, Clock, Copy, Heart, Share2, Sparkles, Trash2 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { getQuoteById } from '../data/quotes';
import { HistoryEntry, Quote } from '../types/quote';

interface HistoryViewProps {
  historyEntries: HistoryEntry[];
  customQuotes: Quote[];
  favoriteIds: Set<string>;
  onToggleFavorite: (quote: Quote) => void;
  onCopy: (quote: Quote) => void;
  onShare: (quote: Quote) => void;
  onSelectQuote: (quote: Quote) => void;
  onClearHistory: () => void;
  onNavigateHome: () => void;
}

function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Recently viewed';
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  historyEntries,
  customQuotes,
  favoriteIds,
  onToggleFavorite,
  onCopy,
  onShare,
  onSelectQuote,
  onClearHistory,
  onNavigateHome,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const resolvedEntries = historyEntries
    .map((entry) => {
      const quote = getQuoteById(entry.quoteId, customQuotes);
      return quote ? { entry, quote } : null;
    })
    .filter((item): item is { entry: HistoryEntry; quote: Quote } => item !== null);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            Quote History
          </h1>
          <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf] tabular-nums">
            Revisit the last {resolvedEntries.length}{' '}
            {resolvedEntries.length === 1 ? 'quote' : 'quotes'} shown in your
            sessions.
          </p>
        </div>

        {resolvedEntries.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="inline-flex min-h-[40px] items-center rounded-xl bg-[#b45338] hover:bg-[#9c442b] px-3.5 py-2 text-xs font-semibold text-white hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b45338]"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex min-h-[40px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3.5 py-2 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f4eee5] dark:hover:bg-[#24222d] hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3.5 py-2 text-xs font-medium text-[#5a5861] dark:text-[#b5b2bf] hover:border-[#efc0ae] hover:text-[#a5482e] dark:hover:border-[#6f4438] dark:hover:text-[#f6b8a2] hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear History</span>
              </button>
            )}
          </div>
        )}
      </div>

      {resolvedEntries.length === 0 ? (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 px-6 py-12 sm:p-14 text-center shadow-[0_12px_32px_-20px_rgba(31,32,36,0.12)]"
        >
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#efeafd] to-[#fdf0ea] dark:from-[#292440] dark:to-[#32221e] text-[#5b49be] dark:text-[#b9acff] ring-1 ring-[#e8e1d7]/80 dark:ring-[#3a3647] shadow-xs">
            <Clock className="h-7 w-7" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#fffdf9] dark:bg-[#1c1b23] text-[#b45338] dark:text-[#f4a98e] ring-1 ring-[#e8e1d7] dark:ring-[#2d2b36] shadow-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          </div>
          <h2 className="mt-5 font-serif text-xl sm:text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            Your reading trail is clear
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#5a5861] dark:text-[#a6a3b0]">
            Quotes you view while browsing Home will appear here automatically so
            you can revisit or save them anytime.
          </p>
          <button
            type="button"
            onClick={onNavigateHome}
            className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:shadow-sm hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffdf9] dark:focus-visible:ring-offset-[#1c1b23]"
          >
            <span>Back to Home</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {resolvedEntries.map(({ entry, quote }, idx) => {
            const isFav = favoriteIds.has(quote.id);
            return (
              <article
                key={`${entry.quoteId}-${entry.viewedAt}-${idx}`}
                className="flex flex-col gap-4 rounded-2xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-5 sm:p-6 sm:flex-row sm:items-center sm:justify-between shadow-xs transition-all duration-150 hover:border-[#d5cabd] hover:shadow-md hover:-translate-y-[1px] dark:hover:border-[#3e3b4b]"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6b6873] dark:text-[#a6a3b0] tabular-nums">
                    <span className="font-semibold text-[#5b49be] dark:text-[#b9acff]">
                      {quote.category}
                    </span>
                    {quote.isCustom && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#b45338] dark:text-[#f4a98e]">
                          Your Quote
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{formatTimestamp(entry.viewedAt)}</span>
                  </div>

                  <blockquote className="font-serif text-lg sm:text-xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                    “{quote.text}”
                  </blockquote>

                  <p className="text-sm font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                    — {quote.author}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(quote)}
                    aria-label={
                      isFav
                        ? `Remove quote by ${quote.author} from favorites`
                        : `Favorite quote by ${quote.author}`
                    }
                    className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border hover:-translate-y-[0.5px] active:scale-[0.96] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] ${
                      isFav
                        ? 'border-[#efc0ae] bg-[#fdf0ea] text-[#a5482e] dark:border-[#6f4438] dark:bg-[#32221e] dark:text-[#f6b8a2]'
                        : 'border-[#e6dfd4] bg-[#faf6f0] text-[#4f4d57] hover:text-[#1f2024] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:text-[#f6f4f0]'
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => onCopy(quote)}
                    aria-label={`Copy quote by ${quote.author}`}
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#e6dfd4] bg-[#faf6f0] text-[#4f4d57] hover:text-[#1f2024] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:text-[#f6f4f0] hover:-translate-y-[0.5px] active:scale-[0.96] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onShare(quote)}
                    aria-label={`Share quote by ${quote.author}`}
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#e6dfd4] bg-[#faf6f0] text-[#4f4d57] hover:text-[#1f2024] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:text-[#f6f4f0] hover:-translate-y-[0.5px] active:scale-[0.96] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                  >
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectQuote(quote)}
                    className="inline-flex min-h-[40px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3 py-1.5 text-xs font-medium text-[#5b49be] dark:text-[#b9acff] hover:bg-[#efeafd] dark:hover:bg-[#292440] hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                  >
                    Open
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

