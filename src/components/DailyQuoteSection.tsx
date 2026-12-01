import React from 'react';
import { Calendar, Copy, Heart, NotebookPen, Share2 } from 'lucide-react';
import { Quote } from '../types/quote';
import { QuoteMarkIllustration } from './QuoteMarkIllustration';

interface DailyQuoteSectionProps {
  dailyQuote: Quote;
  isFavorite: boolean;
  onToggleFavorite: (quote: Quote) => void;
  onCopy: (quote: Quote) => void;
  onShare: (quote: Quote) => void;
  onJournal?: (quote: Quote) => void;
  onInspectInHome?: (quote: Quote) => void;
  variant?: 'compact' | 'full';
}

export const DailyQuoteSection: React.FC<DailyQuoteSectionProps> = ({
  dailyQuote,
  isFavorite,
  onToggleFavorite,
  onCopy,
  onShare,
  onJournal,
  onInspectInHome,
  variant = 'compact',
}) => {
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  if (variant === 'full') {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5b49be] dark:text-[#b9acff]">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>{formattedDate}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            Daily Quote
          </h1>
          <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
            A single curated reflection anchored to today’s date for quiet focus.
          </p>
        </div>

        <article className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-6 sm:p-10 shadow-[0_18px_48px_-24px_rgba(31,32,36,0.12)]">
          <div className="flex items-center justify-between gap-4">
            <QuoteMarkIllustration className="h-9 w-12" />
            <span className="text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
              {dailyQuote.category}
            </span>
          </div>

          <blockquote className="my-8 font-serif text-2xl sm:text-3xl leading-[1.45] font-medium text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            “{dailyQuote.text}”
          </blockquote>

          <p className="text-base sm:text-lg font-medium text-[#4f4d57] dark:text-[#c7c4d1]">
            — {dailyQuote.author}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#eae3d9] dark:border-[#2d2b36] pt-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleFavorite(dailyQuote)}
                aria-pressed={isFavorite}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5] ${
                  isFavorite
                    ? 'border-[#efc0ae] bg-[#fdf0ea] text-[#a5482e] hover:bg-[#fae4da] dark:border-[#6f4438] dark:bg-[#32221e] dark:text-[#f6b8a2]'
                    : 'border-[#e6dfd4] bg-[#faf6f0] text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#2e2c39]'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
              </button>

              <button
                type="button"
                onClick={() => onCopy(dailyQuote)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#e6dfd4] bg-[#faf6f0] px-4 py-2 text-sm font-medium text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#2e2c39] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5]"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy</span>
              </button>

              <button
                type="button"
                onClick={() => onShare(dailyQuote)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#e6dfd4] bg-[#faf6f0] px-4 py-2 text-sm font-medium text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#2e2c39] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5]"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>Share</span>
              </button>

              {onJournal && (
                <button
                  type="button"
                  onClick={() => onJournal(dailyQuote)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#e6dfd4] bg-[#faf6f0] px-4 py-2 text-sm font-medium text-[#3a3840] hover:bg-[#efeafd] hover:text-[#5b49be] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#292440] dark:hover:text-[#b9acff] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5]"
                >
                  <NotebookPen className="h-4 w-4" aria-hidden="true" />
                  <span>Journal</span>
                </button>
              )}
            </div>

            {onInspectInHome && (
              <button
                type="button"
                onClick={() => onInspectInHome(dailyQuote)}
                className="inline-flex min-h-[44px] items-center rounded-xl px-4 py-2 text-sm font-medium text-[#5b49be] hover:bg-[#efeafd] dark:text-[#b9acff] dark:hover:bg-[#292440] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5]"
              >
                Open in Home
              </button>
            )}
          </div>
        </article>
      </div>
    );
  }

  return (
    <section
      aria-label="Daily quote spotlight"
      className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/85 dark:bg-[#1c1b23]/78 p-5 sm:p-7 backdrop-blur-sm shadow-[0_12px_34px_-22px_rgba(31,32,36,0.1)]"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6b6873] dark:text-[#a6a3b0]">
            <span className="font-semibold text-[#5b49be] dark:text-[#b9acff]">
              Daily Quote
            </span>
            <span aria-hidden="true">·</span>
            <span>{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{dailyQuote.category}</span>
          </div>

          <p className="font-serif text-lg sm:text-xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
            “{dailyQuote.text}”
          </p>
          <p className="text-sm font-medium text-[#5a5861] dark:text-[#a6a3b0]">
            — {dailyQuote.author}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(dailyQuote)}
            aria-label={
              isFavorite ? 'Remove daily quote from favorites' : 'Favorite daily quote'
            }
            className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border hover:-translate-y-[1px] active:scale-[0.96] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5] ${
              isFavorite
                ? 'border-[#efc0ae] bg-[#fdf0ea] text-[#a5482e] dark:border-[#6f4438] dark:bg-[#32221e] dark:text-[#f6b8a2]'
                : 'border-[#e6dfd4] bg-[#faf6f0] text-[#4f4d57] hover:text-[#1f2024] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:text-[#f6f4f0]'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onCopy(dailyQuote)}
            aria-label="Copy daily quote"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#e6dfd4] bg-[#faf6f0] text-[#4f4d57] hover:text-[#1f2024] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:text-[#f6f4f0] hover:-translate-y-[1px] active:scale-[0.96] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5]"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onShare(dailyQuote)}
            aria-label="Share daily quote"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#e6dfd4] bg-[#faf6f0] text-[#4f4d57] hover:text-[#1f2024] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:text-[#f6f4f0] hover:-translate-y-[1px] active:scale-[0.96] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5]"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
          </button>

          {onJournal && (
            <button
              type="button"
              onClick={() => onJournal(dailyQuote)}
              aria-label="Reflect on daily quote in journal"
              title="Write in Journal"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#e6dfd4] bg-[#faf6f0] text-[#4f4d57] hover:text-[#5b49be] hover:bg-[#efeafd] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:text-[#b9acff] dark:hover:bg-[#292440] hover:-translate-y-[1px] active:scale-[0.96] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5]"
            >
              <NotebookPen className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
