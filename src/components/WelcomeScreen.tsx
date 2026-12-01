import React, { useEffect, useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { ThemeMode } from '../types/quote';
import { QuoteAuraLogo } from './QuoteAuraLogo';
import { triggerHaptic } from '../utils/nativeAndroid';

interface WelcomeScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onExplore: () => void;
}

const FALLING_PETALS = [
  { top: '31%', right: '14%', rotate: '-28deg', scale: 0.95, delay: 0.2 },
  { top: '44%', right: '12%', rotate: '22deg', scale: 0.85, delay: 1.4 },
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onExplore,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const [stage, setStage] = useState<'logo-intro' | 'parchment-page'>(
    'logo-intro'
  );

  // Step 1 ("logo first") -> Step 2 (vintage parchment welcome page)
  useEffect(() => {
    if (stage !== 'logo-intro') return;
    const timeout = window.setTimeout(
      () => {
        setStage('parchment-page');
      },
      prefersReducedMotion ? 600 : 1750
    );
    return () => window.clearTimeout(timeout);
  }, [stage, prefersReducedMotion]);

  const parchmentFillId = `vp-fill-${uid}`;
  const parchmentEdgeId = `vp-edge-${uid}`;
  const parchmentGrainId = `vp-grain-${uid}`;
  const parchmentCurlId = `vp-curl-${uid}`;
  const lanternGlowId = `vl-glow-${uid}`;
  const lanternBodyId = `vl-body-${uid}`;
  const quillDarkId = `vq-dark-${uid}`;
  const quillLightId = `vq-light-${uid}`;
  const inkGlassId = `vi-glass-${uid}`;

  return (
    <motion.div
      key="welcome-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: -10, scale: 0.99 }
      }
      transition={{
        duration: prefersReducedMotion ? 0.15 : 0.45,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="relative min-h-screen w-full overflow-x-hidden overflow-y-auto flex flex-col justify-between bg-[#f6eada] text-[#2c1444] pt-[var(--app-safe-top,env(safe-area-inset-top))] pb-[var(--app-safe-bottom,env(safe-area-inset-bottom))]"
    >
      {/* Warm antique ivory, parchment & soft dappled lilac-cream backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden select-none"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(65% 65% at 50% 42%, #fff8eb 0%, #f8ebd8 44%, #eedbe3 82%, #e6cfe0 100%)',
          }}
        />

        {/* Subtle warm lantern light aura in upper-left */}
        <div
          className="absolute left-[4%] top-[8%] h-80 w-80 rounded-full blur-3xl opacity-75"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 212, 134, 0.55) 0%, rgba(246, 186, 108, 0.22) 48%, transparent 74%)',
          }}
        />

        {/* Soft botanical leaf shadow silhouettes on upper-right cream wall */}
        <svg
          viewBox="0 0 420 340"
          fill="none"
          className="hidden sm:block absolute right-0 top-0 h-80 w-96 opacity-[0.12]"
        >
          <path d="M410 10C330 48 270 112 210 184" stroke="#6E5285" strokeWidth="4" />
          <ellipse cx="290" cy="82" rx="34" ry="14" transform="rotate(-35 290 82)" fill="#7A5E94" />
          <ellipse cx="348" cy="128" rx="30" ry="13" transform="rotate(24 348 128)" fill="#7A5E94" />
          <ellipse cx="242" cy="140" rx="28" ry="12" transform="rotate(-20 242 140)" fill="#7A5E94" />
          <ellipse cx="378" cy="186" rx="26" ry="11" transform="rotate(15 378 186)" fill="#7A5E94" />
        </svg>

        {/* Grounded warm vintage wooden desk ledge at the bottom (Stage 2) */}
        {stage === 'parchment-page' && (
          <div
            className="absolute inset-x-0 bottom-0 h-14 sm:h-16 md:h-[72px]"
            style={{
              background:
                'linear-gradient(180deg, #deb48c 0%, #c9966a 26%, #b27d50 72%, #97643b 100%)',
              borderTop: '1px solid rgba(154, 104, 64, 0.45)',
              boxShadow: 'inset 0 6px 14px rgba(105, 62, 32, 0.18)',
            }}
          >
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(180deg, transparent 0px, transparent 8px, rgba(112, 62, 28, 0.16) 9px, transparent 10px)',
              }}
            />
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {stage === 'logo-intro' ? (
          <motion.div
            key="logo-first-stage"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92 }
            }
            animate={{ opacity: 1, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 1.04, y: -8 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.5,
              ease: [0.16, 1, 0.3, 1],
            }}
            onClick={() => setStage('parchment-page')}
            className="relative z-20 flex flex-1 flex-col items-center justify-center px-6 py-12 text-center cursor-pointer select-none"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setStage('parchment-page');
              }}
              className="absolute left-4 top-[max(1.25rem,calc(var(--app-safe-top,env(safe-area-inset-top,0px))+0.5rem))] rounded-full px-3 py-1.5 text-xs font-medium text-[#5d4375] hover:bg-white/45 hover:text-[#2c1444] transition-colors cursor-pointer"
            >
              Skip intro →
            </button>

            <div className="relative flex flex-col items-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-16 rounded-full blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255,248,230,0.95) 0%, rgba(226,184,116,0.34) 48%, transparent 76%)',
                }}
              />
              <div className="relative z-10 scale-110 sm:scale-125">
                <QuoteAuraLogo
                  size="xl"
                  layout="vertical"
                  tone="parchment"
                  animated
                />
              </div>

              <div
                aria-hidden="true"
                className="relative z-10 mt-5 flex items-center justify-center gap-3 w-48"
              >
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#c99848]" />
                <svg viewBox="0 0 18 18" className="h-3.5 w-3.5 text-[#c9903e]">
                  <path
                    d="M9 0.5L11.1 6.9L17.5 9L11.1 11.1L9 17.5L6.9 11.1L0.5 9L6.9 6.9L9 0.5Z"
                    fill="currentColor"
                  />
                </svg>
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c99848]" />
              </div>

              <p className="relative z-10 mt-3 font-serif italic text-sm text-[#4b315e]">
                A little inspiration, every day.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="vintage-parchment-stage"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReducedMotion ? 0.15 : 0.55 }}
            className="relative flex flex-1 flex-col justify-between"
          >
            {/* Discreet replay logo control */}
            <button
              type="button"
              onClick={() => setStage('logo-intro')}
              className="fixed left-4 top-[max(0.875rem,calc(var(--app-safe-top,env(safe-area-inset-top,0px))+0.35rem))] z-40 inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#fff8eb]/80 px-3 py-1.5 text-[11px] font-medium text-[#553b6e] border border-[#d9c1a3]/60 hover:bg-[#fff8eb] hover:text-[#2c1444] backdrop-blur-xs transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Replay logo</span>
            </button>

      {/* TOP-LEFT BOTANICAL BRANCH & GLOWING HANGING LANTERN */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 w-[175px] sm:w-[300px] md:w-[385px]"
      >
        <svg viewBox="0 0 390 360" fill="none" className="w-full h-auto overflow-visible">
          <defs>
            <radialGradient id={lanternGlowId} cx="50%" cy="54%" r="50%">
              <stop offset="0%" stopColor="#FFFCE8" />
              <stop offset="28%" stopColor="#FFE19C" stopOpacity="0.95" />
              <stop offset="65%" stopColor="#F4AE52" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F4AE52" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={lanternBodyId} x1="88" y1="78" x2="152" y2="220" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6D4B42" />
              <stop offset="50%" stopColor="#4A2E2B" />
              <stop offset="100%" stopColor="#351E22" />
            </linearGradient>
          </defs>

          {/* Crooked vintage olive-brown branch */}
          <path
            d="M-10 92C44 64 102 38 168 18C224 4 286 12 344 38"
            stroke="#6A4D3B"
            strokeWidth="5.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M68 58C44 108 32 146 38 192"
            stroke="#735742"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M210 14C244 28 274 52 296 80"
            stroke="#6F5B42"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />

          {/* Olive sage leaves along branch */}
          <g>
            <path d="M28 74C14 58 2 62 0 78C14 84 24 80 28 74Z" fill="#6F7E4C" />
            <path d="M84 44C74 26 56 26 48 40C62 49 74 49 84 44Z" fill="#7D8D57" />
            <path d="M186 18C204 8 222 14 226 28C210 33 194 29 186 18Z" fill="#6D7D4B" />
            <path d="M242 36C260 28 278 36 282 50C264 53 250 47 242 36Z" fill="#7C8D58" />
            <path d="M276 58C294 52 310 62 312 76C296 77 284 70 276 58Z" fill="#657444" />
            <path d="M312 32C330 24 346 34 348 48C332 50 320 43 312 32Z" fill="#7C8D58" />
            <path d="M28 118C14 114 4 124 8 138C20 137 28 129 28 118Z" fill="#72824E" />
          </g>

          {/* Hanging lavender flower cluster left of lantern */}
          <g>
            {[
              [42, 162, 6.5, '#A77CE0'],
              [52, 170, 6, '#BC98EC'],
              [36, 176, 6, '#8D61CC'],
              [46, 186, 6.5, '#A57AE0'],
              [38, 196, 5.5, '#C5A7F2'],
              [50, 198, 5, '#865BC5'],
            ].map(([cx, cy, r, fill], idx) => (
              <circle
                key={idx}
                cx={cx as number}
                cy={cy as number}
                r={r as number}
                fill={fill as string}
              />
            ))}
          </g>

          {/* Subtle lantern suspension hook & gentle swaying lantern */}
          <motion.g
            animate={
              prefersReducedMotion
                ? undefined
                : { rotate: [-0.9, 0.9, -0.9] }
            }
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '120px 34px' }}
          >
            {/* Hanging hook & ring */}
            <path d="M120 32V52" stroke="#452B28" strokeWidth="2.8" />
            <circle cx="120" cy="57" r="6" stroke="#4A2F2C" strokeWidth="2.8" fill="none" />

            {/* Soft outer candle glow */}
            <circle cx="120" cy="148" r="68" fill={`url(#${lanternGlowId})`} />

            {/* Lantern top dome & finial */}
            <path
              d="M94 84C98 68 109 62 120 62C131 62 142 68 146 84Z"
              fill={`url(#${lanternBodyId})`}
            />
            <rect x="88" y="84" width="64" height="8" rx="3" fill="#5D3D37" />

            {/* Glowing glass lantern body */}
            <path
              d="M92 92H148L142 192H98L92 92Z"
              fill="#FFF3CA"
              fillOpacity="0.9"
              stroke="#4D312E"
              strokeWidth="2.6"
            />
            {/* Moorish arched frame ribs */}
            <path
              d="M104 192V124C104 108 112 98 120 98C128 98 136 108 136 124V192"
              stroke="#4D312E"
              strokeWidth="2.2"
              fill="none"
            />
            <path d="M120 92V192" stroke="#4D312E" strokeWidth="1.5" strokeOpacity="0.55" />

            {/* Warm bright flame */}
            <motion.ellipse
              cx="120"
              cy="148"
              rx="13"
              ry="20"
              fill="#FFFDF0"
              animate={
                prefersReducedMotion
                  ? undefined
                  : { scaleY: [1, 1.08, 0.96, 1], opacity: [0.92, 1, 0.88, 0.92] }
              }
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '120px 154px' }}
            />
            <ellipse cx="120" cy="146" rx="7" ry="12" fill="#FFFFFF" />

            {/* Lantern bottom pedestal & finial */}
            <path d="M92 192H148L138 206H102L92 192Z" fill="#4A2E2B" />
            <path d="M112 206H128L120 222Z" fill="#3B2224" />
            <circle cx="120" cy="224" r="3" fill="#593A34" />
          </motion.g>
        </svg>
      </div>

      {/* TOP-RIGHT PURPLE FLOWER BRANCH */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 z-20 w-[155px] sm:w-[270px] md:w-[345px]"
      >
        <svg viewBox="0 0 350 310" fill="none" className="w-full h-auto overflow-visible">
          {/* Woody stems */}
          <path
            d="M358 18C296 36 244 76 196 132"
            stroke="#5E563B"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M292 48C296 96 292 146 276 198"
            stroke="#656341"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M254 74C224 70 192 78 164 96"
            stroke="#6E6E46"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Olive sage leaves */}
          <g>
            <path d="M214 52C196 42 178 48 172 62C188 67 204 63 214 52Z" fill="#6C7D4A" />
            <path d="M276 132C258 128 242 140 244 156C260 153 272 144 276 132Z" fill="#5E6E3E" />
            <path d="M292 152C312 144 328 156 328 172C310 174 298 166 292 152Z" fill="#778952" />
            <path d="M242 106C222 104 206 116 208 132C224 129 236 120 242 106Z" fill="#6F804B" />
            <path d="M268 182C252 184 242 198 248 212C261 206 268 195 268 182Z" fill="#637342" />
          </g>

          {/* 5-petal purple blossoms */}
          {[
            { cx: 288, cy: 62, s: 1.15 },
            { cx: 318, cy: 48, s: 1.0 },
            { cx: 294, cy: 96, s: 0.95 },
            { cx: 230, cy: 44, s: 0.85 },
            { cx: 196, cy: 46, s: 0.72 },
          ].map((b, idx) => (
            <g key={idx} transform={`translate(${b.cx} ${b.cy}) scale(${b.s})`}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-13"
                  rx="8.5"
                  ry="12.5"
                  transform={`rotate(${deg})`}
                  fill={deg % 144 === 0 ? '#AE80E8' : '#9666D6'}
                />
              ))}
              <circle cx="0" cy="0" r="4.8" fill="#5A2F96" />
              <circle cx="0" cy="0" r="2.4" fill="#E8BE66" />
            </g>
          ))}

          {/* Small lavender buds trailing down */}
          <circle cx="268" cy="116" r="6" fill="#A97CE4" />
          <circle cx="256" cy="126" r="5.5" fill="#BE98EE" />
          <circle cx="278" cy="122" r="5" fill="#8B5EC9" />
        </svg>
      </div>

      {/* Gently drifting purple petals on right side */}
      <div aria-hidden="true" className="pointer-events-none hidden sm:block">
        {FALLING_PETALS.map((petal, idx) => (
          <motion.svg
            key={idx}
            viewBox="0 0 24 18"
            className="absolute z-20 h-4 w-5 drop-shadow-xs"
            style={{
              top: petal.top,
              right: petal.right,
              transform: `rotate(${petal.rotate}) scale(${petal.scale})`,
            }}
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, 8, 0], x: [0, -4, 0], rotate: [0, 8, 0] }
            }
            transition={{
              duration: 6.5,
              delay: petal.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <path
              d="M2 10C6 2 16 1 22 7C18 15 8 16 2 10Z"
              fill="#B384EB"
            />
          </motion.svg>
        ))}
      </div>

      {/* MAIN CENTER STAGE: Q EMBLEM OVERLAPPING VINTAGE PARCHMENT PANEL */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-3 pt-24 pb-28 sm:px-8 sm:pt-14 sm:pb-24">
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 14, scale: 0.98 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.6,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative mx-auto w-full max-w-[770px]"
        >
          {/* Centered 'Q' Emblem straddling the top edge of the parchment */}
          <div className="relative z-30 -mb-7 sm:-mb-9 flex justify-center">
            <QuoteAuraLogo
              size="xl"
              layout="mark-only"
              showWordmark={false}
              tone="parchment"
              animated
            />
          </div>

          {/* VINTAGE IRREGULAR PARCHMENT PANEL */}
          <div className="relative z-10">
            <svg
              aria-hidden="true"
              viewBox="0 0 780 510"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_24px_38px_rgba(82,48,26,0.28)]"
            >
              <defs>
                <filter id={parchmentGrainId} x="0%" y="0%" width="100%" height="100%">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.032"
                    numOctaves="4"
                    seed="7"
                    result="noise"
                  />
                  <feColorMatrix
                    type="matrix"
                    values="0.2 0 0 0 0.72  0.16 0 0 0 0.56  0.1 0 0 0 0.36  0 0 0 0.14 0"
                  />
                </filter>

                <radialGradient id={parchmentFillId} cx="50%" cy="46%" r="60%">
                  <stop offset="0%" stopColor="#FFF7E4" />
                  <stop offset="52%" stopColor="#F8E4BE" />
                  <stop offset="84%" stopColor="#E6C08A" />
                  <stop offset="100%" stopColor="#CCA068" />
                </radialGradient>

                <linearGradient id={parchmentEdgeId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#9C6536" stopOpacity="0.38" />
                  <stop offset="6%" stopColor="#BF854F" stopOpacity="0.1" />
                  <stop offset="50%" stopColor="#FFF8EA" stopOpacity="0" />
                  <stop offset="94%" stopColor="#BF854F" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#9C6536" stopOpacity="0.38" />
                </linearGradient>

                <linearGradient id={parchmentCurlId} x1="650" y1="420" x2="770" y2="500" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#BA834E" />
                  <stop offset="45%" stopColor="#F2D7A8" />
                  <stop offset="100%" stopColor="#A66D3B" />
                </linearGradient>
              </defs>

              {/* Main irregular deckled parchment silhouette */}
              <path
                d="M52 24
                   L92 31 L110 20 L166 23 L184 28 L236 19 L282 22 L338 20
                   L442 20 L496 22 L548 18 L604 24 L658 19 L714 25 L744 38
                   L738 82 L746 118 L739 162 L748 214 L740 268 L749 326
                   L742 384 L758 438 L744 472 L696 492
                   L632 486 L576 495 L514 488 L452 496 L388 490
                   L324 495 L264 489 L202 496 L142 489 L84 495 L38 486
                   L32 442 L41 388 L30 336 L39 278 L29 224 L37 166
                   L28 112 L36 62 L44 32 Z"
                fill={`url(#${parchmentFillId})`}
                stroke="#B3804F"
                strokeOpacity="0.45"
                strokeWidth="1.25"
              />

              {/* Aged border vignette */}
              <path
                d="M52 24
                   L92 31 L110 20 L166 23 L184 28 L236 19 L282 22 L338 20
                   L442 20 L496 22 L548 18 L604 24 L658 19 L714 25 L744 38
                   L738 82 L746 118 L739 162 L748 214 L740 268 L749 326
                   L742 384 L758 438 L744 472 L696 492
                   L632 486 L576 495 L514 488 L452 496 L388 490
                   L324 495 L264 489 L202 496 L142 489 L84 495 L38 486
                   L32 442 L41 388 L30 336 L39 278 L29 224 L37 166
                   L28 112 L36 62 L44 32 Z"
                fill={`url(#${parchmentEdgeId})`}
              />

              {/* Subtle paper grain overlay */}
              <rect
                x="36"
                y="26"
                width="704"
                height="460"
                rx="14"
                filter={`url(#${parchmentGrainId})`}
                opacity="0.42"
              />

              {/* Curled vintage corner at bottom-right */}
              <path
                d="M668 488C714 486 742 468 756 426C762 456 750 482 718 492C698 496 682 494 668 488Z"
                fill={`url(#${parchmentCurlId})`}
                stroke="#9C6638"
                strokeOpacity="0.4"
                strokeWidth="1"
              />
            </svg>

            {/* Parchment Editorial Content */}
            <div className="relative z-10 flex flex-col items-center px-6 pt-10 pb-10 sm:px-14 sm:pt-12 sm:pb-11 text-center">
              {/* Brand Name "QuoteAura" */}
              <h2 className="font-serif text-[2.45rem] sm:text-[3.35rem] font-semibold leading-none tracking-[-0.02em] text-[#2c1444]">
                QuoteAura
              </h2>

              {/* Delicate Gold Decorative Divider */}
              <div
                aria-hidden="true"
                className="mt-3 sm:mt-3.5 flex items-center justify-center gap-3 w-full max-w-xs"
              >
                <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#b48342]/75 to-[#c99848]" />
                <span className="h-1 w-1 rounded-full bg-[#b48342]" />
                <svg viewBox="0 0 18 18" className="h-4 w-4 text-[#c9903e] shrink-0">
                  <path
                    d="M9 0.5L11.1 6.9L17.5 9L11.1 11.1L9 17.5L6.9 11.1L0.5 9L6.9 6.9L9 0.5Z"
                    fill="currentColor"
                  />
                </svg>
                <span className="h-1 w-1 rounded-full bg-[#b48342]" />
                <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#b48342]/75 to-[#c99848]" />
              </div>

              {/* Italic Literary Heading */}
              <h1 className="mt-4 sm:mt-5 font-serif italic text-[1.75rem] sm:text-[2.6rem] font-medium leading-tight tracking-tight text-[#2c1444] text-balance">
                A thought worth keeping.
              </h1>

              {/* Supporting Description */}
              <p className="mt-2.5 sm:mt-3 mx-auto max-w-md text-sm sm:text-[16px] leading-relaxed text-[#3a2450]">
                Discover words that inspire,
                <br className="hidden sm:inline" /> comfort and remind you of what matters.
              </p>

              {/* Gold-Rimmed Royal Purple CTA Button */}
              <div className="mt-6 sm:mt-7 w-full sm:w-auto">
                <motion.button
                  type="button"
                  onClick={() => {
                    void triggerHaptic('medium');
                    onExplore();
                  }}
                  whileHover={
                    prefersReducedMotion ? undefined : { scale: 1.03, y: -2 }
                  }
                  whileTap={
                    prefersReducedMotion ? undefined : { scale: 0.98 }
                  }
                  className="group relative inline-flex w-full sm:w-auto min-h-[54px] sm:min-h-[56px] items-center justify-center gap-3 overflow-hidden rounded-full border-2 border-[#dcad57] px-7 sm:px-9 py-3 text-[15px] sm:text-[17px] font-medium text-white shadow-[0_0_22px_rgba(226,184,104,0.48),0_14px_30px_-8px_rgba(68,28,124,0.68),inset_0_1px_1.5px_rgba(255,255,255,0.38)] hover:shadow-[0_0_28px_rgba(232,192,114,0.68),0_18px_36px_-6px_rgba(68,28,124,0.82)] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4c2784] focus-visible:ring-offset-2"
                  style={{
                    background:
                      'linear-gradient(180deg, #6d44a8 0%, #4b2582 54%, #371769 100%)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/22 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 18 18"
                    className="relative z-10 h-4 w-4 shrink-0 text-[#f5cf76]"
                  >
                    <path
                      d="M9 0.5L11.1 6.9L17.5 9L11.1 11.1L9 17.5L6.9 11.1L0.5 9L6.9 6.9L9 0.5Z"
                      fill="currentColor"
                    />
                  </svg>
                  <span className="relative z-10 whitespace-nowrap">
                    Discover Your Quote
                  </span>
                  <ArrowRight
                    className="relative z-10 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </motion.button>
              </div>

              {/* Tiny Quill Accent + Footer Tagline */}
              <div className="mt-5 sm:mt-6 flex flex-col items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 36 18"
                  className="h-3.5 w-7 text-[#5d3d5a]"
                >
                  <path
                    d="M3 16C10 9 20 3 33 2C27 8 19 12 10 14L3 16Z"
                    fill="currentColor"
                    fillOpacity="0.82"
                  />
                  <path
                    d="M2 16.5C11 12 21 7.5 34 2.2"
                    stroke="#3B2340"
                    strokeWidth="1"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="flex items-center justify-center gap-3 text-[#4b315e]">
                  <span className="h-px w-8 sm:w-12 bg-[#7b5839]/45" />
                  <span className="font-serif italic text-xs sm:text-[14px]">
                    A little inspiration, every day.
                  </span>
                  <span className="h-px w-8 sm:w-12 bg-[#7b5839]/45" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* BOTTOM-LEFT: STACKED VINTAGE BOOKS, PURPLE INK BOTTLE & PURPLE QUILL */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-20 w-[165px] sm:w-[260px] md:w-[330px]"
      >
        <svg viewBox="0 0 340 310" fill="none" className="w-full h-auto overflow-visible drop-shadow-[0_14px_22px_rgba(36,16,32,0.34)]">
          <defs>
            <linearGradient id={quillDarkId} x1="16" y1="12" x2="150" y2="178" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#662E8E" />
              <stop offset="52%" stopColor="#8548AF" />
              <stop offset="100%" stopColor="#4A1E6B" />
            </linearGradient>
            <linearGradient id={quillLightId} x1="26" y1="18" x2="160" y2="175" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#B678DC" />
              <stop offset="55%" stopColor="#8C4DB8" />
              <stop offset="100%" stopColor="#5C2A82" />
            </linearGradient>
            <linearGradient id={inkGlassId} x1="118" y1="176" x2="196" y2="255" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4C2476" />
              <stop offset="40%" stopColor="#260D42" />
              <stop offset="85%" stopColor="#17062B" />
              <stop offset="100%" stopColor="#3B1A60" />
            </linearGradient>
          </defs>

          {/* Subtle leafy sprig behind books & inkpot */}
          <path d="M52 210C38 176 26 150 18 124" stroke="#6E7B4C" strokeWidth="2.2" fill="none" />
          <path d="M26 154C12 148 4 156 8 168C19 167 25 161 26 154Z" fill="#778754" />
          <path d="M40 170C54 162 64 168 62 180C50 181 42 176 40 170Z" fill="#687848" />
          <path d="M188 228C204 198 220 174 240 150" stroke="#6A774A" strokeWidth="2.1" fill="none" />
          <path d="M212 186C226 178 242 182 244 194C230 198 218 194 212 186Z" fill="#758552" />
          <circle cx="222" cy="212" r="6" fill="#A67AE0" />
          <circle cx="232" cy="218" r="5" fill="#BE98EE" />
          <circle cx="216" cy="222" r="4.5" fill="#8C60C9" />

          {/* Bottom Vintage Book (largest, resting on wood table) */}
          <g>
            {/* Cream gilded pages */}
            <path d="M0 264L172 252L210 264L0 282Z" fill="#DEC49E" />
            <g stroke="#AD8B60" strokeOpacity="0.45" strokeWidth="1">
              <path d="M0 270L198 258" />
              <path d="M0 276L204 263" />
            </g>
            {/* Bottom leather board */}
            <path d="M0 282L212 264V274L0 294Z" fill="#3B1E54" />
            {/* Top leather cover */}
            <path d="M0 250L168 238L212 256L0 274Z" fill="#522D6F" />
            {/* Gold foil tooling */}
            <path d="M8 256L160 245" stroke="#D5A14B" strokeOpacity="0.65" strokeWidth="1.2" />
            {/* Spine & raised gold bands */}
            <path d="M0 252H128V296H0Z" fill="#462461" />
            <path d="M24 252V295M68 252V293M112 252V291" stroke="#D6A34E" strokeOpacity="0.6" strokeWidth="2" />
            <circle cx="46" cy="274" r="5" stroke="#D6A34E" strokeOpacity="0.55" strokeWidth="1.2" fill="none" />
            <circle cx="90" cy="272" r="5" stroke="#D6A34E" strokeOpacity="0.55" strokeWidth="1.2" fill="none" />
          </g>

          {/* Middle Vintage Book */}
          <g>
            <path d="M0 226L144 216L164 226L0 240Z" fill="#E3CCA8" />
            <path d="M0 240L164 226V233L0 248Z" fill="#381C4E" />
            <path d="M0 214L138 205L164 218L0 232Z" fill="#5D377A" />
            <path d="M0 216H110V249H0Z" fill="#4B2867" />
            <path d="M20 216V248M58 216V246M96 216V245" stroke="#D8A754" strokeOpacity="0.55" strokeWidth="1.8" />
          </g>

          {/* Top Vintage Book (resting under inkwell ledge) */}
          <g>
            <path d="M0 190L106 184L118 192L0 202Z" fill="#EAD7B8" />
            <path d="M0 202L118 192V198L0 208Z" fill="#412259" />
            <path d="M0 179L100 173L118 184L0 195Z" fill="#6E468D" />
            <path d="M0 182H86V208H0Z" fill="#583475" />
            <path d="M18 182V207M52 182V205" stroke="#DFB160" strokeOpacity="0.55" strokeWidth="1.6" />
          </g>

          {/* Purple Feather Quill rising from inkwell */}
          <g>
            <path
              d="M150 182C116 134 72 80 14 14C28 62 66 118 128 178Z"
              fill={`url(#${quillDarkId})`}
            />
            <path
              d="M152 182C136 126 98 66 14 14C66 36 114 82 152 146C156 160 156 172 152 182Z"
              fill={`url(#${quillLightId})`}
            />
            {/* Delicate feather notches & barbs */}
            <g stroke="#3F165E" strokeOpacity="0.35" strokeWidth="1.1" strokeLinecap="round">
              <path d="M32 34L54 36" />
              <path d="M46 52L72 54" />
              <path d="M62 72L92 74" />
              <path d="M78 94L110 95" />
              <path d="M96 116L128 116" />
              <path d="M114 138L142 138" />
              <path d="M26 42L48 58" />
              <path d="M44 64L68 82" />
              <path d="M62 88L86 108" />
              <path d="M82 112L106 132" />
            </g>
            {/* Central luminous pale-lavender shaft */}
            <path
              d="M16 17C64 68 112 126 154 188"
              stroke="#EBD6FA"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
          </g>

          {/* Faceted Dark Plum Glass Ink Bottle */}
          <g>
            <ellipse cx="156" cy="252" rx="44" ry="8" fill="#210B30" fillOpacity="0.42" />
            <path
              d="M118 192C118 182 132 178 156 178C180 178 194 182 194 192L198 238C198 248 182 254 156 254C130 254 114 248 114 238Z"
              fill={`url(#${inkGlassId})`}
            />
            {/* Faceted glass specular panels */}
            <path
              d="M124 194C124 189 132 186 140 186L138 244C128 242 122 238 122 233Z"
              fill="#7A52AD"
              fillOpacity="0.38"
            />
            <path d="M132 196L130 238" stroke="#E4D2FA" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M184 194L186 236" stroke="#9B72CF" strokeOpacity="0.35" strokeWidth="1.8" strokeLinecap="round" />

            {/* Flanged glass collar & neck */}
            <rect x="137" y="164" width="38" height="16" rx="4" fill="#210D3B" />
            <ellipse cx="156" cy="164" rx="22" ry="5" fill="#4E2A7C" stroke="#8C64C2" strokeOpacity="0.55" strokeWidth="1" />
            <ellipse cx="156" cy="164" rx="14" ry="3" fill="#120521" />
          </g>
        </svg>
      </div>

      {/* BOTTOM-RIGHT: WILDFLOWER LAVENDER SPRIG & FALLEN PETALS ON WOODEN DESK */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 z-20 w-[130px] sm:w-[225px] md:w-[290px]"
      >
        <svg viewBox="0 0 300 280" fill="none" className="w-full h-auto overflow-visible">
          {/* Stems rising from bottom-right */}
          <path d="M268 278C252 214 234 156 206 96" stroke="#626D44" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M274 278C268 220 266 168 272 114" stroke="#6D7A4C" strokeWidth="2.3" strokeLinecap="round" fill="none" />
          <path d="M256 278C236 232 214 192 184 156" stroke="#5A663E" strokeWidth="2.1" strokeLinecap="round" fill="none" />

          {/* Olive sage leaves */}
          <path d="M226 218C208 212 194 220 198 234C212 234 222 228 226 218Z" fill="#6F804C" />
          <path d="M268 206C284 198 298 206 296 220C282 222 272 215 268 206Z" fill="#5E6E3E" />
          <path d="M214 176C198 172 186 182 190 194C202 193 210 186 214 176Z" fill="#778953" />
          <path d="M256 158C242 152 230 160 234 172C246 171 254 166 256 158Z" fill="#677746" />

          {/* Delicate clusters of small purple blossoms */}
          {[
            [206, 94, 7.5],
            [216, 104, 6.5],
            [196, 108, 6],
            [228, 86, 6],
            [272, 112, 7.5],
            [262, 124, 6.5],
            [282, 124, 6],
            [184, 156, 7],
            [174, 166, 6],
            [194, 168, 5.5],
            [244, 134, 6.5],
          ].map(([cx, cy, r], idx) => (
            <g key={idx}>
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill={idx % 2 === 0 ? '#A97DE4' : '#BE98EE'}
              />
              <circle cx={cx} cy={cy} r={r * 0.34} fill="#5C3294" />
            </g>
          ))}

          {/* Fallen purple petals resting on the wooden desk */}
          <path d="M74 266C80 256 94 256 102 264C94 272 80 272 74 266Z" fill="#AE7FE8" />
          <path d="M148 269C156 260 168 261 174 268C166 274 154 274 148 269Z" fill="#9E6FD9" />
          <path d="M204 268C210 262 222 263 226 269C218 273 210 273 204 268Z" fill="#BC92F0" />
        </svg>
      </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
