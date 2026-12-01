import React from 'react';

const EDGE_SPARKLES = [
  { id: 'sp-1', top: '10%', left: '7%', size: 12, color: 'gold', delay: '0.4s' },
  { id: 'sp-2', top: '16%', right: '8%', size: 11, color: 'lavender', delay: '1.8s' },
  { id: 'sp-3', bottom: '18%', left: '9%', size: 10, color: 'rose', delay: '2.9s' },
  { id: 'sp-4', bottom: '14%', right: '7%', size: 13, color: 'gold', delay: '1.1s' },
];

export const AmbientBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0"
    >
      {/* Base warm cream, blush, and pale lavender editorial wash */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          background:
            'radial-gradient(95% 75% at 88% 8%, rgba(226, 212, 249, 0.55) 0%, transparent 56%), radial-gradient(85% 75% at 10% 88%, rgba(244, 214, 208, 0.52) 0%, transparent 58%), radial-gradient(75% 65% at 52% 42%, rgba(255, 247, 232, 0.72) 0%, transparent 65%), linear-gradient(180deg, #fbf7f1 0%, #f8f1ea 55%, #f5ece8 100%)',
        }}
      />

      {/* Dark mode velvety plum-obsidian atmospheric wash */}
      <div
        className="hidden dark:block absolute inset-0"
        style={{
          background:
            'radial-gradient(90% 70% at 86% 10%, rgba(120, 96, 208, 0.16) 0%, transparent 56%), radial-gradient(80% 70% at 12% 88%, rgba(196, 128, 124, 0.11) 0%, transparent 56%), radial-gradient(70% 55% at 50% 45%, rgba(212, 166, 92, 0.05) 0%, transparent 62%), linear-gradient(180deg, #13111a 0%, #161320 60%, #121018 100%)',
        }}
      />

      {/* Top-right delicate editorial arc flourish */}
      <svg
        viewBox="0 0 360 360"
        fill="none"
        className="absolute -top-16 -right-16 h-72 w-72 sm:h-96 sm:w-96 opacity-[0.14] dark:opacity-[0.09]"
      >
        <circle
          cx="210"
          cy="150"
          r="138"
          stroke="#8E72D8"
          strokeWidth="0.9"
          strokeDasharray="3 6"
        />
        <path
          d="M118 42C168 88 228 112 318 108"
          stroke="#C59348"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M150 22C184 96 244 148 338 164"
          stroke="#A88CE8"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
      </svg>

      {/* Bottom-left subtle botanical line flourish */}
      <svg
        viewBox="0 0 320 320"
        fill="none"
        className="absolute -bottom-16 -left-14 h-64 w-64 sm:h-80 sm:w-80 opacity-[0.14] dark:opacity-[0.08]"
      >
        <circle
          cx="120"
          cy="200"
          r="116"
          stroke="#C88A84"
          strokeWidth="0.9"
          strokeDasharray="2 7"
        />
        <path
          d="M28 278C86 232 146 218 226 242"
          stroke="#9B80DC"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M68 296C106 236 156 196 220 184"
          stroke="#C59348"
          strokeWidth="0.75"
          strokeLinecap="round"
        />
      </svg>

      {/* Four unobtrusive low-opacity edge sparkles */}
      {EDGE_SPARKLES.map((sp) => (
        <svg
          key={sp.id}
          viewBox="0 0 16 16"
          fill="none"
          className={`animate-star-twinkle absolute ${
            sp.color === 'gold'
              ? 'text-[#c99442]/38 dark:text-[#e2b86d]/40'
              : sp.color === 'rose'
                ? 'text-[#d47873]/34 dark:text-[#e6a39e]/38'
                : 'text-[#8e73da]/38 dark:text-[#b49ef4]/42'
          }`}
          style={{
            top: sp.top,
            left: sp.left,
            right: sp.right,
            bottom: sp.bottom,
            width: `${sp.size}px`,
            height: `${sp.size}px`,
            animationDelay: sp.delay,
            animationDuration: '7s',
          }}
        >
          <path
            d="M8 0.8L9.5 6.5L15.2 8L9.5 9.5L8 15.2L6.5 9.5L0.8 8L6.5 6.5L8 0.8Z"
            fill="currentColor"
          />
        </svg>
      ))}
    </div>
  );
};
