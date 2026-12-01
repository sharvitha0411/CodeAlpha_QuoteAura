import React from 'react';
import {
  Award,
  Bookmark,
  BookOpen,
  CalendarHeart,
  Crown,
  Flame,
  Heart,
  Lock,
  NotebookPen,
  Palette,
  Sparkles,
  Sun,
  Target,
  Trophy,
} from 'lucide-react';
import { AchievementCategory } from '../types/quote';

interface AchievementBadgeProps {
  achievementId: string;
  category: AchievementCategory;
  unlocked: boolean;
  size?: 'md' | 'lg';
}

const BADGE_ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  'first-inspiration': Sparkles,
  'quote-collector': Bookmark,
  'quote-enthusiast': Heart,
  'daily-reader': Sun,
  'consistency-champion': Flame,
  'inspiration-master': Crown,
  'reflection-starter': NotebookPen,
  'reflective-mind': BookOpen,
  'challenge-accepted': Target,
  'challenge-champion': Trophy,
  'mood-explorer': CalendarHeart,
  'creative-mind': Palette,
};

const CATEGORY_MEDALLION_STYLES: Record<
  AchievementCategory,
  {
    ring: string;
    bg: string;
    icon: string;
  }
> = {
  Discovery: {
    ring: 'ring-[#d9cff7] dark:ring-[#4e4380]',
    bg: 'bg-gradient-to-br from-[#efeafd] via-[#faf6f0] to-[#fdf0ea] dark:from-[#2d264a] dark:via-[#221e33] dark:to-[#332320]',
    icon: 'text-[#5b49be] dark:text-[#c4b7ff]',
  },
  Curation: {
    ring: 'ring-[#f2c8b6] dark:ring-[#673e33]',
    bg: 'bg-gradient-to-br from-[#fdf0ea] via-[#fff7f2] to-[#fbe4da] dark:from-[#36221e] dark:via-[#281c19] dark:to-[#3b251f]',
    icon: 'text-[#b45338] dark:text-[#f6b8a2]',
  },
  Consistency: {
    ring: 'ring-[#f2dc9b] dark:ring-[#614e1f]',
    bg: 'bg-gradient-to-br from-[#fef5d8] via-[#fffaf0] to-[#fcebd2] dark:from-[#382d15] dark:via-[#282114] dark:to-[#352617]',
    icon: 'text-[#9d6711] dark:text-[#f8d77f]',
  },
  Reflection: {
    ring: 'ring-[#c2d4f5] dark:ring-[#354970]',
    bg: 'bg-gradient-to-br from-[#e8effc] via-[#f6f9ff] to-[#efeafd] dark:from-[#1c2539] dark:via-[#1b2030] dark:to-[#282240]',
    icon: 'text-[#35548b] dark:text-[#a2bff3]',
  },
  Growth: {
    ring: 'ring-[#bfe2cd] dark:ring-[#2f5740]',
    bg: 'bg-gradient-to-br from-[#e7f4ec] via-[#f4fbf7] to-[#dcefe3] dark:from-[#192e22] dark:via-[#17241d] dark:to-[#1d3427]',
    icon: 'text-[#246340] dark:text-[#90d8af]',
  },
  Mindfulness: {
    ring: 'ring-[#f0c2ca] dark:ring-[#63333d]',
    bg: 'bg-gradient-to-br from-[#fbe9ec] via-[#fff6f7] to-[#fdf0ea] dark:from-[#341c23] dark:via-[#27181c] dark:to-[#32201d]',
    icon: 'text-[#96394b] dark:text-[#f0a7b5]',
  },
  Creativity: {
    ring: 'ring-[#d3c5f7] dark:ring-[#4d417a]',
    bg: 'bg-gradient-to-br from-[#efeafd] via-[#fdf0ea] to-[#e8effc] dark:from-[#292242] dark:via-[#2f211f] dark:to-[#1d2538]',
    icon: 'text-[#5b49be] dark:text-[#c7baff]',
  },
};

export const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  achievementId,
  category,
  unlocked,
  size = 'lg',
}) => {
  const Icon = BADGE_ICON_MAP[achievementId] ?? Award;
  const style = CATEGORY_MEDALLION_STYLES[category];
  const outerSize = size === 'lg' ? 'h-14 w-14 rounded-2xl' : 'h-11 w-11 rounded-xl';
  const iconSize = size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';

  if (!unlocked) {
    return (
      <div
        aria-hidden="true"
        className={`relative flex ${outerSize} shrink-0 items-center justify-center bg-[#f1ece4]/80 dark:bg-[#23212c] text-[#9b96a4] dark:text-[#6e6a7a] ring-1 ring-[#e2d9cd] dark:ring-[#322f3d]`}
      >
        <Icon className={`${iconSize} opacity-40`} />
        <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#fffdf9] dark:bg-[#1a1921] text-[#8a8691] dark:text-[#7c788a] ring-1 ring-[#e2d9cd] dark:ring-[#322f3d] shadow-2xs">
          <Lock className="h-2.5 w-2.5" />
        </span>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`relative flex ${outerSize} shrink-0 items-center justify-center ${style.bg} ${style.icon} ring-2 ${style.ring} shadow-xs`}
    >
      <Icon className={iconSize} />
      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#fffdf9] dark:bg-[#1c1b23] text-[#d3962a] dark:text-[#f8d77f] ring-1 ring-[#efe4cf] dark:ring-[#3a3647] shadow-2xs">
        <Sparkles className="h-2.5 w-2.5" />
      </span>
    </div>
  );
};
