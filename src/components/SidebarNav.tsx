import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CalendarDays,
  CheckSquare,
  ChevronDown,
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
  Home,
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
import { QuoteAuraLogo } from './QuoteAuraLogo';
import { triggerHaptic } from '../utils/nativeAndroid';

export interface NavSectionItem {
  id: ViewMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  keywords: string[];
  count?: number;
  statusText?: string;
}

export interface NavSection {
  id: string;
  title: string;
  items: NavSectionItem[];
}

interface SidebarNavProps {
  activeView: ViewMode;
  onChangeView: (view: ViewMode) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLogout: () => void;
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

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeView,
  onChangeView,
  theme,
  onToggleTheme,
  onLogout,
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
  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >({
    discover: false,
    experiences: true,
    reflection: true,
    growth: true,
    creativity: true,
  });

  const sections: NavSection[] = useMemo(
    () => [
      {
        id: 'discover',
        title: 'Discover',
        items: [
          {
            id: 'discover',
            label: 'Home',
            icon: Home,
            keywords: ['home', 'quotes', 'discover', 'categories', 'custom'],
          },
          {
            id: 'feature-hub',
            label: 'Feature Hub',
            icon: LayoutGrid,
            keywords: ['hub', 'features', 'all', 'explore', 'directory'],
          },
          {
            id: 'daily',
            label: 'Daily Quote',
            icon: Sun,
            keywords: ['daily', 'today', 'spotlight', 'quote'],
          },
          {
            id: 'mood-quotes',
            label: 'Mood-Based Quotes',
            icon: Smile,
            keywords: ['mood', 'feelings', 'happy', 'stressed', 'peaceful'],
          },
          {
            id: 'compass',
            label: 'Decision Compass',
            icon: Compass,
            keywords: ['compass', 'decision', 'stuck', 'advice', 'direction'],
          },
          {
            id: 'matchmaker',
            label: 'Quote Matchmaker',
            icon: Sparkles,
            keywords: ['matchmaker', 'personalized', 'recommendations', 'for you'],
          },
        ],
      },
      {
        id: 'experiences',
        title: 'Experiences',
        items: [
          {
            id: 'galaxy',
            label: 'Inspiration Galaxy',
            icon: Sparkles,
            keywords: ['galaxy', 'stars', 'planets', 'cosmos', 'constellation'],
          },
          {
            id: 'fortune-box',
            label: 'Quote Fortune Box',
            icon: Gift,
            keywords: ['fortune', 'box', 'crystal', 'envelope', 'surprise'],
          },
          {
            id: 'swipe-discovery',
            label: 'Quote Swipe',
            icon: Layers,
            keywords: ['swipe', 'cards', 'deck', 'discover'],
          },
          {
            id: 'choose-story',
            label: 'Choose Your Story',
            icon: Compass,
            keywords: ['story', 'interactive', 'choice', 'adventure', 'path'],
          },
          {
            id: 'blind-reveal',
            label: 'Blind Quote Reveal',
            icon: EyeOff,
            keywords: ['blind', 'veil', 'reveal', 'mystery'],
          },
          {
            id: 'cultures',
            label: 'Quotes Across Cultures',
            icon: Globe,
            keywords: ['cultures', 'tamil', 'hindi', 'japanese', 'french', 'spanish', 'arabic', 'greek', 'world'],
          },
          {
            id: 'puzzle',
            label: 'Quote Puzzle',
            icon: Puzzle,
            keywords: ['puzzle', 'game', 'quiz', 'trivia', 'author', 'arrange'],
          },
        ],
      },
      {
        id: 'reflection',
        title: 'Reflection',
        items: [
          {
            id: 'favorites',
            label: 'Favorites',
            icon: Heart,
            keywords: ['favorites', 'saved', 'liked', 'bookmarks'],
            count: favoritesCount,
          },
          {
            id: 'journal',
            label: 'Quote Journal',
            icon: BookOpen,
            keywords: ['journal', 'diary', 'reflection', 'notes', 'write'],
            count: journalCount,
          },
          {
            id: 'then-vs-now',
            label: 'Then vs. Now',
            icon: History,
            keywords: ['then', 'now', 'compare', 'growth', 'revisit'],
          },
          {
            id: 'time-travel',
            label: 'Time Travel Quotes',
            icon: Clock,
            keywords: ['time travel', 'timeline', 'past', 'dates', 'calendar'],
          },
          {
            id: 'mood-calendar',
            label: 'Mood Calendar',
            icon: CalendarDays,
            keywords: ['calendar', 'mood', 'emotional', 'monthly', 'chart'],
          },
          {
            id: 'history',
            label: 'Quote History',
            icon: History,
            keywords: ['history', 'viewed', 'recent', 'past'],
            count: historyCount,
          },
          {
            id: 'capsules',
            label: 'Future Me Capsule',
            icon: Mail,
            keywords: ['capsule', 'future', 'time', 'letter', 'unlock'],
            count: capsulesUnlockedUnreadCount,
          },
          {
            id: 'soundscape',
            label: 'Soundscape',
            icon: Headphones,
            keywords: ['soundscape', 'audio', 'rain', 'forest', 'ocean', 'meditation', 'piano'],
          },
          {
            id: 'inspiration-dna',
            label: 'Inspiration DNA',
            icon: Dna,
            keywords: ['dna', 'personality', 'radar', 'traits', 'insights'],
          },
        ],
      },
      {
        id: 'growth',
        title: 'Growth',
        items: [
          {
            id: 'journey-30',
            label: '30-Day Journey',
            icon: Flame,
            keywords: ['30', 'journey', 'days', 'challenge', 'habit'],
            count: journeyCompletedDays,
          },
          {
            id: 'goals',
            label: 'Goal Tracker',
            icon: Target,
            keywords: ['goal', 'tracker', 'milestones', 'progress', 'tasks'],
            count: activeGoalsCount,
          },
          {
            id: 'daily-challenge',
            label: 'Daily Challenge',
            icon: CheckSquare,
            keywords: ['challenge', 'habit', 'prompt', 'daily'],
            statusText: challengeCompleted ? 'Done' : undefined,
          },
          {
            id: 'streak',
            label: 'Quote Streak',
            icon: Flame,
            keywords: ['streak', 'consistency', 'days', 'habit'],
            count: streakDays,
          },
          {
            id: 'achievements',
            label: 'Achievements',
            icon: Award,
            keywords: ['achievements', 'badges', 'rewards', 'trophies'],
            count: achievementsUnlockedCount,
          },
          {
            id: 'collectibles',
            label: 'Quote Collectibles',
            icon: Gem,
            keywords: ['collectibles', 'cards', 'rarity', 'gems', 'keepsakes'],
          },
        ],
      },
      {
        id: 'creativity',
        title: 'Creativity',
        items: [
          {
            id: 'poster-studio',
            label: 'Quote Poster Studio',
            icon: Palette,
            keywords: ['poster', 'studio', 'design', 'download', 'image', 'art'],
          },
          {
            id: 'scrapbook',
            label: 'Inspiration Scrapbook',
            icon: Layers,
            keywords: ['scrapbook', 'collage', 'stickers', 'photos', 'pages'],
          },
          {
            id: 'color-emotion',
            label: 'Color Emotion Art',
            icon: Palette,
            keywords: ['color', 'emotion', 'abstract', 'art', 'gradient', 'png'],
          },
          {
            id: 'secret-message',
            label: 'Secret Quote Message',
            icon: Lock,
            keywords: ['secret', 'qr', 'message', 'envelope', 'share'],
          },
          {
            id: 'quote-remix',
            label: 'Quote Remix Studio',
            icon: Wand2,
            keywords: ['remix', 'create', 'craft', 'blocks', 'mix'],
          },
        ],
      },
    ],
    [
      achievementsUnlockedCount,
      activeGoalsCount,
      capsulesUnlockedUnreadCount,
      challengeCompleted,
      favoritesCount,
      historyCount,
      journalCount,
      journeyCompletedDays,
      streakDays,
    ]
  );

