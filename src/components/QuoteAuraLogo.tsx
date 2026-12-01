import React, { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface QuoteAuraLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  layout?: 'horizontal' | 'vertical' | 'mark-only';
  showWordmark?: boolean;
  animated?: boolean;
  tone?: 'auto' | 'parchment';
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 30, text: 'text-xl', gap: 'gap-2.5' },
  md: { icon: 38, text: 'text-2xl', gap: 'gap-3' },
  lg: { icon: 52, text: 'text-3xl', gap: 'gap-3' },
  xl: { icon: 118, text: 'text-[2.65rem] sm:text-[3.35rem]', gap: 'gap-0' },
} as const;

export const QuoteAuraLogo: React.FC<QuoteAuraLogoProps> = ({
  size = 'sm',
  layout = 'horizontal',
  showWordmark = true,
  animated = false,
  tone = 'auto',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();
  const cfg = SIZE_MAP[size];

  const qGradId = `qa-q-${uid}`;
  const ribLightId = `qa-ribl-${uid}`;
  const ribDeepId = `qa-ribd-${uid}`;
  const starGradId = `qa-star-${uid}`;

  const shouldAnimate = animated && !prefersReducedMotion;
  const isParchment = tone === 'parchment';

  return (
    <span
      className={`inline-flex items-center ${
        layout === 'vertical' ? 'flex-col text-center' : 'flex-row'
      } ${cfg.gap} ${className}`}
    >
      <span
        className="relative inline-flex shrink-0 items-center justify-center"
        style={{ width: cfg.icon, height: cfg.icon }}
        aria-hidden="true"
      >
        <svg
          width={cfg.icon}
          height={cfg.icon}
          viewBox="0 0 112 98"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 overflow-visible"
        >
          <defs>
            <linearGradient
              id={qGradId}
              x1="28"
              y1="14"
              x2="78"
              y2="78"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#5C3A8E" />
              <stop offset="50%" stopColor="#3F216C" />
              <stop offset="100%" stopColor="#2B144D" />
            </linearGradient>

            <linearGradient
              id={ribLightId}
              x1="10"
              y1="72"
              x2="58"
              y2="68"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#EDE2F8" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#CBB3EB" />
              <stop offset="100%" stopColor="#855FC2" />
            </linearGradient>

            <linearGradient
              id={ribDeepId}
              x1="34"
              y1="62"
              x2="98"
              y2="68"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#563188" />
              <stop offset="55%" stopColor="#3D1F68" />
              <stop offset="100%" stopColor="#65419A" />
            </linearGradient>

            <linearGradient
              id={starGradId}
              x1="84"
              y1="4"
              x2="84"
              y2="38"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F5CE75" />
              <stop offset="55%" stopColor="#D69A42" />
              <stop offset="100%" stopColor="#B87A2A" />
            </linearGradient>
          </defs>

          {/* High-contrast classic editorial serif 'Q' ring */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M52 14C34.2 14 21.8 26.2 21.8 43.2C21.8 60.2 34.2 72.4 52 72.4C69.8 72.4 82.2 60.2 82.2 43.2C82.2 26.2 69.8 14 52 14ZM52 18.2C63 18.2 71.4 28.8 71.4 43.2C71.4 57.6 63 68.2 52 68.2C41 68.2 32.6 57.6 32.6 43.2C32.6 28.8 41 18.2 52 18.2Z"
            fill={isParchment ? `url(#${qGradId})` : undefined}
            className={
              isParchment
                ? undefined
                : 'fill-[#3b1f66] dark:fill-[#efe8ff]'
            }
          />

          {/* Twin serif comma quotation marks inside the Q bowl */}
          <g
            className={
              isParchment
                ? 'fill-[#321856]'
                : 'fill-[#321856] dark:fill-[#efe8ff]'
            }
          >
            <path d="M44.2 30.2C41.7 30.2 39.9 31.9 39.9 34.3C39.9 36.4 41.3 37.9 43.1 38.2C42.9 40.2 41.7 41.9 39.7 43.2L41.3 45.2C45.2 43.1 47.5 39.7 47.5 35.5C47.5 32.1 46.2 30.2 44.2 30.2Z" />
            <path d="M57.6 30.2C55.1 30.2 53.3 31.9 53.3 34.3C53.3 36.4 54.7 37.9 56.5 38.2C56.3 40.2 55.1 41.9 53.1 43.2L54.7 45.2C58.6 43.1 60.9 39.7 60.9 35.5C60.9 32.1 59.6 30.2 57.6 30.2Z" />
          </g>

          {/* Left creamy-lavender ribbon sweep */}
          <path
            d="M11 72.5C21.2 61.5 36.2 56.8 50.8 66.2C58.2 71 65.5 73.5 72.2 73C63.6 76 54.4 73.6 46.2 68.4C34.4 61 22.8 64.2 11 72.5Z"
            fill={`url(#${ribLightId})`}
          />

          {/* Sweeping main deep plum Q tail flourish */}
          <path
            d="M28.5 62.6C37.8 58.8 48.2 62.2 57.6 68.8C69.4 77 84.8 77.6 99.2 66.2C89.2 81.2 71.2 84.2 55.6 73.4C46.2 66.8 36.8 64 28.5 62.6Z"
            fill={`url(#${ribDeepId})`}
          />

          {/* Crisp ribbon edge highlight */}
          <path
            d="M16 69.2C25.8 61.6 37.8 60.4 49 67.2C59.2 73.4 71.2 75.6 82.8 72.2"
            stroke="#F4EBFF"
            strokeWidth="1.05"
            strokeOpacity="0.6"
            strokeLinecap="round"
            fill="none"
          />

          {/* Three warm golden 4-point sparkles at upper-right */}
          <motion.g
            animate={
              shouldAnimate
                ? { scale: [1, 1.09, 1], rotate: [0, 3, 0] }
                : undefined
            }
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '84px 20px' }}
          >
            <path
              d="M84 4.5L87.2 16.8L99.5 20L87.2 23.2L84 35.5L80.8 23.2L68.5 20L80.8 16.8L84 4.5Z"
              fill={`url(#${starGradId})`}
            />
          </motion.g>

          <motion.path
            d="M95.5 5.5L96.6 9.4L100.5 10.5L96.6 11.6L95.5 15.5L94.4 11.6L90.5 10.5L94.4 9.4L95.5 5.5Z"
            fill="#DC9F46"
            animate={shouldAnimate ? { opacity: [0.6, 1, 0.6] } : undefined}
            transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M97 26.5L98 29.8L101.2 30.8L98 31.8L97 35L96 31.8L92.8 30.8L96 29.8L97 26.5Z"
            fill="#CC8D36"
            animate={shouldAnimate ? { opacity: [0.5, 0.95, 0.5] } : undefined}
            transition={{
              duration: 3.6,
              delay: 0.7,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </svg>
      </span>

      {showWordmark && layout !== 'mark-only' && (
        <span
          className={`font-serif font-semibold tracking-[-0.02em] leading-none whitespace-nowrap ${
            isParchment
              ? 'text-[#2c1444]'
              : 'text-[#2c1444] dark:text-[#f6f4f0]'
          } ${cfg.text}`}
        >
          QuoteAura
        </span>
      )}
    </span>
  );
};
