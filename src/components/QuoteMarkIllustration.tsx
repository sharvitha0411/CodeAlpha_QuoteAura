import React, { useId } from 'react';

interface QuoteMarkIllustrationProps {
  className?: string;
}

export const QuoteMarkIllustration: React.FC<QuoteMarkIllustrationProps> = ({
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradLeft = `qm-l-${uid}`;
  const gradRight = `qm-r-${uid}`;

  return (
    <svg
      viewBox="0 0 68 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradLeft} x1="4" y1="4" x2="28" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C5CD2" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#C99442" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={gradRight} x1="36" y1="4" x2="62" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D47873" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#8E72DC" stopOpacity="0.22" />
        </linearGradient>
      </defs>

      <path
        d="M15.2 4.5C8.1 8.8 3.5 16.3 3.5 25.5C3.5 34.7 9.6 41.2 17.6 41.2C24.2 41.2 29 36.6 29 30.5C29 24.7 24.5 20.4 18.6 20.4C16.6 20.4 14.8 21 13.4 21.9C14.3 16.3 18.1 11.6 23.3 8.8L15.2 4.5Z"
        fill={`url(#${gradLeft})`}
        className="stroke-[#7656cc]/48 dark:stroke-[#b7a3f5]/50"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M47.8 4.5C40.7 8.8 36.1 16.3 36.1 25.5C36.1 34.7 42.2 41.2 50.2 41.2C56.8 41.2 61.6 36.6 61.6 30.5C61.6 24.7 57.1 20.4 51.2 20.4C49.2 20.4 47.4 21 46 21.9C46.9 16.3 50.7 11.6 55.9 8.8L47.8 4.5Z"
        fill={`url(#${gradRight})`}
        className="stroke-[#c98468]/45 dark:stroke-[#e8b09f]/48"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M62 6.5L62.8 9.2L65.5 10L62.8 10.8L62 13.5L61.2 10.8L58.5 10L61.2 9.2L62 6.5Z"
        className="fill-[#c99442]/65 dark:fill-[#e2b86d]/70"
      />
    </svg>
  );
};