  // Auto-expand the section containing the active view when activeView changes
  useEffect(() => {
    const parent = sections.find((sec) =>
      sec.items.some((item) => item.id === activeView)
    );
    if (parent) {
      setCollapsedSections((prev) =>
        prev[parent.id] ? { ...prev, [parent.id]: false } : prev
      );
    }
  }, [activeView, sections]);

  const activeItemLabel = useMemo(() => {
    if (activeView === 'more') return 'Features';
    for (const sec of sections) {
      const match = sec.items.find((i) => i.id === activeView);
      if (match) return match.label;
    }
    return 'Home';
  }, [sections, activeView]);

  const isRootTab =
    activeView === 'discover' ||
    activeView === 'daily' ||
    activeView === 'favorites' ||
    activeView === 'journal' ||
    activeView === 'more';

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const visibleSections = useMemo(() => {
    if (!trimmedQuery) return sections;
    return sections
      .map((sec) => ({
        ...sec,
        items: sec.items.filter(
          (item) =>
            item.label.toLowerCase().includes(trimmedQuery) ||
            sec.title.toLowerCase().includes(trimmedQuery) ||
            item.keywords.some((kw) => kw.includes(trimmedQuery))
        ),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [sections, trimmedQuery]);

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const handleSelectView = (view: ViewMode) => {
    onChangeView(view);
  };

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col">
      {/* Brand & Theme Toggle Header */}
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3.5 border-b border-[#eadfe6] dark:border-[#2a2538]">
        <button
          type="button"
          onClick={() => handleSelectView('discover')}
          aria-label="QuoteAura Home"
          className="hover:opacity-85 transition-opacity whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4] rounded-lg"
        >
          <QuoteAuraLogo size="sm" layout="horizontal" />
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#e3d7e4] dark:border-[#352f47] bg-gradient-to-r from-[#faf4ee] to-[#f4edfb] dark:from-[#242033] dark:to-[#2a243d] px-3 text-xs font-medium text-[#2d1f44] dark:text-[#ece9f2] hover:border-[#cbb8e6] dark:hover:border-[#4c426a] shadow-xs transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#e2b86d]" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#6649b8]" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Feature Quick Search */}
      <div className="px-3.5 pt-3.5 pb-2">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8d7e9e] dark:text-[#8f87a5]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setSearchQuery('');
              }
            }}
            placeholder="Find a feature..."
            aria-label="Search app features"
            className="w-full rounded-full border border-[#e5dae3] dark:border-[#2e293d] bg-[#faf4ee]/85 dark:bg-[#211d2e] py-1.5 pl-8.5 pr-7 text-xs text-[#241934] dark:text-[#f6f4f0] placeholder:text-[#8d7e9e] dark:placeholder:text-[#837b99] focus:border-[#b9a3f7] focus:bg-[#fffcf7] dark:focus:bg-[#262136] focus:outline-none focus:ring-2 focus:ring-[#6d4ec4]/25 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear feature search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8d7e9e] hover:text-[#241934] dark:hover:text-[#f6f4f0] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Sections List */}
      <nav
        aria-label="Primary navigation"
        className="flex-1 overflow-y-auto px-3 py-2 space-y-3.5 [scrollbar-width:thin]"
      >
        {visibleSections.length === 0 ? (
          <div className="px-2 py-6 text-center space-y-2">
            <p className="text-xs text-[#6f6180] dark:text-[#9c94b0]">
              No features match “{searchQuery}”.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-medium text-[#5e41b3] dark:text-[#c4b5fd] hover:underline cursor-pointer"
            >
              Clear search
            </button>
          </div>
        ) : (
          visibleSections.map((section) => {
            const isCollapsed =
              !trimmedQuery && Boolean(collapsedSections[section.id]);

            return (
              <div key={section.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  aria-expanded={!isCollapsed}
                  className="group flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#7c6d8e] hover:text-[#3b2859] dark:text-[#9188a8] dark:hover:text-[#e3dcf5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4]"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span>{section.title}</span>
                    {isCollapsed && (
                      <span className="text-[10px] font-medium text-[#a394b5] dark:text-[#756d8c] tabular-nums">
                        {section.items.length}
                      </span>
                    )}
                  </span>
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md group-hover:bg-[#f2eafb] dark:group-hover:bg-[#262038] transition-colors">
                    {isCollapsed ? (
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {!isCollapsed && (
                  <ul className="space-y-0.5 pt-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeView === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectView(item.id)}
                            aria-current={isActive ? 'page' : undefined}
                            className={`group flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4] ${
                              isActive
                                ? 'border border-[#ddd0f2] bg-gradient-to-r from-[#efe7fb] via-[#f5eefc] to-[#faf2f0] text-[#4b319c] font-semibold shadow-[0_4px_14px_-6px_rgba(88,55,170,0.28)] dark:border-[#443966] dark:from-[#2b2345] dark:to-[#241e38] dark:text-[#d5c8ff]'
                                : 'border border-transparent text-[#4b3e5d] font-medium hover:bg-[#f5eef8]/80 hover:text-[#241934] hover:translate-x-[2px] dark:text-[#bab2cd] dark:hover:bg-[#241f34] dark:hover:text-[#f6f4f0]'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              {isActive && (
                                <span
                                  aria-hidden="true"
                                  className="h-4 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#7454c7] to-[#c99442] dark:from-[#b7a3f5] dark:to-[#e2b86d]"
                                />
                              )}
                              <Icon
                                className={`h-4 w-4 shrink-0 transition-colors ${
                                  isActive
                                    ? 'text-[#6243b8] dark:text-[#c4b5fd]'
                                    : 'text-[#827394] group-hover:text-[#6243b8] dark:text-[#8b82a1] dark:group-hover:text-[#c4b5fd]'
                                }`}
                                aria-hidden="true"
                              />
                              <span className="truncate">{item.label}</span>
                            </span>

                            {typeof item.count === 'number' && item.count > 0 && (
                              <span
                                className={`shrink-0 text-[11px] tabular-nums ${
                                  isActive
                                    ? 'font-semibold text-[#5b3eb2] dark:text-[#d5c8ff]'
                                    : 'text-[#8c7e9d] dark:text-[#7f7696]'
                                }`}
                              >
                                {item.count}
                              </span>
                            )}
                            {item.statusText && (
                              <span className="shrink-0 text-[11px] font-medium text-[#2d8558] dark:text-[#6fd19c]">
                                {item.statusText}
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })
        )}
      </nav>

      {/* Sidebar Footer: Log out to Welcome Screen */}
      <div className="border-t border-[#eadfe6] dark:border-[#2a2538] p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#e5dae3] dark:border-[#322b44] bg-[#faf4ee]/85 dark:bg-[#211d2e] px-3 py-2 text-xs font-medium text-[#5c3e6b] hover:border-[#dcb8be] hover:bg-[#fdf0ee] hover:text-[#9c3a4c] dark:text-[#cfc8df] dark:hover:border-[#6a3b48] dark:hover:bg-[#332028] dark:hover:text-[#f5a8b6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4]"
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        aria-label="QuoteAura sidebar"
        className="hidden lg:flex lg:w-[268px] lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen border-r border-[#e8dce4] dark:border-[#2a2538] bg-[#fffcf7]/86 dark:bg-[#171422]/90 backdrop-blur-md z-20"
      >
        {renderSidebarBody()}
      </aside>

      {/* Mobile Native-Style Compact Top App Bar (< lg) */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-[#e8dce4] dark:border-[#2a2538] bg-[#fbf7f1]/94 dark:bg-[#14111d]/95 backdrop-blur-md pt-[var(--app-safe-top,env(safe-area-inset-top))]">
        <div className="flex h-[54px] items-center justify-between gap-2 px-3.5">
          <div className="flex min-w-0 items-center gap-2">
            {!isRootTab ? (
              <button
                type="button"
                onClick={() => {
                  void triggerHaptic('light');
                  handleSelectView('more');
                }}
                aria-label="Back to Explore features"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e4d8e2] dark:border-[#2f293f] bg-[#fffcf7] dark:bg-[#1e1a2a] text-[#2d1f44] dark:text-[#ece9f2] active:scale-[0.94] transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4]"
              >
                <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
              </button>
            ) : null}

            {isRootTab ? (
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void triggerHaptic('light');
                    handleSelectView('discover');
                  }}
                  aria-label="QuoteAura Home"
                  className="whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4] rounded-md"
                >
                  <QuoteAuraLogo size="sm" layout="horizontal" />
                </button>
                {activeView !== 'discover' && (
                  <>
                    <span
                      aria-hidden="true"
                      className="text-xs text-[#9b8dab] dark:text-[#726a88]"
                    >
                      ·
                    </span>
                    <span className="truncate text-xs font-semibold text-[#5e41b3] dark:text-[#c4b5fd]">
                      {activeItemLabel}
                    </span>
                  </>
                )}
              </div>
            ) : (
              <span className="truncate font-serif text-base font-semibold text-[#241934] dark:text-[#f6f4f0]">
                {activeItemLabel}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                void triggerHaptic('light');
                onToggleTheme();
              }}
              aria-label={
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              className="inline-flex h-10 min-w-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#e4d8e2] dark:border-[#2f293f] bg-gradient-to-r from-[#fffcf7] to-[#f4edfb] dark:from-[#1e1a2a] dark:to-[#272138] px-2.5 sm:px-3 text-xs font-medium text-[#2d1f44] dark:text-[#ece9f2] active:scale-[0.95] transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-[#e2b86d]" aria-hidden="true" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#6649b8]" aria-hidden="true" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                void triggerHaptic('medium');
                onLogout();
              }}
              aria-label="Log out"
              title="Log out"
              className="inline-flex h-10 min-w-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#e4d8e2] dark:border-[#2f293f] bg-[#fffcf7] dark:bg-[#1e1a2a] px-2.5 sm:px-3 text-xs font-medium text-[#5c3e6b] hover:bg-[#fdf0ee] hover:text-[#9c3a4c] dark:text-[#cfc8df] dark:hover:bg-[#332028] dark:hover:text-[#f5a8b6] active:scale-[0.95] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
};
