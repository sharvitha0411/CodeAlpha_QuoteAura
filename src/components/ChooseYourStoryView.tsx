import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Copy,
  Heart,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  STORY_SCENARIOS,
  StoryOutcome,
  StoryScenario,
  pickQuoteForTheme,
} from '../data/experiencesData';
import { Quote } from '../types/quote';

interface ChooseYourStoryViewProps {
  allQuotes: Quote[];
  favoriteIds: Set<string>;
  storiesCompletedCount: number;
  onRecordStoryCompleted: () => void;
  onToggleFavorite: (quote: Quote) => void;
  onCopy: (quote: Quote) => void;
}

export const ChooseYourStoryView: React.FC<ChooseYourStoryViewProps> = ({
  allQuotes,
  favoriteIds,
  storiesCompletedCount,
  onRecordStoryCompleted,
  onToggleFavorite,
  onCopy,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [activeScenario, setActiveScenario] = useState<StoryScenario | null>(
    null
  );
  const [stepTwoPrompt, setStepTwoPrompt] = useState<{
    prompt: string;
    options: { label: string; outcome: StoryOutcome }[];
  } | null>(null);
  const [chosenTrail, setChosenTrail] = useState<string[]>([]);
  const [outcomeData, setOutcomeData] = useState<{
    outcome: StoryOutcome;
    quote: Quote;
  } | null>(null);

  const startScenario = (scenario: StoryScenario) => {
    setActiveScenario(scenario);
    setStepTwoPrompt(null);
    setChosenTrail([]);
    setOutcomeData(null);
  };

  const finishOutcome = (outcome: StoryOutcome, trail: string[]) => {
    const quote = pickQuoteForTheme(allQuotes, outcome.quoteCategory);
    setChosenTrail(trail);
    setOutcomeData({ outcome, quote });
    onRecordStoryCompleted();
  };

  const resetStory = () => {
    setActiveScenario(null);
    setStepTwoPrompt(null);
    setChosenTrail([]);
    setOutcomeData(null);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Choose Your Story
        </h1>
        <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Step through everyday challenges in interactive branches to uncover a
          tailored quote, reflection question, and practical next step.
        </p>
      </div>

      {/* Scenario Selector Grid */}
      {!activeScenario && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#6c6876] dark:text-[#9c98a8]">
            <span>Pick a scenario to begin</span>
            <span className="tabular-nums">
              Stories completed: {storiesCompletedCount}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {STORY_SCENARIOS.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => startScenario(scenario)}
                className="group flex flex-col justify-between rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 text-left transition-all hover:border-[#6d5bd0]/50 hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <div className="space-y-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#efeafd] dark:bg-[#2a2444] text-[#5b49be] dark:text-[#b9acff]">
                    <Compass className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <h2 className="font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0] group-hover:text-[#5b49be] dark:group-hover:text-[#b9acff]">
                    {scenario.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-[#5a5861] dark:text-[#b5b2bf]">
                    {scenario.subtitle}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#efe9df] dark:border-[#282633] flex items-center justify-between text-xs font-medium text-[#5b49be] dark:text-[#b9acff]">
                  <span>Enter story</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active Branching Narrative */}
      {activeScenario && !outcomeData && (
        <motion.div
          key={stepTwoPrompt ? 'step-2' : 'step-1'}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                if (stepTwoPrompt) {
                  setStepTwoPrompt(null);
                  setChosenTrail([]);
                } else {
                  resetStory();
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6c6876] hover:text-[#1f2024] dark:text-[#9c98a8] dark:hover:text-[#f6f4f0] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{stepTwoPrompt ? 'Previous choice' : 'All scenarios'}</span>
            </button>

            <span className="rounded-lg bg-[#efeafd] dark:bg-[#2a2444] px-2.5 py-1 text-xs font-medium text-[#5b49be] dark:text-[#b9acff]">
              {activeScenario.title} · Step {stepTwoPrompt ? '2' : '1'}
            </span>
          </div>

          {chosenTrail.length > 0 && (
            <div className="rounded-xl bg-[#faf6f0] dark:bg-[#22202b] px-4 py-2.5 text-xs text-[#6c6876] dark:text-[#9c98a8]">
              Your path: <span className="font-medium">{chosenTrail.join(' → ')}</span>
            </div>
          )}

          <h2 className="font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            {stepTwoPrompt ? stepTwoPrompt.prompt : activeScenario.firstPrompt}
          </h2>

          <div className="grid grid-cols-1 gap-3">
            {!stepTwoPrompt
              ? activeScenario.options.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      const nextTrail = [...chosenTrail, opt.label];
                      if (opt.nextStep) {
                        setChosenTrail(nextTrail);
                        setStepTwoPrompt(opt.nextStep);
                      } else if (opt.outcome) {
                        finishOutcome(opt.outcome, nextTrail);
                      }
                    }}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-5 py-4 text-left text-sm font-medium text-[#1f2024] dark:text-[#f6f4f0] hover:border-[#6d5bd0] hover:bg-[#efeafd]/50 dark:hover:bg-[#2a2444]/60 transition-colors cursor-pointer"
                  >
                    <span>{opt.label}</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#5b49be] dark:text-[#b9acff]"
                      aria-hidden="true"
                    />
                  </button>
                ))
              : stepTwoPrompt.options.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() =>
                      finishOutcome(opt.outcome, [...chosenTrail, opt.label])
                    }
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-5 py-4 text-left text-sm font-medium text-[#1f2024] dark:text-[#f6f4f0] hover:border-[#6d5bd0] hover:bg-[#efeafd]/50 dark:hover:bg-[#2a2444]/60 transition-colors cursor-pointer"
                  >
                    <span>{opt.label}</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#5b49be] dark:text-[#b9acff]"
                      aria-hidden="true"
                    />
                  </button>
                ))}
          </div>
        </motion.div>
      )}

      {/* Story Resolution Card */}
      {activeScenario && outcomeData && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#e8f5ee] dark:bg-[#1e3328] px-2.5 py-1 text-xs font-semibold text-[#2b7a52] dark:text-[#7ad1a3]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Your Story Resolution</span>
            </span>

            <button
              type="button"
              onClick={resetStory}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] px-3 py-1.5 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#262430] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try Another Story</span>
            </button>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
              {outcomeData.outcome.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#5a5861] dark:text-[#b5b2bf]">
              {outcomeData.outcome.encouragement}
            </p>
            {chosenTrail.length > 0 && (
              <p className="text-xs text-[#8a8691]">
                Path chosen: {chosenTrail.join(' → ')}
              </p>
            )}
          </div>

          {/* Quote Box */}
          <div className="rounded-2xl border border-[#e6dcf5] dark:border-[#39305c] bg-gradient-to-br from-[#faf6ff] to-[#fff9f4] dark:from-[#221e33] dark:to-[#1e1b29] p-6 space-y-4">
            <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
              “{outcomeData.quote.text}”
            </blockquote>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                — {outcomeData.quote.author} ({outcomeData.quote.category})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(outcomeData.quote)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    favoriteIds.has(outcomeData.quote.id)
                      ? 'border-[#e98b6b] bg-[#fdeee7] text-[#b44b2d] dark:bg-[#38231d] dark:text-[#f4a98e]'
                      : 'border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#22202b] text-[#4a4752] dark:text-[#c7c3d1]'
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      favoriteIds.has(outcomeData.quote.id) ? 'fill-current' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {favoriteIds.has(outcomeData.quote.id) ? 'Saved' : 'Save Quote'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onCopy(outcomeData.quote)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#22202b] px-3 py-1.5 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#2b2937] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#ece4d8] dark:border-[#2c2a36] bg-[#faf6f0] dark:bg-[#22202b] p-4 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5b49be] dark:text-[#b9acff]">
                Reflection Question
              </p>
              <p className="text-sm leading-relaxed text-[#2c2b30] dark:text-[#e6e3ec]">
                {outcomeData.outcome.reflectionQuestion}
              </p>
            </div>
            <div className="rounded-2xl border border-[#ece4d8] dark:border-[#2c2a36] bg-[#faf6f0] dark:bg-[#22202b] p-4 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2b7a52] dark:text-[#7ad1a3]">
                Suggested Small Step
              </p>
              <p className="text-sm leading-relaxed text-[#2c2b30] dark:text-[#e6e3ec]">
                {outcomeData.outcome.practicalAction}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
