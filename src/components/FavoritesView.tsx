import React, { useMemo, useState } from 'react';
import { ArrowRight, Copy, Heart, NotebookPen, Search, Share2, Sparkles, Trash2 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { CATEGORY_FILTERS } from '../data/quotes';
import { CategoryFilter, Quote } from '../types/quote';

interface FavoritesViewProps {
  favoriteQuotes: Quote[];
  onToggleFavorite: (quote: Quote) => void;
  onCopy: (quote: Quote) => void;
  onShare: (quote: Quote) => void;
  onJournal?: (quote: Quote) => void;
  onSelectQuote: (quote: Quote) => void;
  onNavigateHome: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favoriteQuotes,
  onToggleFavorite,
  onCopy,
  onShare,
  onJournal,
  onSelectQuote,
  onNavigateHome,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const shouldReduceMotion = useReducedMotion();

  const filteredQuotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return favoriteQuotes.filter((quote) => {
      const matchesCategory =
        categoryFilter === 'All' || quote.category === categoryFilter;
      const matchesQuery =
        !query ||
        quote.text.toLowerCase().includes(query) ||
        quote.author.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [favoriteQuotes, searchQuery, categoryFilter]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            Saved Favorites
          </h1>
          <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf] tabular-nums">
            {favoriteQuotes.length}{' '}
            {favoriteQuotes.length === 1 ? 'quote' : 'quotes'} stored locally in
            your collection.
          </p>
        </div>
      </div>

      {favoriteQuotes.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8691]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter saved quotes or authors..."
              aria-label="Filter saved quotes or authors"
              className="min-h-[42px] w-full rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] pl-10 pr-4 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] transition-colors focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20 dark:focus:border-[#a798f5]"
            />
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="favorites-category-select"
              className="text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0] whitespace-nowrap"
            >
              Topic
            </label>
            <select
              id="favorites-category-select"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as CategoryFilter)
              }
              className="min-h-[42px] rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] transition-colors focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20 cursor-pointer"
            >
              {CATEGORY_FILTERS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {favoriteQuotes.length === 0 ? (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 px-6 py-12 sm:p-14 text-center shadow-[0_12px_32px_-20px_rgba(31,32,36,0.12)]"
        >
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fdf0ea] to-[#efeafd] dark:from-[#32221e] dark:to-[#292440] text-[#b45338] dark:text-[#f4a98e] ring-1 ring-[#e8e1d7]/80 dark:ring-[#3a3647] shadow-xs">
            <Heart className="h-7 w-7" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#fffdf9] dark:bg-[#1c1b23] text-[#6d5bd0] dark:text-[#b9acff] ring-1 ring-[#e8e1d7] dark:ring-[#2d2b36] shadow-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          </div>

          <h2 className="mt-5 font-serif text-xl sm:text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            Your personal sanctuary awaits
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#5a5861] dark:text-[#a6a3b0]">
            Tap Favorite on any quote in Home or Daily Quote to save the words
            that resonate most with you.
          </p>
          <button
            type="button"
            onClick={onNavigateHome}
            className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:shadow-sm hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffdf9] dark:focus-visible:ring-offset-[#1c1b23]"
          >
            <span>Explore Quotes</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </motion.div>
      ) : filteredQuotes.length === 0 ? (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 px-6 py-10 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#efeafd] dark:bg-[#292440] text-[#5b49be] dark:text-[#b9acff]">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            No matching favorites
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-[#5a5861] dark:text-[#a6a3b0]">
            Try clearing your search or switching back to all topics.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('All');
            }}
            className="mt-5 inline-flex min-h-[40px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-4 py-2 text-xs font-semibold text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
          >
            Reset Filters
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredQuotes.map((quote) => (
            <article
              key={quote.id}
              className="flex flex-col justify-between rounded-2xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-6 shadow-xs transition-all duration-150 hover:border-[#d5cabd] hover:shadow-md hover:-translate-y-[1px] dark:hover:border-[#3e3b4b]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                  <div className="flex items-center gap-1.5">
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
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectQuote(quote)}
                    className="text-xs font-medium text-[#6b6873] hover:text-[#5b49be] dark:text-[#a6a3b0] dark:hover:text-[#b9acff] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] rounded px-1 py-0.5"
                  >
                    Open in Home
                  </button>
                </div>

                <blockquote className="mt-4 font-serif text-lg sm:text-xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                  “{quote.text}”
                </blockquote>

                <p className="mt-3 text-sm font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                  — {quote.author}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#eae3d9] dark:border-[#2d2b36] pt-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onCopy(quote)}
                    aria-label={`Copy quote by ${quote.author}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-1.5 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onShare(quote)}
                    aria-label={`Share quote by ${quote.author}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-1.5 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                  >
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Share</span>
                  </button>

                  {onJournal && (
                    <button
                      type="button"
                      onClick={() => onJournal(quote)}
                      aria-label={`Reflect on quote by ${quote.author} in journal`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-1.5 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#efeafd] hover:text-[#5b49be] dark:hover:bg-[#292440] dark:hover:text-[#b9acff] hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                    >
                      <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Journal</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(quote)}
                  aria-label={`Remove quote by ${quote.author} from favorites`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#a5482e] hover:bg-[#fdf0ea] dark:text-[#f6b8a2] dark:hover:bg-[#32221e] hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b45338]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

