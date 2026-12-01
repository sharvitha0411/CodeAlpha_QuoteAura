import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  Clock,
  Compass,
  Dna,
  EyeOff,
  Flame,
  Gem,
  Gift,
  Globe,
  Headphones,
  Heart,
  History,
  Layers,
  LayoutGrid,
  Lock,
  LogOut,
  Mail,
  Moon,
  Palette,
  Puzzle,
  Search,
  Smile,
  Sparkles,
  Sun,
  Target,
  Wand2,
  X,
} from 'lucide-react';
import { ThemeMode, ViewMode } from '../types/quote';
import { triggerHaptic } from '../utils/nativeAndroid';

interface MobileMoreViewProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLogout: () => void;
  onNavigate: (view: ViewMode) => void;
  favoritesCount: number;
  historyCount: number;
  journalCount: number;
  achievementsUnlockedCount: number;
  capsulesUnlockedUnreadCount: number;
  activeGoalsCount: number;
  streakDays: number;
  challengeCompleted: boolean;
  journeyCompletedDays: number;
}

interface MoreFeatureItem {
  id: ViewMode;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords: string[];
  badge?: string;
}

interface MoreSection {
  id: string;
  title: string;
  items: MoreFeatureItem[];
}

export const MobileMoreView: React.FC<MobileMoreViewProps> = ({
  theme,
  onToggleTheme,
  onLogout,
  onNavigate,
  favoritesCount,
  historyCount,
  journalCount,
  achievementsUnlockedCount,
  capsulesUnlockedUnreadCount,
  activeGoalsCount,
  streakDays,
  challengeCompleted,
  journeyCompletedDays,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const sections: MoreSection[] = useMemo(
    () => [
      {
        id: 'discover',
        title: 'Discover & Guidance',
        items: [
          {
            id: 'mood-quotes',
            label: 'Mood-Based Quotes',
            subtitle: 'Match words to how you feel right now',
            icon: Smile,
            keywords: ['mood', 'feelings', 'happy', 'stressed', 'peaceful'],
          },
          {
            id: 'compass',
            label: 'Decision Compass',
            subtitle: 'Guided quotes when facing a crossroads',
            icon: Compass,
            keywords: ['compass', 'decision', 'stuck', 'advice', 'direction'],
          },
          {
            id: 'matchmaker',
            label: 'Quote Matchmaker',
            subtitle: 'Personalized feed tuned to your taste',
            icon: Sparkles,
            keywords: ['matchmaker', 'personalized', 'for you'],
          },
          {
            id: 'feature-hub',
            label: 'All Features Overview',
            subtitle: 'Visual showcase of every QuoteAura studio',
            icon: LayoutGrid,
            keywords: ['hub', 'features', 'directory'],
          },
        ],
      },
      {
        id: 'experiences',
        title: 'Interactive Experiences',
        items: [
          {
            id: 'galaxy',
            label: 'Inspiration Galaxy',
            subtitle: 'Interactive cosmos shaped by your journey',
            icon: Sparkles,
            keywords: ['galaxy', 'stars', 'planets', 'constellation'],
          },
          {
            id: 'fortune-box',
            label: 'Quote Fortune Box',
            subtitle: 'Unwrap a quote with reflection & action',
            icon: Gift,
            keywords: ['fortune', 'box', 'crystal', 'surprise'],
          },
          {
            id: 'swipe-discovery',
            label: 'Quote Swipe Deck',
            subtitle: 'Swipe right to save, left to pass',
            icon: Layers,
            keywords: ['swipe', 'cards', 'deck'],
          },
          {
            id: 'choose-story',
            label: 'Choose Your Story',
            subtitle: 'Branching narrative guided by wisdom',
            icon: Compass,
            keywords: ['story', 'interactive', 'choice', 'adventure'],
          },
          {
            id: 'blind-reveal',
            label: 'Blind Quote Reveal',
            subtitle: 'Scratch away the veil to uncover wisdom',
            icon: EyeOff,
            keywords: ['blind', 'veil', 'reveal', 'mystery'],
          },
          {
            id: 'cultures',
            label: 'Quotes Across Cultures',
            subtitle: 'Proverbs & wisdom from world traditions',
            icon: Globe,
            keywords: ['cultures', 'world', 'tamil', 'japanese', 'greek'],
          },
          {
            id: 'puzzle',
            label: 'Quote Puzzle',
            subtitle: 'Fill blanks, guess authors & word games',
            icon: Puzzle,
            keywords: ['puzzle', 'game', 'quiz', 'trivia'],
          },
        ],
      },
      {
        id: 'reflection',
        title: 'Reflection & Memory',
        items: [
          {
            id: 'then-vs-now',
            label: 'Then vs. Now',
            subtitle: 'Compare past reflections with today',
            icon: History,
            keywords: ['then', 'now', 'compare', 'growth'],
          },
          {
            id: 'time-travel',
            label: 'Time Travel Quotes',
            subtitle: 'Revisit quotes across your timeline',
            icon: Clock,
            keywords: ['time', 'timeline', 'past', 'dates'],
          },
          {
            id: 'mood-calendar',
            label: 'Mood Calendar',
            subtitle: 'Track emotional patterns day by day',
            icon: CalendarDays,
            keywords: ['calendar', 'mood', 'monthly'],
          },
          {
            id: 'history',
            label: 'Quote History',
            subtitle: 'Recently explored quotes',
            icon: History,
            keywords: ['history', 'viewed', 'recent'],
            badge: historyCount > 0 ? String(historyCount) : undefined,
          },
          {
            id: 'capsules',
            label: 'Future Me Capsule',
            subtitle: 'Seal notes & quotes for a future date',
            icon: Mail,
            keywords: ['capsule', 'future', 'letter', 'unlock'],
            badge:
              capsulesUnlockedUnreadCount > 0
                ? `${capsulesUnlockedUnreadCount} ready`
                : undefined,
          },
          {
            id: 'soundscape',
            label: 'Soundscape',
            subtitle: 'Calm ambient audio while reading',
            icon: Headphones,
            keywords: ['soundscape', 'audio', 'rain', 'forest', 'meditation'],
          },
          {
            id: 'inspiration-dna',
            label: 'Inspiration DNA',
            subtitle: 'Your personal wisdom taste & profile',
            icon: Dna,
            keywords: ['dna', 'personality', 'radar', 'traits'],
          },
        ],
      },
      {
        id: 'growth',
        title: 'Growth & Habits',
        items: [
          {
            id: 'journey-30',
            label: '30-Day Journey',
            subtitle: 'Guided 30-day mindfulness path',
            icon: Flame,
            keywords: ['30', 'journey', 'days', 'habit'],
            badge:
              journeyCompletedDays > 0
                ? `${journeyCompletedDays}/30`
                : undefined,
          },
          {
            id: 'goals',
            label: 'Goal Tracker',
            subtitle: 'Milestones paired with motivating quotes',
            icon: Target,
            keywords: ['goal', 'tracker', 'milestones', 'progress'],
            badge: activeGoalsCount > 0 ? String(activeGoalsCount) : undefined,
          },
          {
            id: 'daily-challenge',
            label: 'Daily Challenge',
            subtitle: 'One intentional prompt for today',
            icon: CheckSquare,
            keywords: ['challenge', 'prompt', 'daily'],
            badge: challengeCompleted ? 'Done' : undefined,
          },
          {
            id: 'streak',
            label: 'Quote Streak',
            subtitle: 'Your daily reading consistency',
            icon: Flame,
            keywords: ['streak', 'consistency', 'days'],
            badge: streakDays > 0 ? `${streakDays}d` : undefined,
          },
          {
            id: 'achievements',
            label: 'Achievements',
            subtitle: 'Unlockable badges & milestones',
            icon: Award,
            keywords: ['achievements', 'badges', 'rewards'],
            badge:
              achievementsUnlockedCount > 0
                ? String(achievementsUnlockedCount)
                : undefined,
          },
          {
            id: 'collectibles',
            label: 'Quote Collectibles',
            subtitle: 'Rare keepsake cards you unlock',
            icon: Gem,
            keywords: ['collectibles', 'cards', 'rarity', 'gems'],
          },
        ],
      },
      {
        id: 'creativity',
        title: 'Creative Studio',
        items: [
          {
            id: 'poster-studio',
            label: 'Quote Poster Studio',
            subtitle: 'Design custom quote artwork & save PNGs',
            icon: Palette,
            keywords: ['poster', 'studio', 'design', 'image'],
          },
          {
            id: 'scrapbook',
            label: 'Inspiration Scrapbook',
            subtitle: 'Visual collage pages, notes & stickers',
            icon: Layers,
            keywords: ['scrapbook', 'collage', 'stickers', 'pages'],
          },
          {
            id: 'color-emotion',
            label: 'Color Emotion Art',
            subtitle: 'Turn moods & quotes into abstract art',
            icon: Palette,
            keywords: ['color', 'emotion', 'abstract', 'art'],
          },
          {
            id: 'secret-message',
            label: 'Secret Quote Message',
            subtitle: 'Create shareable sealed quote cards',
            icon: Lock,
            keywords: ['secret', 'qr', 'message', 'share'],
          },
          {
            id: 'quote-remix',
            label: 'Quote Remix Studio',
            subtitle: 'Craft & remix original wisdom lines',
            icon: Wand2,
            keywords: ['remix', 'create', 'craft'],
          },
        ],
      },
    ],
    [
      achievementsUnlockedCount,
      activeGoalsCount,
      capsulesUnlockedUnreadCount,
      challengeCompleted,
      historyCount,
      journeyCompletedDays,
      streakDays,
    ]
  );

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    if (!trimmedQuery) return sections;
    return sections
      .map((sec) => ({
        ...sec,
        items: sec.items.filter(
          (item) =>
            item.label.toLowerCase().includes(trimmedQuery) ||
            item.subtitle.toLowerCase().includes(trimmedQuery) ||
            sec.title.toLowerCase().includes(trimmedQuery) ||
            item.keywords.some((kw) => kw.includes(trimmedQuery))
        ),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [sections, trimmedQuery]);

  const handleOpenFeature = (view: ViewMode) => {
    void triggerHaptic('light');
    onNavigate(view);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#241934] dark:text-[#f7f4ef]">
          Explore QuoteAura
        </h1>
        <p className="text-sm text-[#6b5d7d] dark:text-[#a8a0bd]">
          All studios, interactive experiences, reflection tools & settings.
        </p>
      </div>

      {/* Compact Activity Snapshot */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => handleOpenFeature('streak')}
          className="flex flex-col items-center justify-center rounded-2xl border border-[#e7dae3] dark:border-[#2d273e] bg-[#fffcf7]/92 dark:bg-[#1b1826]/92 px-2 py-3 text-center active:scale-[0.97] transition-transform cursor-pointer"
        >
          <span className="font-serif text-lg font-semibold tabular-nums text-[#241934] dark:text-[#f6f4f0]">
            {streakDays}
          </span>
          <span className="text-[11px] text-[#756787] dark:text-[#9c94b0]">
            Streak
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleOpenFeature('favorites')}
          className="flex flex-col items-center justify-center rounded-2xl border border-[#e7dae3] dark:border-[#2d273e] bg-[#fffcf7]/92 dark:bg-[#1b1826]/92 px-2 py-3 text-center active:scale-[0.97] transition-transform cursor-pointer"
        >
          <span className="font-serif text-lg font-semibold tabular-nums text-[#241934] dark:text-[#f6f4f0]">
            {favoritesCount}
          </span>
          <span className="text-[11px] text-[#756787] dark:text-[#9c94b0]">
            Saved
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleOpenFeature('journal')}
          className="flex flex-col items-center justify-center rounded-2xl border border-[#e7dae3] dark:border-[#2d273e] bg-[#fffcf7]/92 dark:bg-[#1b1826]/92 px-2 py-3 text-center active:scale-[0.97] transition-transform cursor-pointer"
        >
          <span className="font-serif text-lg font-semibold tabular-nums text-[#241934] dark:text-[#f6f4f0]">
            {journalCount}
          </span>
          <span className="text-[11px] text-[#756787] dark:text-[#9c94b0]">
            Journal
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleOpenFeature('achievements')}
          className="flex flex-col items-center justify-center rounded-2xl border border-[#e7dae3] dark:border-[#2d273e] bg-[#fffcf7]/92 dark:bg-[#1b1826]/92 px-2 py-3 text-center active:scale-[0.97] transition-transform cursor-pointer"
        >
          <span className="font-serif text-lg font-semibold tabular-nums text-[#241934] dark:text-[#f6f4f0]">
            {achievementsUnlockedCount}
          </span>
          <span className="text-[11px] text-[#756787] dark:text-[#9c94b0]">
            Badges
          </span>
        </button>
      </div>

      {/* Quick Search */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8d7e9e] dark:text-[#8f87a5]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search studios, games, tools..."
          aria-label="Search QuoteAura features"
          className="w-full min-h-[46px] rounded-2xl border border-[#e5dae3] dark:border-[#2e293d] bg-[#fffcf7]/95 dark:bg-[#1c1927] py-2.5 pl-10 pr-9 text-sm text-[#241934] dark:text-[#f6f4f0] placeholder:text-[#8d7e9e] dark:placeholder:text-[#837b99] focus:border-[#b9a3f7] focus:outline-none focus:ring-2 focus:ring-[#6d4ec4]/25"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear feature search"
            className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#8d7e9e] hover:text-[#241934] dark:hover:text-[#f6f4f0] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Quick Shortcuts for Favorites & Journal when searching */}
      {trimmedQuery && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleOpenFeature('favorites')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#e5dae3] dark:border-[#2e293d] bg-[#fffcf7] dark:bg-[#1c1927] px-3.5 py-1.5 text-xs font-medium text-[#3e324f] dark:text-[#e2dceb]"
          >
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Favorites ({favoritesCount})</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenFeature('journal')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#e5dae3] dark:border-[#2e293d] bg-[#fffcf7] dark:bg-[#1c1927] px-3.5 py-1.5 text-xs font-medium text-[#3e324f] dark:text-[#e2dceb]"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Journal ({journalCount})</span>
          </button>
        </div>
      )}

      {/* Categorized Feature List */}
      {filteredSections.length === 0 ? (
        <div className="rounded-3xl border border-[#e7dae3] dark:border-[#2d273e] bg-[#fffcf7]/92 dark:bg-[#1b1826]/92 p-8 text-center space-y-2">
          <p className="text-sm text-[#6f6180] dark:text-[#a8a0bd]">
            No features match “{searchQuery}”.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="min-h-[40px] rounded-full px-4 text-xs font-semibold text-[#5b3eb2] dark:text-[#c4b5fd] hover:underline cursor-pointer"
          >
            Reset search
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredSections.map((section) => (
            <section key={section.id} className="space-y-2">
              <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.09em] text-[#7c6d8e] dark:text-[#968ead]">
                {section.title}
              </h2>

              <div className="overflow-hidden rounded-3xl border border-[#e8dce4] dark:border-[#2d273e] bg-[#fffcf7]/94 dark:bg-[#1b1826]/94 divide-y divide-[#efe5ec] dark:divide-[#262136] shadow-xs">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenFeature(item.id)}
                      className="flex w-full min-h-[58px] items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#f6effb]/70 active:bg-[#efe6fa] dark:hover:bg-[#231f33] dark:active:bg-[#2a243d] transition-colors cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f3ecfc] to-[#faf1ed] dark:from-[#292242] dark:to-[#241f34] text-[#5e41b3] dark:text-[#c4b5fd]">
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[#241934] dark:text-[#f6f4f0]">
                            {item.label}
                          </div>
                          <div className="truncate text-xs text-[#6f6180] dark:text-[#9e96b3]">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {item.badge && (
                          <span className="rounded-full bg-[#efe7fb] dark:bg-[#2b2345] px-2.5 py-0.5 text-[11px] font-semibold text-[#5b3eb2] dark:text-[#d0c3ff] tabular-nums">
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight
                          className="h-4 w-4 text-[#9a8bab] dark:text-[#756d8d]"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* App Preferences & Session Actions */}
      <section className="space-y-2 pt-1">
        <h2 className="px-1 text-xs font-semibold uppercase tracking-[0.09em] text-[#7c6d8e] dark:text-[#968ead]">
          Appearance & Session
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              void triggerHaptic('light');
              onToggleTheme();
            }}
            className="flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border border-[#e8dce4] dark:border-[#2d273e] bg-[#fffcf7]/94 dark:bg-[#1b1826]/94 px-4 py-3 text-sm font-medium text-[#241934] dark:text-[#f6f4f0] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <span className="flex items-center gap-3">
              {theme === 'dark' ? (
                <Sun className="h-4.5 w-4.5 text-[#e2b86d]" aria-hidden="true" />
              ) : (
                <Moon className="h-4.5 w-4.5 text-[#6649b8]" aria-hidden="true" />
              )}
              <span>
                {theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              </span>
            </span>
            <span className="text-xs font-semibold text-[#6649b8] dark:text-[#c4b5fd]">
              {theme === 'dark' ? 'Dark' : 'Light'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              void triggerHaptic('medium');
              onLogout();
            }}
            className="flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border border-[#ebd7da] dark:border-[#3e2932] bg-[#fff8f7]/94 dark:bg-[#231920]/94 px-4 py-3 text-sm font-medium text-[#9c3a4c] dark:text-[#f5a8b6] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
              <span>Log out to Welcome Screen</span>
            </span>
            <ChevronRight className="h-4 w-4 opacity-70" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};
