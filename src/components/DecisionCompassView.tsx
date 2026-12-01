import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Footprints,
  Heart,
  HelpCircle,
  NotebookPen,
  RefreshCw,
  Share2,
  X,
} from 'lucide-react';
import {
  CompassGuidance,
  CompassTopicId,
  Quote,
} from '../types/quote';
import {
  COMPASS_EXAMPLE_PROMPTS,
  COMPASS_TOPICS,
  generateCompassGuidance,
} from '../utils/compass';

interface DecisionCompassViewProps {
  allQuotes: Quote[];
  favoriteIds: Set<string>;
  justCopiedId: string | null;
  onToggleFavorite: (quote: Quote) => void;
  onCopy: (quote: Quote) => void;
  onShare: (quote: Quote) => void;
  onJournal: (quote: Quote) => void;
  onSelectQuoteInHome?: (quote: Quote) => void;
}

const CompassRoseIllustration: React.FC<{
  bearingDegrees: number;
}> = ({ bearingDegrees }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative flex h-24 w-24 sm:h-28 sm:w-28 shrink-0 items-center justify-center"
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="h-full w-full"
      >
        <defs>
          <radialGradient id="compass-dial-bg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#efeafd" stopOpacity="0.9" />
            <stop offset="68%" stopColor="#fdf0ea" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#faf6f0" stopOpacity="0.15" />
          </radialGradient>
        </defs>

        {/* Outer ring */}
        <circle
          cx="60"
          cy="60"
          r="54"
          fill="url(#compass-dial-bg)"
          className="stroke-[#dcd3e8] dark:stroke-[#38344a]"
          strokeWidth="1.5"
        />
        <circle
          cx="60"
          cy="60"
          r="45"
          className="stroke-[#e5ddd2] dark:stroke-[#2f2c3d]"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Subtle tick marks */}
        <line x1="60" y1="8" x2="60" y2="15" className="stroke-[#8d7fe0]" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="60" y1="105" x2="60" y2="112" className="stroke-[#b9b4c4] dark:stroke-[#5a566b]" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="8" y1="60" x2="15" y2="60" className="stroke-[#b9b4c4] dark:stroke-[#5a566b]" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="105" y1="60" x2="112" y2="60" className="stroke-[#b9b4c4] dark:stroke-[#5a566b]" strokeWidth="1.2" strokeLinecap="round" />

        {/* Diagonal ticks */}
        <line x1="22" y1="22" x2="27" y2="27" className="stroke-[#d2cadc] dark:stroke-[#3f3b52]" strokeWidth="1" strokeLinecap="round" />
        <line x1="98" y1="22" x2="93" y2="27" className="stroke-[#d2cadc] dark:stroke-[#3f3b52]" strokeWidth="1" strokeLinecap="round" />
        <line x1="22" y1="98" x2="27" y2="93" className="stroke-[#d2cadc] dark:stroke-[#3f3b52]" strokeWidth="1" strokeLinecap="round" />
        <line x1="98" y1="98" x2="93" y2="93" className="stroke-[#d2cadc] dark:stroke-[#3f3b52]" strokeWidth="1" strokeLinecap="round" />

        {/* Cardinal Labels */}
        <text x="60" y="25" textAnchor="middle" className="fill-[#5b49be] dark:fill-[#b9acff] text-[9px] font-semibold">
          N
        </text>
        <text x="97" y="63" textAnchor="middle" className="fill-[#7c7886] dark:fill-[#8f8b9e] text-[8px] font-medium">
          E
        </text>
        <text x="60" y="100" textAnchor="middle" className="fill-[#7c7886] dark:fill-[#8f8b9e] text-[8px] font-medium">
          S
        </text>
        <text x="23" y="63" textAnchor="middle" className="fill-[#7c7886] dark:fill-[#8f8b9e] text-[8px] font-medium">
          W
        </text>
      </svg>

      {/* Animated Rotating Needle */}
      <motion.svg
        viewBox="0 0 120 120"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        animate={
          prefersReducedMotion
            ? { rotate: bearingDegrees }
            : { rotate: bearingDegrees }
        }
        transition={{
          type: 'spring',
          stiffness: 95,
          damping: 14,
          mass: 0.9,
        }}
      >
        {/* North pointer */}
        <polygon
          points="60,26 65,60 60,56 55,60"
          className="fill-[#6d5bd0] dark:fill-[#a798f5]"
        />
        {/* South counterweight */}
        <polygon
          points="60,94 65,60 60,64 55,60"
          className="fill-[#e4a68e] dark:fill-[#d68b72]"
          fillOpacity="0.85"
        />
        {/* Pivot */}
        <circle
          cx="60"
          cy="60"
          r="5"
          className="fill-[#fffdf9] stroke-[#6d5bd0] dark:fill-[#1c1b23] dark:stroke-[#a798f5]"
          strokeWidth="2"
        />
      </motion.svg>
    </div>
  );
};

