import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Copy,
  Gift,
  Heart,
  Mail,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Quote } from '../types/quote';

type FortuneVessel = 'box' | 'orb' | 'envelope';

interface FortuneReading {
  quote: Quote;
  meaning: string;
  reflectionQuestion: string;
  smallAction: string;
}

const FORTUNE_GUIDANCE_BY_CAT: Record<
  Quote['category'],
  { meanings: string[]; questions: string[]; actions: string[] }
> = {
  Motivation: {
    meanings: [
      'A gentle nudge to act before waiting for perfect confidence.',
      'Momentum favors one honest step taken today over ten plans postponed.',
    ],
    questions: [
      'What single task would feel lighter once you give it 10 focused minutes?',
      'Where are you hesitating only because the full staircase is not visible yet?',
    ],
    actions: [
      'Start a 5-minute timer right now and complete just the opening piece.',
      'Write down today’s #1 priority where you can see it clearly.',
    ],
  },
  Success: {
    meanings: [
      'Sustainable success is woven out of quiet daily habits rather than noise.',
      'Steady craft beats rushed shortcuts—trust your patient rhythm.',
    ],
    questions: [
      'Which daily habit deserves your steadier protection this week?',
      'What standard of excellence feels honest and sustainable right now?',
    ],
    actions: [
      'Finish one lingering detail on an existing project instead of starting something new.',
      'Review one goal milestone and check off a small sub-step.',
    ],
  },
  Life: {
    meanings: [
      'A reminder to slow down and inhabit the hour in front of you.',
      'Meaning hides inside ordinary moments when we stop racing past them.',
    ],
    questions: [
      'What simple joy in your current season have you barely paused to notice?',
      'What would feel noticeably gentler if you released rushing for an hour?',
    ],
    actions: [
      'Step away from screens for 10 minutes and take an unhurried breath.',
      'Send a brief warm message to someone you appreciate.',
    ],
  },
  Happiness: {
    meanings: [
      'Joy multiplies when shared generously and noticed in small details.',
      'Gratitude shifts focus from what is missing to what is already blooming.',
    ],
    questions: [
      'What three ordinary comforts made today easier than you realized?',
      'How can you pass along a small spark of warmth before tonight?',
    ],
    actions: [
      'Write down one bright moment from today so you remember it next week.',
      'Offer a genuine compliment to a friend, family member, or teammate.',
    ],
  },
  Confidence: {
    meanings: [
      'You already carry more capability than self-doubt gives you credit for.',
      'Self-trust grows each time you speak and act truthfully despite nerves.',
    ],
    questions: [
      'What past difficulty did you navigate that proves your resilience?',
      'What would you try today if you trusted yourself 15% more?',
    ],
    actions: [
      'Speak one honest idea aloud or publish one small piece of work.',
      'Stand tall, take three slow breaths, and list two strengths you bring today.',
    ],
  },
  Wisdom: {
    meanings: [
      'Clear perspective sees beyond today’s noise toward what endures.',
      'True wisdom listens carefully before reacting impulsively.',
    ],
    questions: [
      'What assumption are you holding right now that might soften with patience?',
      'What lesson is hidden inside a recent frustration?',
    ],
    actions: [
      'Pause for five seconds before replying in your next demanding conversation.',
      'Spend 10 minutes reading or journaling without multitasking.',
    ],
  },
  Technology: {
    meanings: [
      'Great tools expand human curiosity when steered by thoughtful values.',
      'Create with intention—let curiosity guide what you build next.',
    ],
    questions: [
      'How can your tools help you build something meaningful rather than distract you?',
      'What small experiment or skill sparks your curiosity this week?',
    ],
    actions: [
      'Silence non-essential alerts for 45 minutes while building or learning.',
      'Sketch a rough note or prototype for an idea you have postponed.',
    ],
  },
};

