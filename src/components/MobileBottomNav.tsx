import React from 'react';
import { BookOpen, Heart, Home, LayoutGrid, Sun } from 'lucide-react';
import { ViewMode } from '../types/quote';
import { triggerHaptic } from '../utils/nativeAndroid';

interface MobileBottomNavProps {
  activeView: ViewMode;
  onChangeView: (view: ViewMode) => void;
  favoritesCount: number;
  capsulesUnlockedUnreadCount: number;
}

const PRIMARY_TABS: ReadonlyArray<{
  id: 'discover' | 'daily' | 'favorites' | 'journal' | 'more';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'discover', label: 'Home', icon: Home },
  { id: 'daily', label: 'Daily', icon: Sun },
  { id: 'favorites', label: 'Saved', icon: Heart },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'more', label: 'More', icon: LayoutGrid },
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeView,
  onChangeView,
  favoritesCount,
  capsulesUnlockedUnreadCount,
}) => {
  const isPrimaryTab =
    activeView === 'discover' ||
    activeView === 'daily' ||
    activeView === 'favorites' ||
    activeView === 'journal' ||
    activeView === 'more';

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[#e8dce4] dark:border-[#2a2538] bg-[#fffcf7]/95 dark:bg-[#171422]/96 backdrop-blur-lg shadow-[0_-8px_28px_-12px_rgba(48,28,88,0.16)] dark:shadow-[0_-8px_28px_-12px_rgba(0,0,0,0.65)] pb-[var(--app-safe-bottom,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-stretch px-1.5 py-1">
        {PRIMARY_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tab.id === 'more'
              ? activeView === 'more' || !isPrimaryTab
              : activeView === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                void triggerHaptic('light');
                onChangeView(tab.id);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 transition-all duration-150 cursor-pointer active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4] ${
                isActive
                  ? 'text-[#5b3eb2] dark:text-[#d0c3ff]'
                  : 'text-[#736485] hover:text-[#241934] dark:text-[#968ead] dark:hover:text-[#f6f4f0]'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 h-7 w-12 rounded-full bg-[#efe7fb] dark:bg-[#2a2245]"
                />
              )}

              <span className="relative z-10 inline-flex items-center justify-center h-6 w-6">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                {tab.id === 'favorites' && favoritesCount > 0 && (
                  <span className="absolute -top-1 -right-2.5 min-w-[16px] rounded-full bg-[#6d4ec4] dark:bg-[#937ae8] px-1 text-[9px] font-bold leading-[15px] text-white tabular-nums">
                    {favoritesCount > 99 ? '99+' : favoritesCount}
                  </span>
                )}
                {tab.id === 'more' && capsulesUnlockedUnreadCount > 0 && (
                  <span
                    aria-label={`${capsulesUnlockedUnreadCount} unlocked capsules`}
                    className="absolute -top-0.5 -right-1 h-2 w-2 rounded-full bg-[#c99442] ring-2 ring-[#fffcf7] dark:ring-[#171422]"
                  />
                )}
              </span>

              <span
                className={`relative z-10 text-[11px] leading-tight tracking-[0.01em] ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
