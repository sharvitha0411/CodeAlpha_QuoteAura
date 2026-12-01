import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { ThemeMode, ViewMode } from '../types/quote';

interface HeaderProps {
  activeView: ViewMode;
  onChangeView: (view: ViewMode) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  favoritesCount: number;
  historyCount: number;
  journalCount: number;
  achievementsUnlockedCount: number;
  capsulesUnlockedUnreadCount: number;
  activeGoalsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onChangeView,
  theme,
  onToggleTheme,
  favoritesCount,
  historyCount,
  journalCount,
  achievementsUnlockedCount,
  capsulesUnlockedUnreadCount,
  activeGoalsCount,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const navItems: { id: ViewMode; label: string; count?: number }[] = [
    { id: 'discover', label: 'Home' },
    { id: 'favorites', label: 'Favorites', count: favoritesCount },
    { id: 'history', label: 'History', count: historyCount },
    { id: 'journal', label: 'Journal', count: journalCount },
    { id: 'mood-calendar', label: 'Mood Calendar' },
    { id: 'poster-studio', label: 'Poster Studio' },
    {
      id: 'achievements',
      label: 'Achievements',
      count: achievementsUnlockedCount,
    },
    {
      id: 'capsules',
      label: 'Capsules',
      count: capsulesUnlockedUnreadCount,
    },
    { id: 'compass', label: 'Decision Compass' },
    { id: 'puzzle', label: 'Quote Puzzle' },
    { id: 'scrapbook', label: 'Scrapbook' },
    { id: 'matchmaker', label: 'Matchmaker' },
    { id: 'goals', label: 'Goal Tracker', count: activeGoalsCount },
    { id: 'daily', label: 'Daily Quote' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#e8e1d7] dark:border-[#2a2833] bg-[#faf6f0]/88 dark:bg-[#141318]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('discover')}
          className="font-serif text-xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] hover:opacity-85 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5] rounded-md"
        >
          QuoteAura
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex min-w-0 items-center gap-2 2xl:gap-2.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={`relative py-2 text-[11.5px] 2xl:text-[12.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5] rounded-sm ${
                  isActive
                    ? 'text-[#5b49be] dark:text-[#b9acff]'
                    : 'text-[#5a5861] hover:text-[#1f2024] dark:text-[#a6a3b0] dark:hover:text-[#f6f4f0]'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="ml-1 text-xs tabular-nums text-[#8a8691] dark:text-[#7c7988]">
                    ({item.count})
                  </span>
                )}
                {isActive &&
                  (prefersReducedMotion ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#6d5bd0] dark:bg-[#a798f5]"
                    />
                  ) : (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#6d5bd0] dark:bg-[#a798f5]"
                    />
                  ))}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single theme action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1d1c24] px-3.5 py-2 text-xs font-medium text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f4eee5] dark:hover:bg-[#262430] hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-[#f4a98e]" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#6d5bd0]" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
