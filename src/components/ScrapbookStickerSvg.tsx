import React from 'react';
import { ScrapbookStickerKind } from '../types/quote';

interface ScrapbookStickerSvgProps {
  kind: ScrapbookStickerKind;
  color?: string;
  className?: string;
}

export const ScrapbookStickerSvg: React.FC<ScrapbookStickerSvgProps> = ({
  kind,
  color = '#e8a838',
  className = 'h-10 w-10',
}) => {
  switch (kind) {
    case 'star':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 6L39.6 22.1L57.3 24.4L44.3 36.7L47.6 54.3L32 45.7L16.4 54.3L19.7 36.7L6.7 24.4L24.4 22.1L32 6Z"
            fill={color}
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 54C32 54 10 39.2 10 23.5C10 15.8 16 10 23.2 10C27.5 10 30.8 12.1 32 15C33.2 12.1 36.5 10 40.8 10C48 10 54 15.8 54 23.5C54 39.2 32 54 32 54Z"
            fill={color}
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="17"
              rx="8.5"
              ry="11"
              fill={color}
              transform={`rotate(${deg} 32 32)`}
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="1.2"
            />
          ))}
          <circle cx="32" cy="32" r="8" fill="#fef3c7" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M19 46H47C52.5 46 56 42.1 56 37.2C56 32.7 52.7 29.1 48.2 28.5C47.1 20.9 40.6 15 32.6 15C25.3 15 19.2 20 17.5 26.8C12.7 27.6 9 31.7 9 36.7C9 41.9 13.4 46 19 46Z"
            fill={color}
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'sparkle':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 6L37.8 26.2L58 32L37.8 37.8L32 58L26.2 37.8L6 32L26.2 26.2L32 6Z"
            fill={color}
          />
          <circle cx="50" cy="14" r="3" fill={color} fillOpacity="0.65" />
          <circle cx="14" cy="50" r="2.5" fill={color} fillOpacity="0.65" />
        </svg>
      );
    case 'tape':
      return (
        <svg viewBox="0 0 84 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M6 6L78 6L74 18L78 30L6 30L10 18L6 6Z"
            fill={color}
            fillOpacity="0.78"
          />
          <path
            d="M18 12H66"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M39.5 11C28.2 12.6 19.5 22.3 19.5 34C19.5 46.8 29.9 57.2 42.7 57.2C47.7 57.2 52.3 55.6 56 52.9C46.5 52.2 39 44.3 39 34.6C39 25.4 45.7 17.8 54.5 16.5C50.2 12.6 45 10.2 39.5 11Z"
            fill={color}
            stroke="rgba(255,255,255,0.6)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ribbon':
      return (
        <svg viewBox="0 0 76 36" fill="none" className={className} aria-hidden="true">
          <rect
            x="6"
            y="6"
            width="64"
            height="24"
            rx="8"
            fill={color}
          />
          <text
            x="38"
            y="21"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="10"
            fontWeight="700"
            letterSpacing="1.2"
          >
            NOTE
          </text>
        </svg>
      );
  }
};
