import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CATEGORY_FILTERS } from '../data/quotes';
import { CategoryFilter } from '../types/quote';
import { triggerHaptic } from '../utils/nativeAndroid';

interface CategoryTabsProps {
  selectedCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      role="tablist"
      aria-label="Quote categories"
      className="no-scrollbar flex snap-x snap-mandatory scroll-px-4 items-center gap-2 overflow-x-auto px-1 py-1.5 sm:flex-wrap sm:justify-center sm:overflow-visible"
    >
      {CATEGORY_FILTERS.map((category) => {
        const isSelected = selectedCategory === category;
        return (
          <button
            key={category}
            role="tab"
            type="button"
            aria-selected={isSelected}
            onClick={() => {
              void triggerHaptic('light');
              onSelectCategory(category);
            }}
            className={`relative snap-start min-h-[44px] sm:min-h-[40px] rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d4ec4] dark:focus-visible:ring-[#b7a3f5] ${
              isSelected
                ? 'text-white shadow-[0_8px_20px_-6px_rgba(92,59,176,0.52)]'
                : 'border border-[#e6dae6] bg-[#fffcf7]/82 text-[#4c3e5e] hover:border-[#cbb8e6] hover:bg-[#f8f2fc] hover:text-[#2a1b42] hover:-translate-y-[1px] dark:border-[#2e293d] dark:bg-[#1c1927]/85 dark:text-[#c2bcd4] dark:hover:border-[#4b4166] dark:hover:bg-[#252036] dark:hover:text-[#f6f4f0]'
            }`}
          >
            {isSelected && (
              <motion.span
                layoutId={prefersReducedMotion ? undefined : 'active-category-pill'}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-[#b9a3f7]/40"
                style={{
                  background:
                    'linear-gradient(135deg, #7454c7 0%, #5637aa 100%)',
                }}
              />
            )}
            <span className="relative z-10">{category}</span>
          </button>
        );
      })}
    </div>
  );
};
