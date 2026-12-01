import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CloudRain,
  Coffee,
  Compass,
  Copy,
  Feather,
  Heart,
  NotebookPen,
  RefreshCw,
  Share2,
  ShieldCheck,
  Smile,
  Wind,
  Zap,
} from 'lucide-react';
import { MOODS } from '../data/quotes';
import { MoodType, Quote } from '../types/quote';

interface MoodQuoteSectionProps {
  selectedMood: MoodType | null;
  moodQuote: Quote | null;
  isFavorite: boolean;
  onSelectMood: (mood: MoodType) => void;
  onNextMoodQuote: () => void;
  onToggleFavorite: (quote: Quote) => void;
  onCopy: (quote: Quote) => void;
  onShare: (quote: Quote) => void;
  onJournal?: (quote: Quote, mood: MoodType) => void;
}

const MOOD_ICONS: Record<MoodType, React.ComponentType<{ className?: string }>> = {
  Happy: Smile,
  Sad: CloudRain,
  Stressed: Wind,
  Confused: Compass,
  Confident: ShieldCheck,
  Tired: Coffee,
  Motivated: Zap,
  Peaceful: Feather,
};

export const MoodQuoteSection: React.FC<MoodQuoteSectionProps> = ({
  selectedMood,
  moodQuote,
  isFavorite,
  onSelectMood,
  onNextMoodQuote,
  onToggleFavorite,
  onCopy,
  onShare,
  onJournal,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="mood-section-heading"
      className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/88 dark:bg-[#1c1b23]/84 p-6 sm:p-8 backdrop-blur-sm shadow-[0_14px_40px_-24px_rgba(31,32,36,0.1)]"
    >
      <div className="space-y-1.5 text-center sm:text-left">
        <h2
          id="mood-section-heading"
          className="font-serif text-2xl sm:text-[1.7rem] font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance"
        >
          How are you feeling today?
        </h2>
        <p className="text-sm text-[#5a5861] dark:text-[#b5b2bf]">
          Select your current mood for a thoughtful reflection matched to how you feel.
        </p>
      </div>

      {/* Mood Selection Grid */}
      <div
        role="group"
        aria-label="Select your mood"
        className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {MOODS.map((mood) => {
          const Icon = MOOD_ICONS[mood.id];
          const isSelected = selectedMood === mood.id;

          return (
            <button
              key={mood.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectMood(mood.id)}
              className={`group flex min-h-[54px] items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5] active:scale-[0.98] ${
                isSelected
                  ? 'border-[#6d5bd0] bg-[#efeafd] text-[#3a2d88] shadow-xs dark:border-[#8f7ee8] dark:bg-[#2a2444] dark:text-[#efeafd]'
                  : 'border-[#e6dfd4] bg-[#faf6f0]/85 text-[#2c2b30] hover:border-[#cfc4b6] hover:bg-[#f4eee5] dark:border-[#2d2b36] dark:bg-[#24222d]/80 dark:text-[#e3e0ea] dark:hover:border-[#423f4f] dark:hover:bg-[#2c2937]'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors duration-150 ${
                  isSelected
                    ? 'bg-[#6d5bd0] text-white dark:bg-[#7c6be6] dark:text-white'
                    : 'bg-[#fffdf9] text-[#6d5bd0] group-hover:bg-[#fdf0ea] group-hover:text-[#c96f50] dark:bg-[#1c1b23] dark:text-[#b9acff] dark:group-hover:bg-[#32221e] dark:group-hover:text-[#f4a98e]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>

              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold leading-tight">
                  {mood.label}
                </span>
                <span
                  className={`block truncate text-[11px] leading-tight mt-0.5 ${
                    isSelected
                      ? 'text-[#5b49be] dark:text-[#c4b9fa]'
                      : 'text-[#6b6873] dark:text-[#9c98a8]'
                  }`}
                >
                  {mood.hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Matched Mood Quote Display */}
      <AnimatePresence mode="wait">
        {selectedMood && moodQuote && (
          <motion.div
            key={`${selectedMood}-${moodQuote.id}`}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8 }
            }
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-gradient-to-br from-[#faf6f0] via-[#fffdf9] to-[#fdf0ea]/55 dark:from-[#16151c] dark:via-[#1b1a23] dark:to-[#241c1b] p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6b6873] dark:text-[#a6a3b0]">
              <span>
                For when you feel{' '}
                <strong className="font-semibold text-[#5b49be] dark:text-[#b9acff]">
                  {selectedMood}
                </strong>
              </span>
              <span>{moodQuote.category}</span>
            </div>

            <blockquote className="mt-4 font-serif text-xl sm:text-2xl leading-[1.45] font-medium text-[#1f2024] dark:text-[#f6f4f0] text-balance">
              “{moodQuote.text}”
            </blockquote>

            <p className="mt-3 text-sm sm:text-base font-medium text-[#4f4d57] dark:text-[#c7c4d1]">
              — {moodQuote.author}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#eae3d9] dark:border-[#2d2b36] pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(moodQuote)}
                  aria-label={
                    isFavorite
                      ? 'Remove mood quote from favorites'
                      : 'Favorite mood quote'
                  }
                  aria-pressed={isFavorite}
                  className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5] ${
                    isFavorite
                      ? 'border-[#efc0ae] bg-[#fdf0ea] text-[#a5482e] dark:border-[#6f4438] dark:bg-[#32221e] dark:text-[#f6b8a2]'
                      : 'border-[#e6dfd4] bg-[#fffdf9] text-[#4f4d57] hover:text-[#1f2024] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:text-[#f6f4f0]'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => onCopy(moodQuote)}
                  aria-label="Copy mood quote"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#e6dfd4] bg-[#fffdf9] text-[#4f4d57] hover:text-[#1f2024] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:text-[#f6f4f0] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5]"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onShare(moodQuote)}
                  aria-label="Share mood quote"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#e6dfd4] bg-[#fffdf9] text-[#4f4d57] hover:text-[#1f2024] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:text-[#f6f4f0] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5]"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                </button>

                {onJournal && (
                  <button
                    type="button"
                    onClick={() => onJournal(moodQuote, selectedMood)}
                    aria-label="Write journal reflection on mood quote"
                    title="Write in Journal"
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#e6dfd4] bg-[#fffdf9] text-[#4f4d57] hover:text-[#5b49be] hover:bg-[#efeafd] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:text-[#b9acff] dark:hover:bg-[#292440] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5]"
                  >
                    <NotebookPen className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onNextMoodQuote}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.98]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Another {selectedMood} Quote</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