interface QuoteFortuneBoxViewProps {
  allQuotes: Quote[];
  favoriteIds: Set<string>;
  fortunesOpenedCount: number;
  onRecordFortuneOpened: () => void;
  onToggleFavorite: (quote: Quote) => void;
  onCopy: (quote: Quote) => void;
}

export const QuoteFortuneBoxView: React.FC<QuoteFortuneBoxViewProps> = ({
  allQuotes,
  favoriteIds,
  fortunesOpenedCount,
  onRecordFortuneOpened,
  onToggleFavorite,
  onCopy,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [vessel, setVessel] = useState<FortuneVessel>('box');
  const [isOpening, setIsOpening] = useState(false);
  const [reading, setReading] = useState<FortuneReading | null>(null);

  const vesselMeta = useMemo(
    () => [
      {
        id: 'box' as FortuneVessel,
        label: 'Fortune Box',
        icon: Gift,
        subtitle: 'Golden keepsake chest',
      },
      {
        id: 'orb' as FortuneVessel,
        label: 'Crystal Sphere',
        icon: Sparkles,
        subtitle: 'Luminous nebula orb',
      },
      {
        id: 'envelope' as FortuneVessel,
        label: 'Sealed Letter',
        icon: Mail,
        subtitle: 'Wax-sealed message',
      },
    ],
    []
  );

  const drawFortune = () => {
    if (isOpening || allQuotes.length === 0) return;
    setIsOpening(true);

    const delayMs = prefersReducedMotion ? 120 : 620;
    window.setTimeout(() => {
      const candidates =
        reading && allQuotes.length > 1
          ? allQuotes.filter((q) => q.id !== reading.quote.id)
          : allQuotes;
      const quote = candidates[Math.floor(Math.random() * candidates.length)];
      const spec = FORTUNE_GUIDANCE_BY_CAT[quote.category];
      const meaning =
        spec.meanings[Math.floor(Math.random() * spec.meanings.length)];
      const reflectionQuestion =
        spec.questions[Math.floor(Math.random() * spec.questions.length)];
      const smallAction =
        spec.actions[Math.floor(Math.random() * spec.actions.length)];

      setReading({
        quote,
        meaning,
        reflectionQuestion,
        smallAction,
      });
      setIsOpening(false);
      onRecordFortuneOpened();
    }, delayMs);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Quote Fortune Box
        </h1>
        <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Tap to unseal a surprise quote paired with an interpretation, a
          reflection question, and one gentle challenge.
        </p>
      </div>

      {/* Vessel Selector + Counter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {vesselMeta.map((item) => {
            const Icon = item.icon;
            const active = vessel === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setVessel(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#6d5bd0] bg-[#efeafd] text-[#4e3db2] dark:border-[#a798f5] dark:bg-[#2a2444] dark:text-[#cfc5ff]'
                    : 'border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#262430]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-xs font-medium tabular-nums text-[#6c6876] dark:text-[#9c98a8]">
          Fortunes opened: {fortunesOpenedCount}
        </span>
      </div>

      {/* Interactive Vessel Stage */}
      <div className="rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-gradient-to-br from-[#fffdf9] via-[#faf4ec] to-[#f2ebfc] dark:from-[#1d1b26] dark:via-[#1a1824] dark:to-[#241f38] p-6 sm:p-10 text-center space-y-6 shadow-sm">
        <AnimatePresence mode="wait">
          {!reading ? (
            <motion.div
              key="closed-vessel"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="space-y-6 py-4"
            >
              <motion.button
                type="button"
                onClick={drawFortune}
                disabled={isOpening}
                animate={
                  isOpening && !prefersReducedMotion
                    ? {
                        rotate: [-3, 4, -4, 3, 0],
                        scale: [1, 1.08, 0.98, 1.06, 1],
                      }
                    : prefersReducedMotion
                      ? undefined
                      : { y: [0, -6, 0] }
                }
                transition={
                  isOpening
                    ? { duration: 0.55 }
                    : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
                }
                className="mx-auto flex h-36 w-36 items-center justify-center rounded-full border-2 border-[#d9ccf4] dark:border-[#53468a] bg-gradient-to-br from-[#efeafd] via-[#fffdf9] to-[#fbe4da] dark:from-[#2c254b] dark:via-[#211d36] dark:to-[#3b2833] shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                aria-label="Open Quote Fortune"
              >
                {vessel === 'box' && (
                  <Gift
                    className="h-14 w-14 text-[#6d5bd0] dark:text-[#b9acff]"
                    aria-hidden="true"
                  />
                )}
                {vessel === 'orb' && (
                  <Sparkles
                    className="h-14 w-14 text-[#6d5bd0] dark:text-[#b9acff]"
                    aria-hidden="true"
                  />
                )}
                {vessel === 'envelope' && (
                  <Mail
                    className="h-14 w-14 text-[#c25c3e] dark:text-[#f4a98e]"
                    aria-hidden="true"
                  />
                )}
              </motion.button>

              <div className="space-y-2">
                <p className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                  {isOpening
                    ? 'Unsealing your fortune...'
                    : 'Your fortune is waiting inside'}
                </p>
                <p className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
                  Tap the{' '}
                  {vessel === 'box'
                    ? 'fortune box'
                    : vessel === 'orb'
                      ? 'crystal orb'
                      : 'sealed letter'}{' '}
                  or click below to reveal today’s message.
                </p>
              </div>

              <button
                type="button"
                onClick={drawFortune}
                disabled={isOpening}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-5 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{isOpening ? 'Opening...' : 'Reveal Fortune'}</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={reading.quote.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 text-left"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#efeafd] dark:bg-[#2a2444] px-2.5 py-1 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{reading.quote.category} Fortune</span>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(reading.quote)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      favoriteIds.has(reading.quote.id)
                        ? 'border-[#e98b6b] bg-[#fdeee7] text-[#b44b2d] dark:border-[#f4a98e]/50 dark:bg-[#38231d] dark:text-[#f4a98e]'
                        : 'border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#22202b] text-[#4a4752] dark:text-[#c7c3d1]'
                    }`}
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        favoriteIds.has(reading.quote.id) ? 'fill-current' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      {favoriteIds.has(reading.quote.id) ? 'Saved' : 'Save Quote'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onCopy(reading.quote)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#22202b] px-3 py-1.5 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#2b2937] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#ece3d5] dark:border-[#302d3d] bg-[#fffdf9]/95 dark:bg-[#181720]/90 p-6 space-y-3">
                <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                  “{reading.quote.text}”
                </blockquote>
                <p className="text-sm font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                  — {reading.quote.author}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-[#ece3d5] dark:border-[#2c2a36] bg-[#fffdf9]/90 dark:bg-[#1c1b24]/90 p-4 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5b49be] dark:text-[#b9acff]">
                    Fortune Meaning
                  </p>
                  <p className="text-xs leading-relaxed text-[#484650] dark:text-[#c7c3d1]">
                    {reading.meaning}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#ece3d5] dark:border-[#2c2a36] bg-[#fffdf9]/90 dark:bg-[#1c1b24]/90 p-4 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#c25c3e] dark:text-[#f4a98e]">
                    Reflection Prompt
                  </p>
                  <p className="text-xs leading-relaxed text-[#484650] dark:text-[#c7c3d1]">
                    {reading.reflectionQuestion}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#ece3d5] dark:border-[#2c2a36] bg-[#fffdf9]/90 dark:bg-[#1c1b24]/90 p-4 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2b7a52] dark:text-[#7ad1a3]">
                    Tiny Action Today
                  </p>
                  <p className="text-xs leading-relaxed text-[#484650] dark:text-[#c7c3d1]">
                    {reading.smallAction}
                  </p>
                </div>
              </div>

              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={drawFortune}
                  disabled={isOpening}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-5 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{isOpening ? 'Opening...' : 'Open Another Fortune'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
