import React, { useMemo, useState } from 'react';
import { CheckCircle2, Lock, Trophy } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ACHIEVEMENTS } from '../data/achievements';
import { AchievementProgressSnapshot } from '../types/quote';
import { AchievementBadge } from './AchievementBadge';

interface AchievementsViewProps {
  unlockedAtById: Record<string, string>;
  snapshot: AchievementProgressSnapshot;
}

type AchievementFilter = 'all' | 'unlocked' | 'locked';

function formatUnlockedDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unlocked';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  unlockedAtById,
  snapshot,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<AchievementFilter>('all');

  const items = useMemo(() => {
    return ACHIEVEMENTS.map((achievement) => {
      const unlockedAt = unlockedAtById[achievement.id];
      const unlocked = Boolean(unlockedAt);
      const rawProgress = achievement.getProgress(snapshot);
      const currentProgress = unlocked
        ? achievement.target
        : Math.min(rawProgress, achievement.target);
      const percent = Math.min(
        100,
        Math.round((currentProgress / achievement.target) * 100)
      );

      return {
        achievement,
        unlocked,
        unlockedAt,
        currentProgress,
        percent,
      };
    });
  }, [unlockedAtById, snapshot]);

  const unlockedCount = useMemo(
    () => items.filter((item) => item.unlocked).length,
    [items]
  );
  const totalCount = ACHIEVEMENTS.length;
  const overallPercent = Math.round((unlockedCount / totalCount) * 100);

  const filteredItems = useMemo(() => {
    if (filter === 'unlocked') return items.filter((i) => i.unlocked);
    if (filter === 'locked') return items.filter((i) => !i.unlocked);
    return items;
  }, [items, filter]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Header & Overall Progress Summary */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            Achievements
          </h1>
          <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
            Milestones earned by exploring quotes, journaling, tracking moods,
            and staying consistent.
          </p>
        </div>

        {/* Filter Segmented Control */}
        <div
          role="group"
          aria-label="Filter achievements"
          className="inline-flex rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] p-1 self-start sm:self-auto"
        >
          {(
            [
              { id: 'all', label: `All (${totalCount})` },
              { id: 'unlocked', label: `Unlocked (${unlockedCount})` },
              { id: 'locked', label: `Locked (${totalCount - unlockedCount})` },
            ] as { id: AchievementFilter; label: string }[]
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#6d5bd0] text-white dark:bg-[#7c6be6]'
                    : 'text-[#5a5861] dark:text-[#a6a3b0] hover:text-[#1f2024] dark:hover:text-[#f6f4f0]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Total Achievements Progress Banner */}
      <section
        aria-label="Achievement summary"
        className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-gradient-to-br from-[#fffdf9] via-[#faf6f0] to-[#efeafd]/55 dark:from-[#1c1b23] dark:via-[#191821] dark:to-[#27223d]/65 p-5 sm:p-7 shadow-[0_14px_40px_-24px_rgba(31,32,36,0.12)]"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#efeafd] dark:bg-[#292440] text-[#5b49be] dark:text-[#b9acff] ring-1 ring-[#d9cff7] dark:ring-[#463d73]">
              <Trophy className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5b49be] dark:text-[#b9acff]">
                Total Unlocked
              </span>
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#1f2024] dark:text-[#f6f4f0] tabular-nums">
                {unlockedCount}{' '}
                <span className="text-base sm:text-lg font-normal text-[#6b6873] dark:text-[#a6a3b0]">
                  / {totalCount} achievements
                </span>
              </p>
            </div>
          </div>

          <div className="w-full sm:w-64 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium text-[#5a5861] dark:text-[#b5b2bf] tabular-nums">
              <span>Overall Progress</span>
              <span>{overallPercent}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e9e1d5] dark:bg-[#2b2936]">
              <motion.div
                initial={
                  shouldReduceMotion
                    ? { width: `${overallPercent}%` }
                    : { width: 0 }
                }
                animate={{ width: `${overallPercent}%` }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#6d5bd0] to-[#e98b6b] dark:from-[#8d7fe8] dark:to-[#f4a98e]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Achievement Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-10 text-center">
          <p className="font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            {filter === 'unlocked'
              ? 'No achievements unlocked yet'
              : 'Every achievement unlocked!'}
          </p>
          <p className="mt-1.5 text-sm text-[#5a5861] dark:text-[#a6a3b0]">
            {filter === 'unlocked'
              ? 'Keep exploring quotes, saving favorites, and writing reflections to earn your first badge.'
              : 'Congratulations—you have earned every QuoteAura milestone.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map(
            ({
              achievement,
              unlocked,
              unlockedAt,
              currentProgress,
              percent,
            }) => (
              <motion.article
                key={achievement.id}
                initial={
                  shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }
                }
                animate={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                }
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-all duration-150 ${
                  unlocked
                    ? 'border-[#dfd4f6] dark:border-[#423968] bg-[#fffdf9]/98 dark:bg-[#1e1c29]/95 shadow-xs hover:shadow-md hover:-translate-y-[1px]'
                    : 'border-[#e8e1d7] dark:border-[#2b2934] bg-[#faf6f0]/75 dark:bg-[#18171f]/80 opacity-90 hover:opacity-100'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <AchievementBadge
                      achievementId={achievement.id}
                      category={achievement.category}
                      unlocked={unlocked}
                      size="lg"
                    />

                    <div className="text-right">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                          unlocked
                            ? 'text-[#2d6a4f] dark:text-[#8fd4ac]'
                            : 'text-[#7c7886] dark:text-[#8c8899]'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            <span>Unlocked</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>Locked</span>
                          </>
                        )}
                      </span>
                      <p className="mt-0.5 text-[11px] font-medium text-[#6b6873] dark:text-[#9c98a8]">
                        {achievement.category}
                      </p>
                    </div>
                  </div>

                  <h2
                    className={`mt-4 font-serif text-lg font-semibold ${
                      unlocked
                        ? 'text-[#1f2024] dark:text-[#f6f4f0]'
                        : 'text-[#4c4a54] dark:text-[#c7c4d1]'
                    }`}
                  >
                    {achievement.title}
                  </h2>

                  <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#5a5861] dark:text-[#a6a3b0]">
                    {achievement.description}
                  </p>
                </div>

                {/* Progress Bar or Unlocked Date Footer */}
                <div className="mt-5 border-t border-[#ece5db] dark:border-[#2a2834] pt-3.5">
                  {unlocked && unlockedAt ? (
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="font-medium text-[#5b49be] dark:text-[#b9acff]">
                        Completed ({achievement.target}/{achievement.target})
                      </span>
                      <time
                        dateTime={unlockedAt}
                        className="text-[#6b6873] dark:text-[#a6a3b0]"
                      >
                        {formatUnlockedDate(unlockedAt)}
                      </time>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                          {currentProgress} / {achievement.target}{' '}
                          {achievement.unitLabel}
                        </span>
                        <span className="text-[#7a7682] dark:text-[#9c98a8]">
                          {percent}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#e8e0d4] dark:bg-[#2a2835]">
                        <div
                          className="h-full rounded-full bg-[#6d5bd0]/75 dark:bg-[#8d7fe8]/80 transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </motion.article>
            )
          )}
        </div>
      )}
    </div>
  );
};
