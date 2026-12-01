import React from 'react';
import { ArrowRight, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { UnlockedAchievementNotice } from '../types/quote';
import { AchievementBadge } from './AchievementBadge';

interface AchievementCelebrationProps {
  notice: UnlockedAchievementNotice | null;
  onDismiss: () => void;
  onOpenAchievements: () => void;
}

export const AchievementCelebration: React.FC<AchievementCelebrationProps> = ({
  notice,
  onDismiss,
  onOpenAchievements,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-24 right-4 left-4 sm:left-auto sm:right-6 z-50 flex justify-center sm:justify-end pb-[var(--app-safe-bottom,env(safe-area-inset-bottom))]"
    >
      <AnimatePresence mode="wait">
        {notice && (
          <motion.div
            key={notice.achievement.id}
            role="status"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.94 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.96 }
            }
            transition={{
              type: 'spring',
              stiffness: 360,
              damping: 26,
            }}
            className="pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-2xl border border-[#dfd4f6] dark:border-[#493e78] bg-[#fffdf9]/98 dark:bg-[#1f1d2b]/98 p-4 shadow-[0_20px_50px_-18px_rgba(91,73,190,0.32)] dark:shadow-[0_20px_50px_-18px_rgba(0,0,0,0.8)] backdrop-blur-md"
          >
            {/* Subtle top celebration accent shimmer */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#6d5bd0] via-[#f4a98e] to-[#6d5bd0]"
            />

            <div className="flex items-start gap-3.5 pt-0.5">
              <motion.div
                initial={shouldReduceMotion ? undefined : { scale: 0.8, rotate: -10 }}
                animate={shouldReduceMotion ? undefined : { scale: 1, rotate: 0 }}
                transition={{ delay: 0.08, type: 'spring', stiffness: 400, damping: 20 }}
              >
                <AchievementBadge
                  achievementId={notice.achievement.id}
                  category={notice.achievement.category}
                  unlocked={true}
                  size="md"
                />
              </motion.div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5b49be] dark:text-[#b9acff]">
                    Achievement Unlocked
                  </span>
                  <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Dismiss achievement notification"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-[#7a7682] hover:bg-[#f4eee5] hover:text-[#1f2024] dark:text-[#a6a3b0] dark:hover:bg-[#2c293a] dark:hover:text-[#f6f4f0] transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <h3 className="mt-0.5 font-serif text-base font-semibold text-[#1f2024] dark:text-[#f6f4f0] truncate">
                  {notice.achievement.title}
                </h3>
                <p className="text-xs text-[#5a5861] dark:text-[#b5b2bf] line-clamp-2">
                  {notice.achievement.description}
                </p>

                <button
                  type="button"
                  onClick={onOpenAchievements}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#5b49be] hover:text-[#4837a8] dark:text-[#b9acff] dark:hover:text-[#d5cbff] transition-colors cursor-pointer"
                >
                  <span>View Achievements</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
