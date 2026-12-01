import React from 'react';
import { Award, Flame } from 'lucide-react';
import { StreakData } from '../types/quote';

interface StreakWidgetProps {
  streak: StreakData;
}

export const StreakWidget: React.FC<StreakWidgetProps> = ({ streak }) => {
  const currentLabel = streak.currentStreak === 1 ? 'day' : 'days';
  const longestLabel = streak.longestStreak === 1 ? 'day' : 'days';

  return (
    <section
      aria-label="Daily quote streak"
      className="mx-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/88 dark:bg-[#1c1b23]/85 px-4 py-3 sm:px-5 backdrop-blur-sm shadow-[0_8px_24px_-16px_rgba(31,32,36,0.1)]"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fdf0ea] text-[#d66a45] dark:bg-[#32221e] dark:text-[#f4a98e]">
          <Flame className="h-4.5 w-4.5 fill-current/20" aria-hidden="true" />
        </span>

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-sm font-semibold text-[#1f2024] dark:text-[#f6f4f0] tabular-nums">
            {streak.currentStreak} {currentLabel}
          </span>
          <span className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
            Current Streak
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs sm:text-sm text-[#5a5861] dark:text-[#b5b2bf] tabular-nums">
        <div className="flex items-center gap-1.5">
          <Award
            className="h-4 w-4 text-[#6d5bd0] dark:text-[#b9acff]"
            aria-hidden="true"
          />
          <span>
            Longest:{' '}
            <strong className="font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
              {streak.longestStreak} {longestLabel}
            </strong>
          </span>
        </div>
      </div>
    </section>
  );
};
