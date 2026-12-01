import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Copy, Eye, EyeOff, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { pickQuoteForTheme } from '../data/experiencesData';
import { Quote, QuoteCategory } from '../types/quote';

type EmotionalNeed =
  | 'Confidence'
  | 'Peace'
  | 'Hope'
  | 'Motivation'
  | 'Courage'
  | 'Healing'
  | 'Focus';

const NEED_CONFIG: Record<
  EmotionalNeed,
  { category: QuoteCategory; prompt: string }
> = {
  Confidence: {
    category: 'Confidence',
    prompt: 'Where can you step forward today trusting what you already know?',
  },
  Peace: {
    category: 'Life',
    prompt: 'What tension can you set down gently for the next hour?',
  },
  Hope: {
    category: 'Happiness',
    prompt: 'What quiet possibility is worth believing in right now?',
  },
  Motivation: {
    category: 'Motivation',
    prompt: 'What tiny 5-minute action could shift your momentum today?',
  },
  Courage: {
    category: 'Confidence',
    prompt: 'What honest truth or step deserves your bravery today?',
  },
  Healing: {
    category: 'Wisdom',
    prompt: 'How can you extend the same patience to yourself as you offer a friend?',
  },
  Focus: {
    category: 'Success',
    prompt: 'Which single priority matters most once distractions fade?',
  },
};

interface BlindRevealViewProps {
  allQuotes: Quote[];
  favoriteIds: Set<string>;
  blindRevealsCount: number;
  onRecordBlindReveal: () => void;
  onToggleFavorite: (quote: Quote) => void;
  onCopy: (quote: Quote) => void;
}

export const BlindRevealView: React.FC<BlindRevealViewProps> = ({
  allQuotes,
  favoriteIds,
  blindRevealsCount,
  onRecordBlindReveal,
  onToggleFavorite,
  onCopy,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedNeed, setSelectedNeed] = useState<EmotionalNeed>('Peace');
  const [isRevealed, setIsRevealed] = useState(false);
  const [drawnQuote, setDrawnQuote] = useState<Quote>(() =>
    pickQuoteForTheme(allQuotes, NEED_CONFIG.Peace.category)
  );

  const handleSelectNeed = (need: EmotionalNeed) => {
    setSelectedNeed(need);
    setIsRevealed(false);
    setDrawnQuote(
      pickQuoteForTheme(
        allQuotes,
        NEED_CONFIG[need].category,
        new Set([drawnQuote.id])
      )
    );
  };

  const handleLiftVeil = () => {
    if (isRevealed) return;
    setIsRevealed(true);
    onRecordBlindReveal();
  };

  const handleDrawAnother = () => {
    setIsRevealed(false);
    setDrawnQuote(
      pickQuoteForTheme(
        allQuotes,
        NEED_CONFIG[selectedNeed].category,
        new Set([drawnQuote.id])
      )
    );
  };

  const needMeta = useMemo(() => NEED_CONFIG[selectedNeed], [selectedNeed]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Blind Quote Reveal
        </h1>
        <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Pick what your heart needs today. Your quote waits quietly behind the
          veil until you choose to reveal it.
        </p>
      </div>

      {/* Emotional Need Chips */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(Object.keys(NEED_CONFIG) as EmotionalNeed[]).map((need) => (
          <button
            key={need}
            type="button"
            onClick={() => handleSelectNeed(need)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selectedNeed === need
                ? 'border-[#6d5bd0] bg-[#6d5bd0] text-white'
                : 'border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#262430]'
            }`}
          >
            {need}
          </button>
        ))}
      </div>

      {/* Mystical Veiled Quote Card */}
      <div className="relative overflow-hidden rounded-3xl border border-[#dfd4f6] dark:border-[#39305c] bg-gradient-to-br from-[#fffdf9] via-[#f4effc] to-[#fbece4] dark:from-[#1b1926] dark:via-[#221d38] dark:to-[#291f2a] p-7 sm:p-11 shadow-md">
        <div className="flex items-center justify-between gap-2 mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#efeafd] dark:bg-[#2a2444] px-2.5 py-1 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Seeking {selectedNeed}</span>
          </span>
          <span className="text-xs tabular-nums text-[#6c6876] dark:text-[#9c98a8]">
            Revealed: {blindRevealsCount}
          </span>
        </div>

        <div className="relative min-h-[210px] flex flex-col items-center justify-center text-center">
          {/* Underlying Quote Content */}
          <motion.div
            animate={{
              filter: isRevealed ? 'blur(0px)' : 'blur(12px)',
              opacity: isRevealed ? 1 : 0.3,
              scale: isRevealed ? 1 : 0.98,
            }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.55 }}
            aria-hidden={!isRevealed}
            className="space-y-4 select-none"
          >
            <blockquote className="font-serif text-2xl sm:text-3xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
              “{drawnQuote.text}”
            </blockquote>
            <p className="text-sm font-medium text-[#5a5861] dark:text-[#b5b2bf]">
              — {drawnQuote.author}
            </p>
          </motion.div>

          {/* Interactive Veil Overlay */}
          {!isRevealed && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 rounded-2xl bg-[#faf6f0]/45 dark:bg-[#14131c]/50 backdrop-blur-sm p-4">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#6d5bd0] text-white shadow-lg">
                <EyeOff className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="max-w-xs text-sm font-medium text-[#1f2024] dark:text-[#f6f4f0]">
                Take one slow breath, then lift the veil for your {selectedNeed.toLowerCase()} message.
              </p>
              <button
                type="button"
                onClick={handleLiftVeil}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors cursor-pointer"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Reveal Quote</span>
              </button>
            </div>
          )}
        </div>

        {isRevealed && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-7 pt-6 border-t border-[#e5dceb] dark:border-[#322d46] space-y-5"
          >
            <div className="rounded-2xl bg-[#fffdf9]/85 dark:bg-[#181720]/85 p-4 text-center space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5b49be] dark:text-[#b9acff]">
                Quiet Reflection
              </p>
              <p className="text-sm text-[#2c2b30] dark:text-[#e6e3ec]">
                {needMeta.prompt}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onToggleFavorite(drawnQuote)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-medium cursor-pointer ${
                  favoriteIds.has(drawnQuote.id)
                    ? 'border-[#e98b6b] bg-[#fdeee7] text-[#b44b2d] dark:bg-[#38231d] dark:text-[#f4a98e]'
                    : 'border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#22202b] text-[#4a4752] dark:text-[#c7c3d1]'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    favoriteIds.has(drawnQuote.id) ? 'fill-current' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {favoriteIds.has(drawnQuote.id) ? 'Saved' : 'Save to Favorites'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onCopy(drawnQuote)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#22202b] px-4 py-2 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#2b2937] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Quote</span>
              </button>

              <button
                type="button"
                onClick={handleDrawAnother}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-4 py-2 text-xs font-medium text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Draw Another Veiled Quote</span>
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
