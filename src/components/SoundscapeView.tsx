import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CloudRain,
  Headphones,
  Heart,
  Moon,
  Music,
  Pause,
  Play,
  SkipForward,
  Sparkles,
  Trees,
  Volume2,
  Waves,
} from 'lucide-react';
import { Quote } from '../types/quote';
import {
  AmbientSoundscapeEngine,
  SOUNDSCAPE_PRESETS,
  SoundscapePresetId,
} from '../utils/soundscapeAudio';

interface SoundscapeViewProps {
  allQuotes: Quote[];
  favoriteIds: Set<string>;
  onToggleFavorite: (quote: Quote) => void;
}

const PRESET_ICONS: Record<
  SoundscapePresetId,
  React.ComponentType<{ className?: string }>
> = {
  rain: CloudRain,
  forest: Trees,
  ocean: Waves,
  night: Moon,
  piano: Music,
  meditation: Sparkles,
};

export const SoundscapeView: React.FC<SoundscapeViewProps> = ({
  allQuotes,
  favoriteIds,
  onToggleFavorite,
}) => {
  const engineRef = useRef<AmbientSoundscapeEngine | null>(null);
  const [selectedPreset, setSelectedPreset] =
    useState<SoundscapePresetId>('rain');
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.45);
  const [audioError, setAudioError] = useState<string | null>(null);

  const calmingQuotes = useMemo(() => {
    const preferred = allQuotes.filter(
      (q) =>
        q.category === 'Life' ||
        q.category === 'Wisdom' ||
        q.category === 'Happiness'
    );
    return preferred.length > 0 ? preferred : allQuotes;
  }, [allQuotes]);

  const [quoteIndex, setQuoteIndex] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);

  useEffect(() => {
    engineRef.current = new AmbientSoundscapeEngine();
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!autoRotate || !isPlaying || calmingQuotes.length <= 1) return;
    const timer = window.setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % calmingQuotes.length);
    }, 11000);
    return () => window.clearInterval(timer);
  }, [autoRotate, isPlaying, calmingQuotes.length]);

  const activeQuote =
    calmingQuotes[quoteIndex % Math.max(1, calmingQuotes.length)] ?? allQuotes[0];

  const handleTogglePlay = async () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (isPlaying) {
      engine.stop();
      setIsPlaying(false);
      return;
    }
    const res = await engine.start(selectedPreset, volume);
    if (!res.ok) {
      setAudioError(res.error ?? 'Audio unavailable in this browser.');
      setIsPlaying(false);
    } else {
      setAudioError(null);
      setIsPlaying(true);
    }
  };

  const handleSelectPreset = async (id: SoundscapePresetId) => {
    setSelectedPreset(id);
    if (isPlaying && engineRef.current) {
      const res = await engineRef.current.start(id, volume);
      if (!res.ok) {
        setAudioError(res.error ?? 'Unable to switch audio stream.');
        setIsPlaying(false);
      } else {
        setAudioError(null);
      }
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    engineRef.current?.setVolume(nextVol);
  };

  const currentPresetMeta =
    SOUNDSCAPE_PRESETS.find((p) => p.id === selectedPreset) ??
    SOUNDSCAPE_PRESETS[0];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Inspiration Soundscape
        </h1>
        <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Unwind with live browser-synthesized ambient soundscapes paired with
          calm, slow-rotating reflections.
        </p>
      </div>

      {/* Main Audio Sanctuary Card */}
      <div className="rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-gradient-to-br from-[#fffdf9] via-[#f6f2fb] to-[#eef5f7] dark:from-[#1b1a24] dark:via-[#1e1b2d] dark:to-[#18222a] p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl text-white"
              style={{ backgroundColor: currentPresetMeta.accentHex }}
            >
              <Headphones className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                {currentPresetMeta.name}
              </p>
              <p className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
                {currentPresetMeta.subtitle} ·{' '}
                {isPlaying ? 'Playing live audio' : 'Paused'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Volume Control */}
            <label className="flex items-center gap-2 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9]/90 dark:bg-[#22202b]/90 px-3 py-2 text-xs text-[#4a4752] dark:text-[#c7c3d1]">
              <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sr-only">Soundscape volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-24 accent-[#6d5bd0] cursor-pointer"
              />
              <span className="w-8 text-right tabular-nums">
                {Math.round(volume * 100)}%
              </span>
            </label>

            <button
              type="button"
              onClick={() => void handleTogglePlay()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-5 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Play Soundscape</span>
                </>
              )}
            </button>
          </div>
        </div>

        {audioError && (
          <div
            role="status"
            className="rounded-xl border border-[#e9b3a3] bg-[#fdf1ed] dark:border-[#6e3b2e] dark:bg-[#331e18] px-4 py-2.5 text-xs text-[#9c3e26] dark:text-[#f4a98e]"
          >
            {audioError}
          </div>
        )}

        {/* Companion Quote Display */}
        {activeQuote && (
          <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2d2b38] bg-[#fffdf9]/90 dark:bg-[#16151e]/85 p-6 sm:p-8 text-center space-y-4">
            <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
              “{activeQuote.text}”
            </blockquote>
            <p className="text-sm font-medium text-[#5a5861] dark:text-[#b5b2bf]">
              — {activeQuote.author}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() =>
                  setQuoteIndex((prev) => (prev + 1) % calmingQuotes.length)
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] px-3 py-1.5 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#262430] cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Next Reflection</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  autoRotate
                    ? 'border-[#6d5bd0]/40 bg-[#efeafd] text-[#4e3db2] dark:bg-[#2a2444] dark:text-[#cfc5ff]'
                    : 'border-[#e5ddd2] dark:border-[#2d2b36] text-[#6c6876] dark:text-[#9c98a8]'
                }`}
              >
                Auto-rotate: {autoRotate ? 'On' : 'Off'}
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(activeQuote)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  favoriteIds.has(activeQuote.id)
                    ? 'border-[#e98b6b] bg-[#fdeee7] text-[#b44b2d] dark:bg-[#38231d] dark:text-[#f4a98e]'
                    : 'border-[#e5ddd2] dark:border-[#2d2b36] text-[#4a4752] dark:text-[#c7c3d1]'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    favoriteIds.has(activeQuote.id) ? 'fill-current' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>{favoriteIds.has(activeQuote.id) ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Sound Preset Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SOUNDSCAPE_PRESETS.map((preset) => {
          const Icon = PRESET_ICONS[preset.id];
          const active = selectedPreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => void handleSelectPreset(preset.id)}
              className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                active
                  ? 'border-[#6d5bd0] bg-[#efeafd]/70 dark:border-[#a798f5] dark:bg-[#2a2444]/80'
                  : 'border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 hover:bg-[#faf6f0] dark:hover:bg-[#24222d]'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: preset.accentHex }}
                >
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-serif text-base font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                    {preset.name}
                  </p>
                  <p className="text-[11px] text-[#6c6876] dark:text-[#9c98a8]">
                    {preset.subtitle}
                  </p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#5a5861] dark:text-[#b5b2bf]">
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
