import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThemeMode } from '../types/quote';
import { loadTheme } from '../utils/storage';

const SCREEN_WIDTH = 390;
const SCREEN_HEIGHT = 844;
const BEZEL_WIDTH = 13;
const CHASSIS_WIDTH = SCREEN_WIDTH + BEZEL_WIDTH * 2; // 416
const CHASSIS_HEIGHT = SCREEN_HEIGHT + BEZEL_WIDTH * 2; // 870
const FRAME_BOUNDING_WIDTH = CHASSIS_WIDTH + 8; // room for side hardware buttons
const FRAME_BOUNDING_HEIGHT = CHASSIS_HEIGHT;

interface ChromeSyncState {
  theme: ThemeMode;
  isWelcome: boolean;
}

export const PhonePreviewFrame: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const [scale, setScale] = useState<number>(0.85);
  const [chrome, setChrome] = useState<ChromeSyncState>(() => ({
    theme: loadTheme(),
    isWelcome: true,
  }));

  const iframeSrc = useMemo(() => {
    if (typeof window === 'undefined') return '?app=1';
    const params = new URLSearchParams(window.location.search);
    params.set('app', '1');
    const hash = window.location.hash || '';
    return `${window.location.pathname}?${params.toString()}${hash}`;
  }, []);

  // Dynamically scale the smartphone frame so it never overflows the preview area
  useEffect(() => {
    const computeScale = () => {
      const el = stageRef.current;
      const availW = el ? el.clientWidth : window.innerWidth;
      const availH = el ? el.clientHeight : window.innerHeight;
      const padX = availW < 520 ? 16 : 40;
      const padY = availH < 680 ? 16 : 36;
      const usableW = Math.max(240, availW - padX);
      const usableH = Math.max(360, availH - padY);
      const nextScale = Math.min(
        1.04,
        usableW / FRAME_BOUNDING_WIDTH,
        usableH / FRAME_BOUNDING_HEIGHT
      );
      setScale(Math.max(0.32, Number(nextScale.toFixed(4))));
    };

    computeScale();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && stageRef.current) {
      observer = new ResizeObserver(() => computeScale());
      observer.observe(stageRef.current);
    }
    window.addEventListener('resize', computeScale);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', computeScale);
    };
  }, []);

  // Listen to theme & welcome-state updates posted by the embedded app
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as
        | { type?: string; theme?: ThemeMode; isWelcome?: boolean }
        | undefined;
      if (data?.type === 'quoteaura:chrome') {
        setChrome({
          theme: data.theme === 'dark' ? 'dark' : 'light',
          isWelcome: Boolean(data.isWelcome),
        });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Forward parent hash changes (e.g. #secret=...) into the embedded app
  useEffect(() => {
    const onHashChange = () => {
      const targetWindow = iframeRef.current?.contentWindow;
      if (targetWindow && window.location.hash) {
        targetWindow.location.hash = window.location.hash;
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const isDarkScreen = !chrome.isWelcome && chrome.theme === 'dark';
  const statusInkColor = chrome.isWelcome
    ? '#2c1444'
    : isDarkScreen
      ? '#f6f4f0'
      : '#241934';
  const gestureBarClass = chrome.isWelcome
    ? 'bg-[#2c1444]/45'
    : isDarkScreen
      ? 'bg-white/75'
      : 'bg-[#241934]/55';

  return (
    <div
      ref={stageRef}
      className="relative flex h-dvh w-screen items-center justify-center overflow-hidden select-none transition-colors duration-300"
      style={{
        background: isDarkScreen
          ? 'radial-gradient(85% 75% at 50% 38%, #211d30 0%, #14121d 60%, #0d0b13 100%)'
          : 'radial-gradient(85% 75% at 50% 38%, #f8f2fc 0%, #efe6f6 52%, #e6dce9 100%)',
      }}
    >
      {/* Subtle studio ambient glow behind the device */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-500"
        style={{
          width: `${Math.round(FRAME_BOUNDING_WIDTH * scale * 1.18)}px`,
          height: `${Math.round(FRAME_BOUNDING_HEIGHT * scale * 0.78)}px`,
          background: isDarkScreen
            ? 'radial-gradient(circle, rgba(132,102,218,0.18) 0%, rgba(201,148,66,0.06) 55%, transparent 78%)'
            : 'radial-gradient(circle, rgba(142,114,220,0.22) 0%, rgba(226,184,116,0.14) 55%, transparent 78%)',
        }}
      />

      {/* Scaled layout box so the preview container never overflows */}
      <div
        className="relative flex shrink-0 items-center justify-center"
        style={{
          width: `${FRAME_BOUNDING_WIDTH * scale}px`,
          height: `${FRAME_BOUNDING_HEIGHT * scale}px`,
        }}
      >
        {/* Realistic Android Smartphone Chassis */}
        <div
          className="relative shrink-0"
          style={{
            width: `${FRAME_BOUNDING_WIDTH}px`,
            height: `${FRAME_BOUNDING_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
          }}
        >
          {/* Right-edge hardware buttons (Volume rocker & Power button) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-[168px] h-[74px] w-[4px] rounded-r-[3px] bg-gradient-to-b from-[#3b3945] via-[#26242d] to-[#1a1920] shadow-xs"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-[266px] h-[46px] w-[4px] rounded-r-[3px] bg-gradient-to-b from-[#3b3945] via-[#26242d] to-[#1a1920] shadow-xs"
          />

          {/* Outer dark metallic frame & bezel */}
          <div
            className="relative mx-auto flex items-center justify-center rounded-[54px] p-[13px] shadow-[0_34px_80px_-18px_rgba(18,14,28,0.52),0_12px_28px_-10px_rgba(18,14,28,0.34),inset_0_0_0_1.5px_rgba(255,255,255,0.14),inset_0_0_0_4px_#141319]"
            style={{
              width: `${CHASSIS_WIDTH}px`,
              height: `${CHASSIS_HEIGHT}px`,
              background:
                'linear-gradient(155deg, #2b2933 0%, #15141b 38%, #0e0d12 72%, #23212b 100%)',
            }}
          >
            {/* Micro speaker earpiece grille in top bezel */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[5px] left-1/2 -translate-x-1/2 h-[3px] w-[54px] rounded-full bg-[#26242e] shadow-[inset_0_1px_1px_rgba(0,0,0,0.75)]"
            />

            {/* Inner Clipped Smartphone Screen */}
            <div
              className="relative h-full w-full overflow-hidden rounded-[41px] ring-1 ring-black/75 shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.06)]"
              style={{
                backgroundColor: chrome.isWelcome
                  ? '#f6eada'
                  : isDarkScreen
                    ? '#13111a'
                    : '#fbf7f1',
              }}
            >
              {/* Android Top Status Bar + Center Punch-Hole Camera */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-30 flex h-[34px] items-center justify-between px-6 pt-1 transition-colors duration-200"
                style={{ color: statusInkColor }}
              >
                {/* Left: Time */}
                <span className="text-[12.5px] font-semibold tracking-[-0.01em] tabular-nums leading-none">
                  9:41
                </span>

                {/* Center: Front Camera Punch-Hole */}
                <div className="absolute left-1/2 top-[9px] -translate-x-1/2 flex items-center justify-center">
                  <div className="relative flex h-[14px] w-[14px] items-center justify-center rounded-full bg-[#09090c] ring-1 ring-black/40 shadow-[inset_0_1px_2px_rgba(255,255,255,0.12)]">
                    <span
                      className="h-[6px] w-[6px] rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 35%, #3a4570 0%, #161b2e 55%, #07080d 100%)',
                      }}
                    />
                    <span className="absolute right-[3.5px] top-[3.5px] h-[1.5px] w-[1.5px] rounded-full bg-white/55" />
                  </div>
                </div>

                {/* Right: Cellular Signal, Wi-Fi & Battery */}
                <div className="flex items-center gap-1.5">
                  {/* Cellular Network Bars */}
                  <svg
                    width="15"
                    height="11"
                    viewBox="0 0 15 11"
                    fill="currentColor"
                    className="block"
                  >
                    <rect x="0.5" y="7.5" width="2.4" height="3" rx="0.7" />
                    <rect x="4.2" y="5.5" width="2.4" height="5" rx="0.7" />
                    <rect x="7.9" y="3.2" width="2.4" height="7.3" rx="0.7" />
                    <rect x="11.6" y="1" width="2.4" height="9.5" rx="0.7" />
                  </svg>

                  {/* Wi-Fi Icon */}
                  <svg
                    width="14"
                    height="11"
                    viewBox="0 0 16 12"
                    fill="none"
                    className="block"
                  >
                    <path
                      d="M1.4 4.2C5.1 0.9 10.9 0.9 14.6 4.2"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M3.9 6.8C6.2 4.7 9.8 4.7 12.1 6.8"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <circle cx="8" cy="10" r="1.45" fill="currentColor" />
                  </svg>

                  {/* Battery Icon */}
                  <svg
                    width="22"
                    height="11"
                    viewBox="0 0 24 12"
                    fill="none"
                    className="block"
                  >
                    <rect
                      x="0.75"
                      y="1"
                      width="19.5"
                      height="10"
                      rx="2.6"
                      stroke="currentColor"
                      strokeOpacity="0.45"
                      strokeWidth="1.25"
                    />
                    <rect
                      x="2.3"
                      y="2.5"
                      width="15.2"
                      height="7"
                      rx="1.4"
                      fill="currentColor"
                    />
                    <path
                      d="M21.5 4.2V7.8C22.25 7.55 22.75 6.85 22.75 6C22.75 5.15 22.25 4.45 21.5 4.2Z"
                      fill="currentColor"
                      fillOpacity="0.55"
                    />
                  </svg>
                </div>
              </div>

              {/* Actual Working Mobile App Viewport */}
              <iframe
                ref={iframeRef}
                src={iframeSrc}
                title="QuoteAura Mobile App"
                className="block h-full w-full border-0 bg-transparent"
                allow="clipboard-write; clipboard-read"
              />

              {/* Bottom Android Gesture Navigation Bar */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex h-[18px] items-end justify-center pb-[6px]"
              >
                <div
                  className={`h-[4px] w-[126px] rounded-full transition-colors duration-200 ${gestureBarClass}`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
