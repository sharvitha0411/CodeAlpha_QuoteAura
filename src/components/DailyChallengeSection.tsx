import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Sparkles } from 'lucide-react';
import { DailyChallenge } from '../types/quote';

interface DailyChallengeSectionProps {
  challenge: DailyChallenge;
  completed: boolean;
  onToggleComplete: () => void;
}

export const DailyChallengeSection: React.FC<DailyChallengeSectionProps> = ({
  challenge,
  completed,
  onToggleComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  return (
    <section
      aria-labelledby="daily-challenge-heading"
      className={`relative overflow-hidden rounded-3xl border p-6 sm:p-8 backdrop-blur-sm transition-colors duration-200 ${
        completed
          ? 'border-[#d6c9f7] bg-gradient-to-br from-[#efeafd]/75 via-[#fffdf9]/95 to-[#fdf0ea]/70 dark:border-[#4b4076] dark:from-[#241f3a]/85 dark:via-[#1c1b23]/92 dark:to-[#2a201f]/75'
          : 'border-[#e8e1d7] bg-[#fffdf9]/88 dark:border-[#2d2b36] dark:bg-[#1c1b23]/84'
      }`}
    >
      {/* Subtle completion glow */}
      <AnimatePresence>
        {completed && !prefersReducedMotion && (
          <motion.div
            key="completion-wash"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#a798f5]/20 dark:bg-[#a798f5]/15 blur-2xl"
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2 max-w-xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6b6873] dark:text-[#a6a3b0]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#5b49be] dark:text-[#b9acff]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Today's Inspiration Challenge</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{challenge.theme}</span>
            <span aria-hidden="true">·</span>
            <span>{formattedDate}</span>
          </div>

          <h2
            id="daily-challenge-heading"
            className={`font-serif text-xl sm:text-2xl font-medium leading-snug transition-colors duration-200 text-balance ${
              completed
                ? 'text-[#342a6b] dark:text-[#ece7ff]'
                : 'text-[#1f2024] dark:text-[#f6f4f0]'
            }`}
          >
            {challenge.prompt}
          </h2>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onToggleComplete}
            aria-pressed={completed}
            className={`relative inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5] active:scale-[0.98] ${
              completed
                ? 'border border-[#6d5bd0]/30 bg-[#6d5bd0] text-white shadow-sm hover:bg-[#5b49be] dark:border-[#8f7ee8]/40 dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0]'
                : 'border border-[#e6dfd4] bg-[#faf6f0] text-[#2c2b30] hover:border-[#cfc4b6] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#ece9e2] dark:hover:bg-[#2e2c39]'
            }`}
          >
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full transition-colors duration-150 ${
                completed
                  ? 'bg-white/20 text-white'
                  : 'border border-[#c7bdb0] dark:border-[#524e61]'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {completed && (
                  <motion.span
                    key="check-icon"
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.4, rotate: -18 }
                    }
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.5 }
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 22,
                    }}
                    className="flex items-center justify-center"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.75]" aria-hidden="true" />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>

            <span>{completed ? 'Completed' : 'Mark Complete'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
