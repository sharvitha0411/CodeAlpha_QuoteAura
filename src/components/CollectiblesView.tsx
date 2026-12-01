import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Gem, Lock } from 'lucide-react';
import {
  CollectibleEvalContext,
  QUOTE_COLLECTIBLES,
} from '../data/experiencesData';
import { CollectibleRarity } from '../types/quote';

interface CollectiblesViewProps {
  evalContext: CollectibleEvalContext;
}

const RARITY_STYLES: Record<
  CollectibleRarity,
  { badge: string; ring: string; orbBg: string; iconColor: string }
> = {
  Common: {
    badge:
      'bg-[#f0ece4] text-[#5a5861] dark:bg-[#282633] dark:text-[#b5b2bf]',
    ring: 'border-[#dfd6c7] dark:border-[#343140]',
    orbBg: 'from-[#f4eee5] to-[#e7dfd3] dark:from-[#282633] dark:to-[#1f1d28]',
    iconColor: 'text-[#6c6876] dark:text-[#b5b2bf]',
  },
  Rare: {
    badge:
      'bg-[#e6f1fc] text-[#2963a8] dark:bg-[#1e2d45] dark:text-[#8cbcf5]',
    ring: 'border-[#bdd6f4] dark:border-[#2f4b73]',
    orbBg: 'from-[#e9f3fe] to-[#d6e7fb] dark:from-[#1f314a] dark:to-[#1a2538]',
    iconColor: 'text-[#2963a8] dark:text-[#8cbcf5]',
  },
  Epic: {
    badge:
      'bg-[#efeafd] text-[#5b49be] dark:bg-[#2d244d] dark:text-[#c1b4ff]',
    ring: 'border-[#d3c4f8] dark:border-[#4b3c85]',
    orbBg: 'from-[#f3eefe] to-[#e1d4fc] dark:from-[#2f2454] dark:to-[#221b3d]',
    iconColor: 'text-[#5b49be] dark:text-[#c1b4ff]',
  },
  Legendary: {
    badge:
      'bg-[#fdf3dc] text-[#9b6412] dark:bg-[#382b15] dark:text-[#f5c870]',
    ring: 'border-[#f2d493] dark:border-[#6e521e]',
    orbBg: 'from-[#fff6e0] to-[#fae1b1] dark:from-[#3d2f16] dark:to-[#2a200e]',
    iconColor: 'text-[#b57516] dark:text-[#f5c870]',
  },
};

export const CollectiblesView: React.FC<CollectiblesViewProps> = ({
  evalContext,
}) => {
  const [rarityFilter, setRarityFilter] = useState<'All' | CollectibleRarity>(
    'All'
  );
  const [statusFilter, setStatusFilter] = useState<'All' | 'Unlocked' | 'Locked'>(
    'All'
  );

  const enriched = useMemo(() => {
    return QUOTE_COLLECTIBLES.map((item) => {
      const current = item.getCurrent(evalContext);
      const unlocked = current >= item.target;
      const pct = Math.min(100, Math.round((current / item.target) * 100));
      return { item, current, unlocked, pct };
    });
  }, [evalContext]);

  const unlockedCount = enriched.filter((e) => e.unlocked).length;

  const visible = useMemo(() => {
    return enriched.filter(({ item, unlocked }) => {
      if (rarityFilter !== 'All' && item.rarity !== rarityFilter) return false;
      if (statusFilter === 'Unlocked' && !unlocked) return false;
      if (statusFilter === 'Locked' && unlocked) return false;
      return true;
    });
  }, [enriched, rarityFilter, statusFilter]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Quote Collectibles
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Earned purely through reading, journaling, streaks, puzzles, and
          creative exploration—never sold or locked behind paywalls.
        </p>
      </div>

      {/* Collection Summary */}
      <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#efeafd] dark:bg-[#2a2444] text-[#5b49be] dark:text-[#b9acff]">
            <Gem className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0] tabular-nums">
              {unlockedCount} of {QUOTE_COLLECTIBLES.length} Collectibles Earned
            </p>
            <p className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
              Keep engaging with quotes, stories, and creative studios to finish
              your vault.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Unlocked', 'Locked'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#6d5bd0] text-white'
                  : 'bg-[#f4eee5] text-[#4a4752] dark:bg-[#262430] dark:text-[#c7c3d1]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Rarity Filter Tabs */}
      <div className="flex flex-wrap justify-center gap-2">
        {(['All', 'Common', 'Rare', 'Epic', 'Legendary'] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRarityFilter(r)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              rarityFilter === r
                ? 'border-[#6d5bd0] bg-[#efeafd] text-[#4e3db2] dark:border-[#a798f5] dark:bg-[#2a2444] dark:text-[#cfc5ff]'
                : 'border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] text-[#4a4752] dark:text-[#c7c3d1]'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Vault Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map(({ item, current, unlocked, pct }) => {
          const style = RARITY_STYLES[item.rarity];
          return (
            <div
              key={item.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                unlocked
                  ? `${style.ring} bg-[#fffdf9] dark:bg-[#1c1b24] shadow-sm`
                  : 'border-[#e7dfd3] dark:border-[#282633] bg-[#faf6f0]/70 dark:bg-[#18171f]/80 opacity-85'
              }`}
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${style.badge}`}
                  >
                    {item.rarity}
                  </span>
                  {unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2b7a52] dark:text-[#7ad1a3]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unlocked</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-[#8a8691]">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Locked</span>
                    </span>
                  )}
                </div>

                {/* Emblem Artwork */}
                <div
                  className={`mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br ${
                    style.orbBg
                  } border ${style.ring} ${unlocked ? '' : 'grayscale opacity-55'}`}
                >
                  <Award
                    className={`h-9 w-9 ${style.iconColor}`}
                    aria-hidden="true"
                  />
                </div>

                <div className="text-center space-y-1">
                  <h2 className="font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                    {item.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-[#5a5861] dark:text-[#b5b2bf]">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-[#efe9df] dark:border-[#282633]">
                <div className="flex items-center justify-between text-[11px] text-[#6c6876] dark:text-[#9c98a8]">
                  <span>{item.unlockCondition}</span>
                  <span className="tabular-nums font-semibold">
                    {Math.min(current, item.target)}/{item.target}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#e9e1d5] dark:bg-[#2c2a37]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      unlocked
                        ? 'bg-[#2b8a5b] dark:bg-[#6fd19c]'
                        : 'bg-[#6d5bd0] dark:bg-[#a798f5]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
