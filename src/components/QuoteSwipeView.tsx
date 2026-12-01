import React, { useMemo, useState } from 'react';
import {
  AnimatePresence,
  motion,
  PanInfo,
  useReducedMotion,
} from 'motion/react';
import {
  Check,
  Heart,
  RotateCcw,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { CategoryFilter, Quote, SwipeDiscoveryState } from '../types/quote';

interface QuoteSwipeViewProps {
  allQuotes: Quote[];
  favoriteIds: Set<string>;
  swipeState: SwipeDiscoveryState;
  onSwipeDecision: (quote: Quote, action: 'save' | 'skip') => void;
  onUndoSwipe: () => void;
  onResetSwipeDeck: () => void;
}

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Motivation',
  'Success',
  'Life',
  'Happiness',
  'Confidence',
  'Wisdom',
  'Technology',
];

export const QuoteSwipeView: React.FC<QuoteSwipeViewProps> = ({
  allQuotes,
  favoriteIds,
  swipeState,
  onSwipeDecision,
  onUndoSwipe,
  onResetSwipeDeck,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [dragDirection, setDragDirection] = useState<'left' | 'right' | null>(
    null
  );

  const seenSet = useMemo(
    () => new Set([...swipeState.savedIds, ...swipeState.skippedIds]),
    [swipeState.savedIds, swipeState.skippedIds]
  );

  const deck = useMemo(() => {
    return allQuotes.filter((q) => {
      if (category !== 'All' && q.category !== category) return false;
      return !seenSet.has(q.id);
    });
  }, [allQuotes, category, seenSet]);

  const activeQuote = deck[0] ?? null;
  const nextQuote = deck[1] ?? null;

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    setDragDirection(null);
    if (!activeQuote) return;
    if (info.offset.x > 95 || info.velocity.x > 420) {
      onSwipeDecision(activeQuote, 'save');
    } else if (info.offset.x < -95 || info.velocity.x < -420) {
      onSwipeDecision(activeQuote, 'skip');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Quote Swipe Discovery
        </h1>
        <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Swipe right to save quotes to Favorites, or swipe left to skip. Use
          buttons or gestures anytime.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap justify-center gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              category === cat
                ? 'bg-[#6d5bd0] text-white'
                : 'bg-[#fffdf9] dark:bg-[#1c1b23] border border-[#e5ddd2] dark:border-[#2d2b36] text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#262430]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-3">
          <p className="text-[11px] font-medium text-[#6c6876] dark:text-[#9c98a8]">
            Remaining
          </p>
          <p className="font-serif text-xl font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
            {deck.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-3">
          <p className="text-[11px] font-medium text-[#6c6876] dark:text-[#9c98a8]">
            Saved via Swipe
          </p>
          <p className="font-serif text-xl font-semibold tabular-nums text-[#5b49be] dark:text-[#b9acff]">
            {swipeState.savedIds.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-3">
          <p className="text-[11px] font-medium text-[#6c6876] dark:text-[#9c98a8]">
            Total Swiped
          </p>
          <p className="font-serif text-xl font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
            {swipeState.totalSwiped}
          </p>
        </div>
      </div>

      {/* Swipe Card Deck */}
      <div className="relative mx-auto max-w-xl min-h-[340px] flex items-center justify-center">
        {!activeQuote ? (
          <div className="w-full rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-10 text-center space-y-4">
            <Sparkles
              className="mx-auto h-10 w-10 text-[#6d5bd0] dark:text-[#b9acff]"
              aria-hidden="true"
            />
            <h2 className="font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
              You’ve explored every card in this deck!
            </h2>
            <p className="text-sm text-[#5a5861] dark:text-[#b5b2bf]">
              Switch categories above or reset the swipe deck to discover them
              again.
            </p>
            <button
              type="button"
              onClick={onResetSwipeDeck}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-5 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Shuffle & Reset Deck</span>
            </button>
          </div>
        ) : (
          <div className="relative w-full h-[330px]">
            {/* Background Next Card Preview */}
            {nextQuote && (
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-y-3 scale-[0.96] rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#f8f3eb] dark:bg-[#18171f] opacity-70"
              />
            )}

            <AnimatePresence mode="popLayout">
              <motion.div
                key={activeQuote.id}
                drag={prefersReducedMotion ? false : 'x'}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.45}
                onDrag={(_e, info) => {
                  if (info.offset.x > 36) setDragDirection('right');
                  else if (info.offset.x < -36) setDragDirection('left');
                  else setDragDirection(null);
                }}
                onDragEnd={handleDragEnd}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.96, y: 12 }
                }
                animate={{ opacity: 1, scale: 1, y: 0, x: 0, rotate: 0 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.92, transition: { duration: 0.18 } }
                }
                whileDrag={{ scale: 1.01 }}
                className="relative z-10 flex h-full w-full flex-col justify-between rounded-3xl border border-[#e3d9ca] dark:border-[#322f40] bg-[#fffdf9] dark:bg-[#1e1c26] p-7 sm:p-9 shadow-lg cursor-grab active:cursor-grabbing select-none touch-pan-y"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[#efeafd] dark:bg-[#2a2444] px-2.5 py-1 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                    {activeQuote.category}
                  </span>

                  {dragDirection === 'right' && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#e8f5ee] px-2.5 py-1 text-xs font-semibold text-[#2b7a52]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Save Favorite</span>
                    </span>
                  )}
                  {dragDirection === 'left' && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#fdecec] px-2.5 py-1 text-xs font-semibold text-[#b84343]">
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Skip</span>
                    </span>
                  )}
                  {dragDirection === null && favoriteIds.has(activeQuote.id) && (
                    <span className="text-xs font-medium text-[#e98b6b]">
                      Already in Favorites
                    </span>
                  )}
                </div>

                <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0] my-auto py-3">
                  “{activeQuote.text}”
                </blockquote>

                <div className="flex items-center justify-between border-t border-[#efe9df] dark:border-[#2a2835] pt-4">
                  <span className="text-sm font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                    — {activeQuote.author}
                  </span>
                  <span className="text-[11px] text-[#8a8691]">
                    Drag left or right
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {activeQuote && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => onSwipeDecision(activeQuote, 'skip')}
            aria-label="Skip quote"
            className="inline-flex h-13 items-center gap-2 rounded-2xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-5 text-sm font-medium text-[#6c6876] dark:text-[#b5b2bf] hover:border-[#d67a7a] hover:text-[#b84343] transition-colors cursor-pointer"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
            <span>Skip</span>
          </button>

          <button
            type="button"
            onClick={onUndoSwipe}
            disabled={swipeState.totalSwiped === 0}
            aria-label="Undo last swipe"
            className="inline-flex h-13 w-13 items-center justify-center rounded-2xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] text-[#6c6876] dark:text-[#b5b2bf] hover:bg-[#f4eee5] dark:hover:bg-[#262430] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Undo2 className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSwipeDecision(activeQuote, 'save')}
            aria-label="Save quote to favorites"
            className="inline-flex h-13 items-center gap-2 rounded-2xl bg-[#6d5bd0] hover:bg-[#5b49be] px-6 text-sm font-medium text-white shadow-sm transition-colors cursor-pointer"
          >
            <Heart className="h-4.5 w-4.5 fill-current" aria-hidden="true" />
            <span>Save</span>
          </button>
        </div>
      )}
    </div>
  );
};
