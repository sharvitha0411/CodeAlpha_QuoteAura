import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Heart,
  HelpCircle,
  Lightbulb,
  Puzzle,
  RotateCcw,
  Share2,
  Sparkles,
  Trophy,
  Undo2,
  XCircle,
} from 'lucide-react';
import {
  PuzzleDifficulty,
  PuzzleMode,
  PuzzleStats,
  Quote,
} from '../types/quote';
import {
  AnyPuzzleItem,
  ArrangeWordTile,
  MAX_HINTS_BY_DIFFICULTY,
  POINTS_BY_DIFFICULTY,
  PUZZLE_MODE_META,
  ROUNDS_PER_GAME,
  generatePuzzleDeck,
  normalizeWordForCompare,
  validateArrangedWords,
  validateFillBlanks,
} from '../utils/puzzle';

interface QuotePuzzleViewProps {
  allQuotes: Quote[];
  stats: PuzzleStats;
  favoriteIds: Set<string>;
  justCopiedId: string | null;
  onRecordGameComplete: (payload: {
    mode: PuzzleMode;
    score: number;
    correctCount: number;
  }) => void;
  onToggleFavorite: (quote: Quote) => void;
  onCopy: (quote: Quote) => void;
  onShare: (quote: Quote) => void;
}

interface RoundFeedback {
  isCorrect: boolean;
  pointsEarned: number;
  headline: string;
  detail: string;
  perBlankCorrect?: boolean[];
  selectedOptionIndex?: number;
}

const DIFFICULTY_META: {
  id: PuzzleDifficulty;
  label: string;
  detail: string;
}[] = [
  { id: 'easy', label: 'Easy', detail: '10 pts · 3 hints' },
  { id: 'medium', label: 'Medium', detail: '15 pts · 2 hints' },
  { id: 'hard', label: 'Hard', detail: '20 pts · 1 hint' },
];