export const DecisionCompassView: React.FC<DecisionCompassViewProps> = ({
  allQuotes,
  favoriteIds,
  justCopiedId,
  onToggleFavorite,
  onCopy,
  onShare,
  onJournal,
  onSelectQuoteInHome,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [inputText, setInputText] = useState('');
  const [selectedTopicId, setSelectedTopicId] =
    useState<CompassTopicId | null>(null);
  const [rotationStep, setRotationStep] = useState(0);
  const [emptyNotice, setEmptyNotice] = useState(false);
  const [guidance, setGuidance] = useState<CompassGuidance | null>(null);
  const [actionTried, setActionTried] = useState(false);

  const activeBearingDegrees = useMemo(() => {
    if (guidance) return guidance.bearingDegrees;
    if (selectedTopicId) {
      const found = COMPASS_TOPICS.find((t) => t.id === selectedTopicId);
      if (found) return found.bearingDegrees;
    }
    return 25;
  }, [guidance, selectedTopicId]);

  const runGuidance = (options: {
    query: string;
    topicId?: CompassTopicId | null;
    nextRotation?: number;
    excludeIds?: string[];
  }) => {
    const nextGuidance = generateCompassGuidance({
      query: options.query,
      explicitTopic: options.topicId ?? null,
      allQuotes,
      rotationStep: options.nextRotation ?? 0,
      excludeQuoteIds: options.excludeIds ?? [],
    });
    setGuidance(nextGuidance);
    setSelectedTopicId(nextGuidance.topicId);
    setEmptyNotice(false);
    setActionTried(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();

    if (!trimmed && !selectedTopicId) {
      setEmptyNotice(true);
      inputRef.current?.focus();
      return;
    }

    const nextQuery =
      trimmed ||
      COMPASS_TOPICS.find((t) => t.id === selectedTopicId)?.label ||
      'Personal Growth';

    setRotationStep(0);
    runGuidance({
      query: nextQuery,
      topicId: trimmed ? null : selectedTopicId,
      nextRotation: 0,
    });
  };

  const handleSelectChip = (topicId: CompassTopicId) => {
    const topic = COMPASS_TOPICS.find((t) => t.id === topicId);
    if (!topic) return;

    const currentTrimmed = inputText.trim();
    const queryToUse = currentTrimmed.length > 0 ? currentTrimmed : topic.label;
    setSelectedTopicId(topicId);
    setRotationStep(0);
    runGuidance({
      query: queryToUse,
      topicId,
      nextRotation: 0,
    });
  };

  const handleExampleClick = (example: string) => {
    setInputText(example);
    setRotationStep(0);
    runGuidance({
      query: example,
      topicId: null,
      nextRotation: 0,
    });
  };

  const handleTryAnotherDirection = () => {
    if (!guidance) return;
    const nextStep = rotationStep + 1;
    setRotationStep(nextStep);
    const excludeIds = guidance.recommendations.map((r) => r.quote.id);
    runGuidance({
      query: inputText.trim() || guidance.matchedQuery,
      topicId: selectedTopicId,
      nextRotation: nextStep,
      excludeIds,
    });
  };

  const handleGeneralCalmDirection = () => {
    setInputText('I want calm clarity for today.');
    setRotationStep(0);
    runGuidance({
      query: 'I want calm clarity for today.',
      topicId: 'stress',
      nextRotation: 0,
    });
  };

  const handleClearInput = () => {
    setInputText('');
    setEmptyNotice(false);
    inputRef.current?.focus();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Compass Hero & Input Panel */}
      <section
        aria-labelledby="compass-heading"
        className="relative overflow-hidden rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-6 sm:p-9 shadow-[0_24px_60px_-28px_rgba(31,32,36,0.12)] dark:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.68)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-br from-[#efeafd]/70 via-[#fdf0ea]/45 to-transparent dark:from-[#292440]/45 dark:via-[#2f2321]/25 dark:to-transparent"
        />

        <div className="relative z-10 space-y-7">
          {/* Heading + Animated Compass Rose */}
          <div className="flex flex-col-reverse gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-medium text-[#5b49be] dark:text-[#b9acff]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Decision Compass</span>
                {guidance && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#6b6873] dark:text-[#a6a3b0]">
                      {guidance.bearingLabel}
                    </span>
                  </>
                )}
              </div>

              <h1
                id="compass-heading"
                className="font-serif text-2xl sm:text-3xl md:text-[2.15rem] font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance"
              >
                Feeling stuck? Let's find your direction.
              </h1>

              <p className="text-sm sm:text-base leading-relaxed text-[#5a5861] dark:text-[#b5b2bf]">
                Share what is on your mind in your own words, or select an area
                below. We will gather three grounding quotes, a reflection prompt,
                and one small step you can try today.
              </p>
            </div>

            <div className="self-start sm:self-center">
              <CompassRoseIllustration bearingDegrees={activeBearingDegrees} />
            </div>
          </div>

          {/* Situation Input Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="compass-situation-input"
                className="block text-sm font-medium text-[#2c2b30] dark:text-[#ece9e2]"
              >
                What are you navigating right now?
              </label>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <input
                    ref={inputRef}
                    id="compass-situation-input"
                    type="text"
                    value={inputText}
                    onChange={(e) => {
                      setInputText(e.target.value);
                      if (emptyNotice) setEmptyNotice(false);
                    }}
                    placeholder="e.g., I'm nervous about my exams, or I'm struggling with consistency..."
                    className="w-full min-h-[48px] rounded-xl border border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 px-4 pr-10 py-3 text-sm sm:text-base text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] dark:placeholder:text-[#757282] focus:outline-none focus:border-[#6d5bd0] dark:focus:border-[#a798f5] focus:ring-2 focus:ring-[#6d5bd0]/20 dark:focus:ring-[#a798f5]/25 transition-colors"
                  />
                  {inputText.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearInput}
                      aria-label="Clear situation text"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#7c7886] hover:text-[#1f2024] hover:bg-[#ece4d8] dark:text-[#9c99a6] dark:hover:text-[#f6f4f0] dark:hover:bg-[#2a2835] transition-colors cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:shadow-md hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffdf9] dark:focus-visible:ring-[#a798f5] dark:focus-visible:ring-offset-[#1c1b23]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Find Direction</span>
                </button>
              </div>
            </div>

            {/* Graceful empty-input message */}
            <AnimatePresence>
              {emptyNotice && (
                <motion.div
                  role="status"
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-[#e7dcd0] dark:border-[#343140] bg-[#faf4ec] dark:bg-[#23212c] px-4 py-3 text-sm text-[#4f4d57] dark:text-[#d0cdd8]"
                >
                  <span>
                    Take your time—type a few words about what you're facing, or
                    pick a suggested theme below.
                  </span>
                  <button
                    type="button"
                    onClick={handleGeneralCalmDirection}
                    className="self-start sm:self-auto text-xs font-semibold text-[#5b49be] dark:text-[#b9acff] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Give me a calm starting point
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Suggested Situation Chips */}
            <div className="space-y-2.5 pt-1">
              <div className="text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                Or choose a life area to explore
              </div>
              <div
                role="group"
                aria-label="Suggested situation areas"
                className="flex flex-wrap items-center gap-2"
              >
                {COMPASS_TOPICS.map((topic) => {
                  const isActive = selectedTopicId === topic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => handleSelectChip(topic.id)}
                      aria-pressed={isActive}
                      className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] dark:focus-visible:ring-[#a798f5] active:scale-[0.97] ${
                        isActive
                          ? 'border-[#6d5bd0] bg-[#6d5bd0] text-white shadow-xs dark:border-[#7c6be6] dark:bg-[#7c6be6]'
                          : 'border-[#e6dfd4] bg-[#faf6f0]/90 text-[#45434c] hover:bg-[#f2ebe0] hover:text-[#1f2024] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#ccc9d6] dark:hover:bg-[#2d2b38]'
                      }`}
                    >
                      {topic.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Example Prompts */}
            <div className="space-y-2 pt-1">
              <div className="text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                Try an example prompt
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {COMPASS_EXAMPLE_PROMPTS.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => handleExampleClick(example)}
                    className="min-h-[36px] rounded-lg border border-dashed border-[#dcd3c7] dark:border-[#343240] bg-transparent hover:bg-[#f5efe6] dark:hover:bg-[#24222d] px-3 py-1.5 text-xs text-[#5a5861] dark:text-[#b5b2bf] hover:text-[#1f2024] dark:hover:text-[#f6f4f0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                  >
                    “{example}”
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Guidance Output Area */}
      <AnimatePresence mode="wait">
        {guidance ? (
          <motion.div
            key={`${guidance.topicId}-${rotationStep}-${guidance.matchedQuery}`}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            {/* Direction Summary & Try Another Direction Action */}
            <div className="flex flex-col gap-4 rounded-2xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/88 dark:bg-[#1c1b23]/88 p-5 sm:p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                  <span className="font-semibold text-[#5b49be] dark:text-[#b9acff]">
                    {guidance.topicLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{guidance.bearingLabel}</span>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-[#2c2b30] dark:text-[#ece9e2]">
                  {guidance.encouragement}
                </p>
              </div>

              <button
                type="button"
                onClick={handleTryAnotherDirection}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#dcd2ea] dark:border-[#3d3854] bg-[#f4f0fc] hover:bg-[#eae3fa] dark:bg-[#252236] dark:hover:bg-[#2f2b45] px-4 py-2.5 text-sm font-medium text-[#5342b8] dark:text-[#c7bcff] hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Try Another Direction</span>
              </button>
            </div>

            {/* Three Recommended Quote Cards */}
            <section aria-label="Recommended quotes for your direction">
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {guidance.recommendations.map(({ quote, fitReason }, index) => {
                  const isFav = favoriteIds.has(quote.id);
                  const isCopied = justCopiedId === quote.id;

                  return (
                    <motion.article
                      key={quote.id}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 10 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.24,
                        delay: prefersReducedMotion ? 0 : index * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="flex flex-col justify-between rounded-2xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-6 shadow-[0_14px_38px_-24px_rgba(31,32,36,0.14)] dark:shadow-[0_14px_38px_-24px_rgba(0,0,0,0.65)] transition-shadow hover:shadow-[0_18px_44px_-22px_rgba(31,32,36,0.18)]"
                    >
                      <div className="space-y-4">
                        {/* Unboxed Editorial Header */}
                        <div className="flex items-center justify-between gap-2 text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                          <span className="font-semibold text-[#5b49be] dark:text-[#b9acff]">
                            0{index + 1}. {quote.category}
                          </span>
                          {quote.isCustom && (
                            <span className="font-medium text-[#b45338] dark:text-[#f4a98e]">
                              Your Quote
                            </span>
                          )}
                        </div>

                        {/* Quote Text & Author */}
                        <div className="space-y-3">
                          <blockquote className="font-serif text-lg sm:text-xl leading-relaxed font-medium text-[#1f2024] dark:text-[#f6f4f0]">
                            “{quote.text}”
                          </blockquote>
                          <p className="text-sm font-medium text-[#5a5861] dark:text-[#b8b5c2]">
                            — {quote.author}
                          </p>
                        </div>

                        {/* Hairline Divider */}
                        <div className="h-px bg-[#ece5db] dark:bg-[#2c2a36]" />

                        {/* Why this quote fits */}
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                            Why this quote fits
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed text-[#4f4d57] dark:text-[#c7c4d1]">
                            {fitReason}
                          </p>
                        </div>
                      </div>

                      {/* Card Actions */}
                      <div className="mt-5 pt-4 border-t border-[#ece5db] dark:border-[#2c2a36] flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(quote)}
                          aria-pressed={isFav}
                          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.97] ${
                            isFav
                              ? 'border-[#efc0ae] bg-[#fdf0ea] text-[#a5482e] hover:bg-[#fae4da] dark:border-[#6f4438] dark:bg-[#32221e] dark:text-[#f6b8a2]'
                              : 'border-[#e6dfd4] bg-[#faf6f0] text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#2e2c39]'
                          }`}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`}
                            aria-hidden="true"
                          />
                          <span>{isFav ? 'Saved' : 'Favorite'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onCopy(quote)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] bg-[#faf6f0] px-3 py-2 text-xs font-medium text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#2e2c39] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.97]"
                        >
                          {isCopied ? (
                            <>
                              <Check
                                className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                                aria-hidden="true"
                              />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onShare(quote)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] bg-[#faf6f0] px-3 py-2 text-xs font-medium text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#2e2c39] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.97]"
                        >
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Share</span>
                        </button>

                        {onSelectQuoteInHome && (
                          <button
                            type="button"
                            onClick={() => onSelectQuoteInHome(quote)}
                            className="ml-auto text-xs font-medium text-[#6b6873] hover:text-[#5b49be] dark:text-[#a6a3b0] dark:hover:text-[#b9acff] transition-colors cursor-pointer"
                          >
                            Open
                          </button>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </section>

            {/* Reflection Question & Small Practical Action */}
            <section
              aria-label="Reflection prompt and small practical action"
              className="grid grid-cols-1 gap-5 md:grid-cols-2"
            >
              {/* Reflection Question Card */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-gradient-to-br from-[#fffdf9] via-[#faf6f0] to-[#f4effc]/70 dark:from-[#1c1b23] dark:via-[#1a1922] dark:to-[#242038]/80 p-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                    <HelpCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Gentle Reflection Question</span>
                  </div>
                  <p className="font-serif text-lg sm:text-xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                    {guidance.reflectionQuestion}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#e8e1d7] dark:border-[#2d2b36] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                    Want to write your thoughts down?
                  </span>
                  <button
                    type="button"
                    onClick={() => onJournal(guidance.recommendations[0].quote)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#dcd2ea] dark:border-[#3d3854] bg-[#fffdf9] dark:bg-[#252236] px-3.5 py-2 text-xs font-medium text-[#5342b8] dark:text-[#c7bcff] hover:bg-[#f4f0fc] dark:hover:bg-[#2f2b45] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                  >
                    <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reflect in Journal</span>
                  </button>
                </div>
              </div>

              {/* Small Practical Action Card */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-gradient-to-br from-[#fffdf9] via-[#faf6f0] to-[#fdf0ea]/70 dark:from-[#1c1b23] dark:via-[#1a1922] dark:to-[#2b201e]/75 p-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#a5482e] dark:text-[#f4a98e]">
                    <Footprints className="h-4 w-4" aria-hidden="true" />
                    <span>Small Practical Action for Today</span>
                  </div>
                  <p className="text-sm sm:text-base leading-relaxed text-[#2c2b30] dark:text-[#ece9e2]">
                    {guidance.practicalAction}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#e8e1d7] dark:border-[#2d2b36] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                    One small step is enough for today.
                  </span>
                  <button
                    type="button"
                    onClick={() => setActionTried((prev) => !prev)}
                    aria-pressed={actionTried}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.97] ${
                      actionTried
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'border-[#e6dfd4] bg-[#fffdf9] text-[#3a3840] hover:bg-[#f4eee5] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] dark:hover:bg-[#2e2c39]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{actionTried ? 'Step Completed' : 'I Will Try This'}</span>
                  </button>
                </div>
              </div>
            </section>
          </motion.div>
        ) : (
          /* Calm Initial Guidance Placeholder (before first query) */
          <motion.div
            key="compass-idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-3xl border border-dashed border-[#dfd6c9] dark:border-[#32303e] bg-[#fffdf9]/60 dark:bg-[#1c1b23]/55 p-8 sm:p-10 text-center space-y-3"
          >
            <p className="font-serif text-xl font-medium text-[#1f2024] dark:text-[#f6f4f0]">
              Your compass is ready whenever you are.
            </p>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#6b6873] dark:text-[#a6a3b0]">
              Describe whatever is weighing on you above—or tap a situation chip
              such as Study, Career, Confidence, or Stress—to receive three
              curated quotes, why each one fits, a reflection question, and one
              small step forward.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