const CelebrationBurst: React.FC<{ active: boolean }> = ({ active }) => {
  const prefersReducedMotion = useReducedMotion();
  if (!active || prefersReducedMotion) return null;

  const particles = [
    { angle: -65, dist: 38, color: '#6d5bd0' },
    { angle: -30, dist: 46, color: '#e4a68e' },
    { angle: 0, dist: 44, color: '#10b981' },
    { angle: 35, dist: 46, color: '#f59e0b' },
    { angle: 70, dist: 38, color: '#8d7fe0' },
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative inline-flex h-6 w-6 items-center justify-center"
    >
      {particles.map((p, idx) => {
        const rad = (p.angle * Math.PI) / 180;
        const x = Math.sin(rad) * p.dist;
        const y = -Math.cos(rad) * p.dist;
        return (
          <motion.span
            key={idx}
            initial={{ opacity: 1, scale: 0.4, x: 0, y: 0 }}
            animate={{ opacity: 0, scale: 1.15, x, y }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="absolute h-2 w-2 rounded-full"
            style={{ backgroundColor: p.color }}
          />
        );
      })}
    </div>
  );
};

export const QuotePuzzleView: React.FC<QuotePuzzleViewProps> = ({
  allQuotes,
  stats,
  favoriteIds,
  justCopiedId,
  onRecordGameComplete,
  onToggleFavorite,
  onCopy,
  onShare,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const [mode, setMode] = useState<PuzzleMode>('fill-blanks');
  const [difficulty, setDifficulty] = useState<PuzzleDifficulty>('easy');
  const [recentQuoteIds, setRecentQuoteIds] = useState<string[]>([]);

  const [deck, setDeck] = useState<AnyPuzzleItem[]>(() =>
    generatePuzzleDeck({
      mode: 'fill-blanks',
      difficulty: 'easy',
      allQuotes,
      recentQuoteIds: [],
    })
  );

  const [roundIndex, setRoundIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(MAX_HINTS_BY_DIFFICULTY.easy);
  const [usedHintThisRound, setUsedHintThisRound] = useState(false);
  const [feedback, setFeedback] = useState<RoundFeedback | null>(null);
  const [isGameFinished, setIsGameFinished] = useState(false);
  const [isNewBestScore, setIsNewBestScore] = useState(false);

  // Mode-specific round states
  const [blankInputs, setBlankInputs] = useState<string[]>([]);
  const [revealedBlankHints, setRevealedBlankHints] = useState<number[]>([]);
  const [eliminatedOptionIndices, setEliminatedOptionIndices] = useState<
    number[]
  >([]);
  const [showClueBanner, setShowClueBanner] = useState(false);
  const [placedTiles, setPlacedTiles] = useState<ArrangeWordTile[]>([]);

  const recordedCompletionRef = useRef(false);

  const currentPuzzle = deck[roundIndex];
  const maxHints = MAX_HINTS_BY_DIFFICULTY[difficulty];

  const resetRoundStates = (nextItem?: AnyPuzzleItem) => {
    setFeedback(null);
    setUsedHintThisRound(false);
    setRevealedBlankHints([]);
    setEliminatedOptionIndices([]);
    setShowClueBanner(false);
    setPlacedTiles([]);
    if (nextItem && nextItem.mode === 'fill-blanks') {
      setBlankInputs(nextItem.answers.map(() => ''));
    } else {
      setBlankInputs([]);
    }
  };

  // Initialize blank inputs cleanly for initial puzzle
  useEffect(() => {
    if (currentPuzzle && currentPuzzle.mode === 'fill-blanks' && blankInputs.length === 0) {
      setBlankInputs(currentPuzzle.answers.map(() => ''));
    }
  }, [currentPuzzle, blankInputs.length]);

  const startNewGame = (
    nextMode: PuzzleMode = mode,
    nextDifficulty: PuzzleDifficulty = difficulty
  ) => {
    const currentDeckIds = deck.map((item) => item.quote.id);
    const updatedRecent = Array.from(
      new Set([...currentDeckIds, ...recentQuoteIds])
    ).slice(0, 20);

    const nextDeck = generatePuzzleDeck({
      mode: nextMode,
      difficulty: nextDifficulty,
      allQuotes,
      recentQuoteIds: updatedRecent,
    });

    setRecentQuoteIds(updatedRecent);
    setMode(nextMode);
    setDifficulty(nextDifficulty);
    setDeck(nextDeck);
    setRoundIndex(0);
    setScore(0);
    setCorrectCount(0);
    setHintsLeft(MAX_HINTS_BY_DIFFICULTY[nextDifficulty]);
    setIsGameFinished(false);
    setIsNewBestScore(false);
    recordedCompletionRef.current = false;
    resetRoundStates(nextDeck[0]);
  };

  const handleModeChange = (nextMode: PuzzleMode) => {
    if (nextMode === mode && !isGameFinished && roundIndex === 0 && !feedback) {
      return;
    }
    startNewGame(nextMode, difficulty);
  };

  const handleDifficultyChange = (nextDifficulty: PuzzleDifficulty) => {
    if (
      nextDifficulty === difficulty &&
      !isGameFinished &&
      roundIndex === 0 &&
      !feedback
    ) {
      return;
    }
    startNewGame(mode, nextDifficulty);
  };

  const awardPoints = (isCorrect: boolean): number => {
    if (!isCorrect) return 0;
    const base = POINTS_BY_DIFFICULTY[difficulty];
    const bonus = usedHintThisRound ? 0 : 5;
    const earned = base + bonus;
    setScore((prev) => prev + earned);
    setCorrectCount((prev) => prev + 1);
    return earned;
  };

  // Mode 1: Fill in the Missing Words validation
  const handleCheckFillBlanks = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPuzzle || currentPuzzle.mode !== 'fill-blanks' || feedback) {
      return;
    }
    const { allCorrect, perBlankCorrect } = validateFillBlanks(
      currentPuzzle,
      blankInputs
    );
    const pointsEarned = awardPoints(allCorrect);

    setFeedback({
      isCorrect: allCorrect,
      pointsEarned,
      perBlankCorrect,
      headline: allCorrect
        ? 'Spot on! You completed the quote.'
        : 'Close! Here is the full quote.',
      detail: allCorrect
        ? `All missing words matched.${!usedHintThisRound ? ' (+5 no-hint bonus)' : ''}`
        : `Missing words: ${currentPuzzle.answers.join(', ')}`,
    });
  };

  // Mode 2 & Mode 4: Multiple-choice selection (Guess the Author & Quote Quiz)
  const handleSelectOption = (optionIndex: number) => {
    if (
      !currentPuzzle ||
      (currentPuzzle.mode !== 'guess-author' && currentPuzzle.mode !== 'quiz') ||
      feedback ||
      eliminatedOptionIndices.includes(optionIndex)
    ) {
      return;
    }

    const isCorrect = optionIndex === currentPuzzle.correctIndex;
    const pointsEarned = awardPoints(isCorrect);

    if (currentPuzzle.mode === 'guess-author') {
      setFeedback({
        isCorrect,
        pointsEarned,
        selectedOptionIndex: optionIndex,
        headline: isCorrect
          ? `Correct! ${currentPuzzle.quote.author} said this.`
          : `Not quite — it was ${currentPuzzle.quote.author}.`,
        detail: isCorrect
          ? `Nice recognition across the ${currentPuzzle.quote.category} collection.`
          : `Now you'll remember this ${currentPuzzle.quote.category.toLowerCase()} reflection by ${currentPuzzle.quote.author}.`,
      });
    } else {
      const correctOptionText =
        currentPuzzle.options[currentPuzzle.correctIndex] ?? '';
      setFeedback({
        isCorrect,
        pointsEarned,
        selectedOptionIndex: optionIndex,
        headline: isCorrect ? 'Correct answer!' : 'Good try!',
        detail: isCorrect
          ? currentPuzzle.explanation
          : `Correct answer: ${correctOptionText}. ${currentPuzzle.explanation}`,
      });
    }
  };

  // Mode 3: Arrange the Words tile helpers
  const availableBankTiles = useMemo(() => {
    if (!currentPuzzle || currentPuzzle.mode !== 'arrange-words') return [];
    const placedIds = new Set(placedTiles.map((t) => t.id));
    return currentPuzzle.scrambledTiles.filter((t) => !placedIds.has(t.id));
  }, [currentPuzzle, placedTiles]);

  const handlePlaceTile = (tile: ArrangeWordTile) => {
    if (feedback) return;
    setPlacedTiles((prev) => [...prev, tile]);
  };

  const handleRemovePlacedTile = (tileId: string) => {
    if (feedback) return;
    setPlacedTiles((prev) => prev.filter((t) => t.id !== tileId));
  };

  const handleUndoTile = () => {
    if (feedback || placedTiles.length === 0) return;
    setPlacedTiles((prev) => prev.slice(0, -1));
  };

  const handleClearTiles = () => {
    if (feedback || placedTiles.length === 0) return;
    setPlacedTiles([]);
  };

  const handleCheckArranged = () => {
    if (!currentPuzzle || currentPuzzle.mode !== 'arrange-words' || feedback) {
      return;
    }
    const isCorrect = validateArrangedWords(currentPuzzle, placedTiles);
    const pointsEarned = awardPoints(isCorrect);

    setFeedback({
      isCorrect,
      pointsEarned,
      headline: isCorrect
        ? 'Brilliant! Every word is in the right place.'
        : 'Almost there! Here is the original quote.',
      detail: isCorrect
        ? `Reconstructed cleanly.${!usedHintThisRound ? ' (+5 no-hint bonus)' : ''}`
        : `Original order: “${currentPuzzle.quote.text}”`,
    });
  };

  // Hint handler across all 4 modes
  const handleUseHint = () => {
    if (!currentPuzzle || feedback || hintsLeft <= 0) return;

    if (currentPuzzle.mode === 'fill-blanks') {
      const nextUnrevealed = currentPuzzle.answers.findIndex(
        (_, idx) => !revealedBlankHints.includes(idx)
      );
      if (nextUnrevealed === -1 && showClueBanner) return;
      if (nextUnrevealed !== -1) {
        setRevealedBlankHints((prev) => [...prev, nextUnrevealed]);
      }
      setShowClueBanner(true);
      setHintsLeft((prev) => prev - 1);
      setUsedHintThisRound(true);
      return;
    }

    if (currentPuzzle.mode === 'guess-author' || currentPuzzle.mode === 'quiz') {
      if (eliminatedOptionIndices.length >= 2) return;
      const wrongIndices = currentPuzzle.options
        .map((_, idx) => idx)
        .filter(
          (idx) =>
            idx !== currentPuzzle.correctIndex &&
            !eliminatedOptionIndices.includes(idx)
        );
      if (wrongIndices.length === 0) return;
      const toRemove = wrongIndices.slice(0, 2);
      setEliminatedOptionIndices((prev) => [...prev, ...toRemove]);
      setShowClueBanner(true);
      setHintsLeft((prev) => prev - 1);
      setUsedHintThisRound(true);
      return;
    }

    if (currentPuzzle.mode === 'arrange-words') {
      // Find first index where placed word doesn't match expected word
      const expected = currentPuzzle.expectedWords;
      let targetPos = 0;
      while (
        targetPos < placedTiles.length &&
        targetPos < expected.length &&
        normalizeWordForCompare(placedTiles[targetPos].word) ===
          normalizeWordForCompare(expected[targetPos])
      ) {
        targetPos++;
      }

      if (targetPos >= expected.length) return;

      const neededWordNorm = normalizeWordForCompare(expected[targetPos]);
      const prefixCorrect = placedTiles.slice(0, targetPos);
      const prefixIds = new Set(prefixCorrect.map((t) => t.id));
      const matchingTile = currentPuzzle.scrambledTiles.find(
        (t) =>
          !prefixIds.has(t.id) &&
          normalizeWordForCompare(t.word) === neededWordNorm
      );

      if (matchingTile) {
        setPlacedTiles([...prefixCorrect, matchingTile]);
      }
      setShowClueBanner(true);
      setHintsLeft((prev) => prev - 1);
      setUsedHintThisRound(true);
    }
  };

  const handleNextRound = () => {
    if (roundIndex + 1 < deck.length) {
      const nextIdx = roundIndex + 1;
      setRoundIndex(nextIdx);
      resetRoundStates(deck[nextIdx]);
    } else {
      const beatBest = score > stats.bestScore;
      setIsNewBestScore(beatBest);
      setIsGameFinished(true);
      if (!recordedCompletionRef.current) {
        recordedCompletionRef.current = true;
        onRecordGameComplete({
          mode,
          score,
          correctCount,
        });
      }
    }
  };

  const activeModeMeta =
    PUZZLE_MODE_META.find((m) => m.id === mode) ?? PUZZLE_MODE_META[0];
  const progressRatio = isGameFinished
    ? 1
    : (roundIndex + (feedback ? 1 : 0.2)) / deck.length;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header & Local Stats Summary */}
      <section
        aria-labelledby="puzzle-heading"
        className="relative overflow-hidden rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-6 sm:p-8 shadow-[0_24px_60px_-28px_rgba(31,32,36,0.12)] dark:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.68)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-br from-[#efeafd]/70 via-[#fdf0ea]/45 to-transparent dark:from-[#292440]/45 dark:via-[#2f2321]/25 dark:to-transparent"
        />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2 max-w-xl">
              <div className="flex items-center gap-2 text-xs font-medium text-[#5b49be] dark:text-[#b9acff]">
                <Puzzle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quote Puzzle</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#6b6873] dark:text-[#a6a3b0]">
                  {allQuotes.length} quotes in deck
                </span>
              </div>

              <h1
                id="puzzle-heading"
                className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0]"
              >
                Play with words, remember what inspires you.
              </h1>

              <p className="text-sm text-[#5a5861] dark:text-[#b5b2bf]">
                Choose a puzzle mode and difficulty to test your recall across
                authors, key phrases, and timeless reflections.
              </p>
            </div>

            {/* Compact Local Stats */}
            <div className="grid grid-cols-3 gap-2.5 sm:min-w-[260px]">
              <div className="rounded-xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#faf6f0]/85 dark:bg-[#141318]/75 px-3 py-2.5 text-center">
                <div className="text-[11px] font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                  Games
                </div>
                <div className="mt-0.5 text-base font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
                  {stats.gamesPlayed}
                </div>
              </div>
              <div className="rounded-xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#faf6f0]/85 dark:bg-[#141318]/75 px-3 py-2.5 text-center">
                <div className="text-[11px] font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                  Best Score
                </div>
                <div className="mt-0.5 text-base font-semibold tabular-nums text-[#5b49be] dark:text-[#b9acff]">
                  {stats.bestScore}
                </div>
              </div>
              <div className="rounded-xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#faf6f0]/85 dark:bg-[#141318]/75 px-3 py-2.5 text-center">
                <div className="text-[11px] font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                  Solved
                </div>
                <div className="mt-0.5 text-base font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
                  {stats.totalCorrect}
                </div>
              </div>
            </div>
          </div>

          {/* Game Mode Selector */}
          <div className="space-y-2.5">
            <div className="text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0]">
              Game Mode
            </div>
            <div
              role="group"
              aria-label="Puzzle game modes"
              className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
            >
              {PUZZLE_MODE_META.map((item) => {
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleModeChange(item.id)}
                    aria-pressed={active}
                    className={`flex flex-col items-start justify-between rounded-xl border p-3 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.98] ${
                      active
                        ? 'border-[#6d5bd0] bg-[#f4f0fc] text-[#43339e] dark:border-[#8d7fe0] dark:bg-[#282342] dark:text-[#ece8ff] shadow-xs'
                        : 'border-[#e6dfd4] bg-[#faf6f0]/80 text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#22202b] dark:text-[#d5d2df] dark:hover:bg-[#2a2835]'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-semibold">
                      {item.shortTitle}
                    </span>
                    <span className="mt-1 text-[11px] text-[#6b6873] dark:text-[#9c99a8] tabular-nums">
                      Best: {stats.bestScoreByMode[item.id] ?? 0} pts
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Selector */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0] mr-1">
                Difficulty:
              </span>
              {DIFFICULTY_META.map((lvl) => {
                const active = difficulty === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => handleDifficultyChange(lvl.id)}
                    aria-pressed={active}
                    className={`min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.97] ${
                      active
                        ? 'border-[#6d5bd0] bg-[#6d5bd0] text-white dark:border-[#7c6be6] dark:bg-[#7c6be6]'
                        : 'border-[#e6dfd4] bg-[#faf6f0] text-[#45434c] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#ccc9d6] dark:hover:bg-[#2d2b38]'
                    }`}
                  >
                    <span>{lvl.label}</span>
                    <span
                      className={`ml-1.5 text-[11px] ${
                        active
                          ? 'text-white/85'
                          : 'text-[#7c7886] dark:text-[#8f8b9e]'
                      }`}
                    >
                      ({lvl.detail})
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => startNewGame(mode, difficulty)}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 self-start sm:self-auto rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#24222d] px-3.5 py-1.5 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f4eee5] dark:hover:bg-[#2e2c39] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay Round</span>
            </button>
          </div>
        </div>
      </section>

      {/* Active Puzzle Arena OR Results Screen */}
      <AnimatePresence mode="wait">
        {isGameFinished ? (
          <motion.section
            key="puzzle-results"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Puzzle game results"
            className="relative overflow-hidden rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-7 sm:p-10 text-center shadow-[0_24px_60px_-28px_rgba(31,32,36,0.14)] dark:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.7)]"
          >
            <div className="mx-auto max-w-lg space-y-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#efeafd] to-[#fdf0ea] dark:from-[#2b2447] dark:to-[#322320] text-[#5b49be] dark:text-[#b9acff]">
                <Trophy className="h-8 w-8" aria-hidden="true" />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                  <span>{activeModeMeta.title}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{difficulty}</span>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                  {correctCount >= 4
                    ? 'Inspiring Finish!'
                    : correctCount >= 2
                      ? 'Great Effort!'
                      : 'Keep Exploring Quotes!'}
                </h2>

                {isNewBestScore && score > 0 && (
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>New Personal Best Score!</span>
                    <CelebrationBurst active={true} />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="rounded-2xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#faf6f0]/90 dark:bg-[#141318]/80 p-4">
                  <div className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                    Round Score
                  </div>
                  <div className="mt-1 text-2xl font-semibold tabular-nums text-[#5b49be] dark:text-[#b9acff]">
                    {score}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#faf6f0]/90 dark:bg-[#141318]/80 p-4">
                  <div className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                    Correct
                  </div>
                  <div className="mt-1 text-2xl font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
                    {correctCount}/{deck.length}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#faf6f0]/90 dark:bg-[#141318]/80 p-4">
                  <div className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                    Accuracy
                  </div>
                  <div className="mt-1 text-2xl font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
                    {Math.round((correctCount / Math.max(1, deck.length)) * 100)}%
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => startNewGame(mode, difficulty)}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:shadow-md hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Play Again</span>
                </button>

                {PUZZLE_MODE_META.filter((m) => m.id !== mode)
                  .slice(0, 2)
                  .map((other) => (
                    <button
                      key={other.id}
                      type="button"
                      onClick={() => startNewGame(other.id, difficulty)}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-4 py-2.5 text-sm font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] transition-colors cursor-pointer"
                    >
                      Try {other.shortTitle}
                    </button>
                  ))}
              </div>
            </div>
          </motion.section>
        ) : (
          currentPuzzle && (
            <motion.section
              key={`round-${mode}-${difficulty}-${roundIndex}-${currentPuzzle.quote.id}`}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              aria-label="Active quote puzzle"
              className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-6 sm:p-8 shadow-[0_24px_60px_-28px_rgba(31,32,36,0.14)] dark:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.7)] space-y-6"
            >
              {/* Gameplay Progress & HUD Bar */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#4f4d57] dark:text-[#c7c4d1] tabular-nums">
                    <span className="font-semibold text-[#5b49be] dark:text-[#b9acff]">
                      {activeModeMeta.title}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Puzzle {roundIndex + 1} of {deck.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
                      <Award
                        className="h-4 w-4 text-[#6d5bd0] dark:text-[#a798f5]"
                        aria-hidden="true"
                      />
                      <span>Score: {score}</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleUseHint}
                      disabled={Boolean(feedback) || hintsLeft <= 0}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-1.5 text-xs font-medium text-[#45434c] dark:text-[#e3e0ea] hover:bg-[#efeafd] hover:text-[#5b49be] dark:hover:bg-[#292440] dark:hover:text-[#b9acff] disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                    >
                      <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        Hint ({hintsLeft}/{maxHints})
                      </span>
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div
                  role="progressbar"
                  aria-valuenow={roundIndex + (feedback ? 1 : 0)}
                  aria-valuemin={0}
                  aria-valuemax={deck.length}
                  aria-label="Puzzle round progress"
                  className="h-2 w-full overflow-hidden rounded-full bg-[#eee7dc] dark:bg-[#2a2834]"
                >
                  <motion.div
                    className="h-full origin-left rounded-full bg-gradient-to-r from-[#6d5bd0] to-[#e4a68e] dark:from-[#7c6be6] dark:to-[#d68b72]"
                    initial={false}
                    animate={{ scaleX: Math.max(0.08, Math.min(1, progressRatio)) }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>

              {/* Optional Hint Clue Banner */}
              <AnimatePresence>
                {showClueBanner && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-start gap-2.5 rounded-2xl border border-[#dfd5ef] dark:border-[#393352] bg-[#f7f4fe] dark:bg-[#242038] px-4 py-3 text-xs sm:text-sm text-[#4a3c9e] dark:text-[#d0c7ff]"
                  >
                    <Lightbulb
                      className="h-4 w-4 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      {currentPuzzle.mode === 'fill-blanks' ? (
                        <span>
                          Word clues:{' '}
                          {revealedBlankHints
                            .map(
                              (bIdx) =>
                                `#${bIdx + 1}: ${currentPuzzle.hints[bIdx]}`
                            )
                            .join(' · ')}
                        </span>
                      ) : (
                        <span>{currentPuzzle.clueText}</span>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* MODE 1: FILL IN THE MISSING WORDS */}
              {currentPuzzle.mode === 'fill-blanks' && (
                <form onSubmit={handleCheckFillBlanks} className="space-y-6">
                  <div className="rounded-2xl border border-[#ebe3d7] dark:border-[#2e2c38] bg-[#faf6f0]/75 dark:bg-[#15141b]/75 p-5 sm:p-7 space-y-4">
                    <p className="font-serif text-xl sm:text-2xl leading-[1.6] text-[#1f2024] dark:text-[#f6f4f0]">
                      “
                      {currentPuzzle.tokens.map((tok, i) => {
                        const spacing = i > 0 ? ' ' : '';
                        if (!tok.isBlank || tok.blankIndex === null) {
                          return (
                            <React.Fragment key={tok.id}>
                              {spacing}
                              {tok.prefix}
                              {tok.core}
                              {tok.suffix}
                            </React.Fragment>
                          );
                        }

                        const bIdx = tok.blankIndex;
                        const typed = blankInputs[bIdx]?.trim();
                        const revealed = Boolean(feedback);
                        const wasCorrect = feedback?.perBlankCorrect?.[bIdx];

                        return (
                          <React.Fragment key={tok.id}>
                            {spacing}
                            {tok.prefix}
                            <span
                              className={`inline-flex items-center rounded-lg px-2 py-0.5 mx-0.5 font-sans text-sm sm:text-base font-semibold align-baseline border ${
                                revealed
                                  ? wasCorrect
                                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-700/60 dark:bg-rose-950/60 dark:text-rose-300'
                                  : 'border-[#cfc4e6] bg-[#f4f0fc] text-[#5342b8] dark:border-[#423b62] dark:bg-[#27223d] dark:text-[#c7bcff]'
                              }`}
                            >
                              {revealed
                                ? currentPuzzle.answers[bIdx]
                                : typed
                                  ? typed
                                  : `[${bIdx + 1}] ____`}
                            </span>
                            {tok.suffix}
                          </React.Fragment>
                        );
                      })}
                      ”
                    </p>
                    <p className="text-sm font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                      — {currentPuzzle.quote.author}
                    </p>
                  </div>

                  {/* Word Inputs */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {currentPuzzle.answers.map((_, bIdx) => {
                      const isRight = feedback?.perBlankCorrect?.[bIdx];
                      return (
                        <div key={bIdx} className="space-y-1.5">
                          <label
                            htmlFor={`blank-input-${bIdx}`}
                            className="block text-xs font-medium text-[#5a5861] dark:text-[#b5b2bf]"
                          >
                            Missing word #{bIdx + 1}
                            {revealedBlankHints.includes(bIdx) && (
                              <span className="ml-1.5 text-[#5b49be] dark:text-[#b9acff]">
                                ({currentPuzzle.hints[bIdx]})
                              </span>
                            )}
                          </label>
                          <input
                            id={`blank-input-${bIdx}`}
                            type="text"
                            autoComplete="off"
                            disabled={Boolean(feedback)}
                            value={blankInputs[bIdx] ?? ''}
                            onChange={(e) => {
                              const next = [...blankInputs];
                              next[bIdx] = e.target.value;
                              setBlankInputs(next);
                            }}
                            placeholder={`Type word #${bIdx + 1}`}
                            className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:outline-none focus:ring-2 transition-colors ${
                              feedback
                                ? isRight
                                  ? 'border-emerald-400 bg-emerald-50/50 dark:border-emerald-700 dark:bg-emerald-950/30'
                                  : 'border-rose-300 bg-rose-50/50 dark:border-rose-800 dark:bg-rose-950/30'
                                : 'border-[#dfd6c9] dark:border-[#32303e] bg-[#faf6f0]/80 dark:bg-[#141318]/80 focus:border-[#6d5bd0] focus:ring-[#6d5bd0]/20'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {!feedback && (
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={blankInputs.every((v) => v.trim().length === 0)}
                        className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-6 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-45 disabled:pointer-events-none transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Check Answer</span>
                      </button>
                    </div>
                  )}
                </form>
              )}

              {/* MODE 2: GUESS THE AUTHOR */}
              {currentPuzzle.mode === 'guess-author' && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-[#ebe3d7] dark:border-[#2e2c38] bg-[#faf6f0]/75 dark:bg-[#15141b]/75 p-5 sm:p-7 space-y-3">
                    <div className="text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                      Who spoke or wrote these words?
                    </div>
                    <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                      “{currentPuzzle.quote.text}”
                    </blockquote>
                    <p className="text-sm font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                      — {feedback ? currentPuzzle.quote.author : '???'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {currentPuzzle.options.map((authorOption, idx) => {
                      const isEliminated = eliminatedOptionIndices.includes(idx);
                      const isSelected = feedback?.selectedOptionIndex === idx;
                      const isRightOption = idx === currentPuzzle.correctIndex;

                      let buttonStyle =
                        'border-[#e6dfd4] bg-[#faf6f0]/80 text-[#2c2b30] hover:bg-[#f2ebe0] hover:border-[#d5cabd] dark:border-[#2d2b36] dark:bg-[#23212c] dark:text-[#ece9e2] dark:hover:bg-[#2c2a37]';

                      if (feedback) {
                        if (isRightOption) {
                          buttonStyle =
                            'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-200';
                        } else if (isSelected) {
                          buttonStyle =
                            'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/60 dark:text-rose-200';
                        } else {
                          buttonStyle =
                            'border-[#e8e1d7] bg-[#faf6f0]/40 text-[#8a8691] opacity-60 dark:border-[#2a2833] dark:bg-[#1a1921]';
                        }
                      } else if (isEliminated) {
                        buttonStyle =
                          'border-[#e8e1d7] bg-[#faf6f0]/30 text-[#9c99a6] line-through opacity-45 pointer-events-none dark:border-[#2a2833] dark:bg-[#1a1921]';
                      }

                      return (
                        <button
                          key={authorOption}
                          type="button"
                          disabled={Boolean(feedback) || isEliminated}
                          onClick={() => handleSelectOption(idx)}
                          className={`flex min-h-[52px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.99] ${buttonStyle}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/20 text-xs font-semibold">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span>{authorOption}</span>
                          </div>
                          {feedback && isRightOption && (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                          )}
                          {feedback && isSelected && !isRightOption && (
                            <XCircle
                              className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* MODE 3: ARRANGE THE WORDS */}
              {currentPuzzle.mode === 'arrange-words' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs sm:text-sm font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                      Tap the words below in order to rebuild the quote by{' '}
                      <span className="font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                        {currentPuzzle.quote.author}
                      </span>
                      .
                    </div>
                    <span className="text-xs tabular-nums text-[#6b6873] dark:text-[#a6a3b0]">
                      {placedTiles.length} / {currentPuzzle.expectedWords.length}{' '}
                      words placed
                    </span>
                  </div>

                  {/* Answer Tray */}
                  <div
                    aria-label="Your arranged quote words"
                    className={`min-h-[108px] rounded-2xl border p-4 sm:p-5 transition-colors ${
                      feedback
                        ? feedback.isCorrect
                          ? 'border-emerald-300 bg-emerald-50/45 dark:border-emerald-700/60 dark:bg-emerald-950/25'
                          : 'border-rose-300 bg-rose-50/40 dark:border-rose-700/60 dark:bg-rose-950/25'
                        : 'border-dashed border-[#d8cec0] dark:border-[#373445] bg-[#faf6f0]/75 dark:bg-[#15141b]/75'
                    }`}
                  >
                    {placedTiles.length === 0 ? (
                      <div className="flex h-full min-h-[72px] items-center justify-center text-xs sm:text-sm text-[#8a8691] dark:text-[#7c7988]">
                        Tap words from the scrambled bank below to build the quote
                        here.
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {placedTiles.map((tile) => (
                          <button
                            key={tile.id}
                            type="button"
                            disabled={Boolean(feedback)}
                            onClick={() => handleRemovePlacedTile(tile.id)}
                            className="min-h-[38px] rounded-xl border border-[#cfc4e6] dark:border-[#49426b] bg-[#f4f0fc] dark:bg-[#292442] px-3 py-1.5 text-sm font-medium text-[#43339e] dark:text-[#dcd4ff] hover:bg-[#eae3fa] dark:hover:bg-[#322c4f] disabled:pointer-events-none transition-colors cursor-pointer"
                          >
                            {tile.word}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Scrambled Word Bank */}
                  {!feedback && (
                    <div className="space-y-3">
                      <div className="text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                        Scrambled Words
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {availableBankTiles.map((tile) => (
                          <button
                            key={tile.id}
                            type="button"
                            onClick={() => handlePlaceTile(tile)}
                            className="min-h-[40px] rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#24222d] px-3.5 py-2 text-sm font-medium text-[#2c2b30] dark:text-[#ece9e2] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] hover:-translate-y-[1px] active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                          >
                            {tile.word}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleUndoTile}
                            disabled={placedTiles.length === 0}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3.5 py-2 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer"
                          >
                            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Undo</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleClearTiles}
                            disabled={placedTiles.length === 0}
                            className="inline-flex min-h-[40px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3.5 py-2 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer"
                          >
                            Reset Order
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={handleCheckArranged}
                          disabled={
                            placedTiles.length !==
                            currentPuzzle.expectedWords.length
                          }
                          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-6 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-45 disabled:pointer-events-none transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                        >
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>Check Answer</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* MODE 4: MULTIPLE CHOICE QUOTE QUIZ */}
              {currentPuzzle.mode === 'quiz' && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-[#ebe3d7] dark:border-[#2e2c38] bg-[#faf6f0]/75 dark:bg-[#15141b]/75 p-5 sm:p-7 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Quote Quiz Question</span>
                    </div>
                    <h2 className="text-base sm:text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                      {currentPuzzle.prompt}
                    </h2>
                    {currentPuzzle.excerpt && (
                      <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed text-[#2c2b30] dark:text-[#ece9e2] pt-1">
                        {currentPuzzle.excerpt}
                      </blockquote>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {currentPuzzle.options.map((option, idx) => {
                      const isEliminated = eliminatedOptionIndices.includes(idx);
                      const isSelected = feedback?.selectedOptionIndex === idx;
                      const isRightOption = idx === currentPuzzle.correctIndex;

                      let buttonStyle =
                        'border-[#e6dfd4] bg-[#faf6f0]/80 text-[#2c2b30] hover:bg-[#f2ebe0] hover:border-[#d5cabd] dark:border-[#2d2b36] dark:bg-[#23212c] dark:text-[#ece9e2] dark:hover:bg-[#2c2a37]';

                      if (feedback) {
                        if (isRightOption) {
                          buttonStyle =
                            'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-200';
                        } else if (isSelected) {
                          buttonStyle =
                            'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600 dark:bg-rose-950/60 dark:text-rose-200';
                        } else {
                          buttonStyle =
                            'border-[#e8e1d7] bg-[#faf6f0]/40 text-[#8a8691] opacity-60 dark:border-[#2a2833] dark:bg-[#1a1921]';
                        }
                      } else if (isEliminated) {
                        buttonStyle =
                          'border-[#e8e1d7] bg-[#faf6f0]/30 text-[#9c99a6] line-through opacity-45 pointer-events-none dark:border-[#2a2833] dark:bg-[#1a1921]';
                      }

                      return (
                        <button
                          key={`${idx}-${option}`}
                          type="button"
                          disabled={Boolean(feedback) || isEliminated}
                          onClick={() => handleSelectOption(idx)}
                          className={`flex min-h-[54px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.99] ${buttonStyle}`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/20 text-xs font-semibold">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span className="leading-snug">{option}</span>
                          </div>
                          {feedback && isRightOption && (
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                              aria-hidden="true"
                            />
                          )}
                          {feedback && isSelected && !isRightOption && (
                            <XCircle
                              className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Post-Attempt Feedback & Full Quote Reveal */}
              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 8 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className={`rounded-2xl border p-5 space-y-4 ${
                      feedback.isCorrect
                        ? 'border-emerald-300 bg-emerald-50/75 dark:border-emerald-700/60 dark:bg-emerald-950/35'
                        : 'border-[#e7dcd0] bg-[#faf4ec] dark:border-[#343140] dark:bg-[#23212c]'
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-3">
                        {feedback.isCorrect ? (
                          <CheckCircle2
                            className="h-5 w-5 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle
                            className="h-5 w-5 mt-0.5 shrink-0 text-[#b45338] dark:text-[#f4a98e]"
                            aria-hidden="true"
                          />
                        )}
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm sm:text-base font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                              {feedback.headline}
                            </span>
                            {feedback.isCorrect && (
                              <>
                                <span className="text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
                                  +{feedback.pointsEarned} pts
                                </span>
                                <CelebrationBurst active={true} />
                              </>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-[#4f4d57] dark:text-[#c7c4d1]">
                            {feedback.detail}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextRound}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:shadow-md transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                      >
                        {roundIndex + 1 < deck.length
                          ? 'Next Puzzle'
                          : 'See Results'}
                      </button>
                    </div>

                    {/* Complete Quote Reveal & Save/Copy/Share Actions */}
                    <div className="pt-3 border-t border-black/8 dark:border-white/10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="text-xs text-[#5a5861] dark:text-[#b5b2bf] space-y-0.5">
                        <p className="font-serif text-sm italic text-[#1f2024] dark:text-[#f6f4f0]">
                          “{currentPuzzle.quote.text}”
                        </p>
                        <p>
                          — {currentPuzzle.quote.author} ·{' '}
                          {currentPuzzle.quote.category}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleFavorite(currentPuzzle.quote)}
                          aria-pressed={favoriteIds.has(currentPuzzle.quote.id)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            favoriteIds.has(currentPuzzle.quote.id)
                              ? 'border-[#efc0ae] bg-[#fdf0ea] text-[#a5482e] dark:border-[#6f4438] dark:bg-[#32221e] dark:text-[#f6b8a2]'
                              : 'border-[#e6dfd4] bg-[#fffdf9] text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea]'
                          }`}
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              favoriteIds.has(currentPuzzle.quote.id)
                                ? 'fill-current'
                                : ''
                            }`}
                            aria-hidden="true"
                          />
                          <span>
                            {favoriteIds.has(currentPuzzle.quote.id)
                              ? 'Saved'
                              : 'Save'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onCopy(currentPuzzle.quote)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#e6dfd4] bg-[#fffdf9] px-2.5 py-1.5 text-xs font-medium text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] transition-colors cursor-pointer"
                        >
                          {justCopiedId === currentPuzzle.quote.id ? (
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
                          onClick={() => onShare(currentPuzzle.quote)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#e6dfd4] bg-[#fffdf9] px-2.5 py-1.5 text-xs font-medium text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea] transition-colors cursor-pointer"
                        >
                          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Share</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )
        )}
      </AnimatePresence>
    </div>
  );
};
