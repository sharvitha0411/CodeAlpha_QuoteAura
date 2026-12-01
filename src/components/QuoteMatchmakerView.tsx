import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  Compass,
  Copy,
  Heart,
  NotebookPen,
  RefreshCw,
  Share2,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  HistoryEntry,
  MatchmakerGoal,
  MatchmakerPreferences,
  MatchmakerStyle,
  MatchmakerTopic,
  Quote,
} from '../types/quote';
import {
  MATCHMAKER_GOALS,
  MATCHMAKER_STYLES,
  MATCHMAKER_TOPICS,
  generateMatchmakerRecommendations,
  summarizeMatchmakerProfile,
} from '../utils/matchmaker';

interface QuoteMatchmakerViewProps {
  allQuotes: Quote[];
  favoriteQuotes: Quote[];
  favoriteIds: Set<string>;
  historyEntries: HistoryEntry[];
  preferences: MatchmakerPreferences;
  justCopiedId: string | null;
  onSavePreferences: (
    next: MatchmakerPreferences,
    toastMessage?: string
  ) => void;
  onToggleFavorite: (quote: Quote) => void;
  onCopy: (quote: Quote) => void;
  onShare: (quote: Quote) => void;
  onJournal: (quote: Quote) => void;
}

const STYLE_DESCRIPTIONS: Record<MatchmakerStyle, string> = {
  Short: 'Crisp one-liners',
  Deep: 'Thoughtful & layered',
  Calm: 'Gentle & grounding',
  Powerful: 'Bold & energizing',
  Funny: 'Witty & lighthearted',
  Philosophical: 'Reflective & timeless',
  Practical: 'Action-focused',
};

export const QuoteMatchmakerView: React.FC<QuoteMatchmakerViewProps> = ({
  allQuotes,
  favoriteQuotes,
  favoriteIds,
  historyEntries,
  preferences,
  justCopiedId,
  onSavePreferences,
  onToggleFavorite,
  onCopy,
  onShare,
  onJournal,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const needsFirstTimeSetup =
    !preferences.hasCompletedSetup && !preferences.skippedSetup;
  const [isEditingPrefs, setIsEditingPrefs] = useState(false);

  const [draftTopics, setDraftTopics] = useState<MatchmakerTopic[]>(
    preferences.topics
  );
  const [draftStyles, setDraftStyles] = useState<MatchmakerStyle[]>(
    preferences.styles
  );
  const [draftGoal, setDraftGoal] = useState<MatchmakerGoal>(preferences.goal);

  const [discoverDifferent, setDiscoverDifferent] = useState(false);
  const [refreshSeed, setRefreshSeed] = useState(0);
  const [lastShownIds, setLastShownIds] = useState<string[]>([]);

  useEffect(() => {
    setDraftTopics(preferences.topics);
    setDraftStyles(preferences.styles);
    setDraftGoal(preferences.goal);
  }, [preferences]);

  const showSetupScreen = needsFirstTimeSetup || isEditingPrefs;

  const profileSummary = useMemo(
    () =>
      summarizeMatchmakerProfile(preferences, favoriteQuotes, historyEntries),
    [preferences, favoriteQuotes, historyEntries]
  );

  const recommendations = useMemo(
    () =>
      generateMatchmakerRecommendations({
        allQuotes,
        preferences,
        favoriteQuotes,
        historyEntries,
        excludeIds: lastShownIds,
        discoverDifferent,
        refreshSeed,
        limit: 6,
      }),
    // Intentionally exclude lastShownIds so clicking Refresh computes once per seed bump
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      allQuotes,
      preferences,
      favoriteQuotes,
      historyEntries,
      discoverDifferent,
      refreshSeed,
    ]
  );

  const handleToggleTopic = (topic: MatchmakerTopic) => {
    setDraftTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleToggleStyle = (style: MatchmakerStyle) => {
    setDraftStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const handleSaveSetup = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: MatchmakerPreferences = {
      topics: draftTopics,
      styles: draftStyles,
      goal: draftGoal,
      hasCompletedSetup: true,
      skippedSetup: false,
      updatedAt: new Date().toISOString(),
    };
    setLastShownIds([]);
    setDiscoverDifferent(false);
    setRefreshSeed((s) => s + 1);
    setIsEditingPrefs(false);
    onSavePreferences(updated, 'Matchmaker preferences saved.');
  };

  const handleSkipSetup = () => {
    const skipped: MatchmakerPreferences = {
      ...preferences,
      skippedSetup: true,
      updatedAt: new Date().toISOString(),
    };
    setIsEditingPrefs(false);
    onSavePreferences(
      skipped,
      'Skipped setup — matching quotes from your favorites & reading history.'
    );
  };

  const handleRefresh = () => {
    setLastShownIds(recommendations.map((r) => r.quote.id));
    setRefreshSeed((s) => s + 1);
  };

  const handleToggleDiscoverMode = () => {
    setLastShownIds(recommendations.map((r) => r.quote.id));
    setDiscoverDifferent((prev) => !prev);
    setRefreshSeed((s) => s + 1);
  };

  const handleOpenEditPreferences = () => {
    setDraftTopics(preferences.topics);
    setDraftStyles(preferences.styles);
    setDraftGoal(preferences.goal);
    setIsEditingPrefs(true);
  };

  if (showSetupScreen) {
    return (
      <section className="mx-auto max-w-4xl space-y-8">
        <div className="space-y-2.5 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#6d5bd0] dark:text-[#b9acff]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quote Matchmaker</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            {needsFirstTimeSetup
              ? 'Tailor your personal quote feed.'
              : 'Update your matchmaker preferences.'}
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
            Pick the topics, styles, and current goal that speak to you. Quote
            Matchmaker combines your selections with your saved favorites to
            surface lines that fit right now.
          </p>
        </div>

        <motion.form
          onSubmit={handleSaveSetup}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.25 }}
          className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-6 sm:p-8 shadow-sm space-y-8"
        >
          {/* Step 1: Topics */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                1. Topics you enjoy
              </h2>
              <span className="text-xs text-[#726e7a] dark:text-[#9c98a8]">
                {draftTopics.length === 0
                  ? 'Select any (or leave open for all)'
                  : `${draftTopics.length} selected`}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {MATCHMAKER_TOPICS.map((topic) => {
                const selected = draftTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => handleToggleTopic(topic)}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] ${
                      selected
                        ? 'border-[#6d5bd0] bg-[#6d5bd0] text-white shadow-xs dark:border-[#8a79ef] dark:bg-[#7c6be6]'
                        : 'border-[#e5ddd2] bg-[#faf6f0] text-[#45434d] hover:border-[#c9bedd] hover:bg-[#f3ece2] dark:border-[#2f2d3a] dark:bg-[#23212c] dark:text-[#c7c3d1] dark:hover:bg-[#2b2836]'
                    }`}
                  >
                    {selected && (
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{topic}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Preferred Quote Style */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                2. Preferred quote style
              </h2>
              <span className="text-xs text-[#726e7a] dark:text-[#9c98a8]">
                {draftStyles.length === 0
                  ? 'Choose one or more styles'
                  : `${draftStyles.length} selected`}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {MATCHMAKER_STYLES.map((style) => {
                const selected = draftStyles.includes(style);
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => handleToggleStyle(style)}
                    aria-pressed={selected}
                    className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] ${
                      selected
                        ? 'border-[#6d5bd0] bg-[#f3effd] text-[#3f3198] dark:border-[#9b8cf5] dark:bg-[#2c2647] dark:text-[#e9e4ff]'
                        : 'border-[#e5ddd2] bg-[#faf6f0] text-[#34323b] hover:border-[#cfc6dc] hover:bg-[#f4eee5] dark:border-[#2f2d3a] dark:bg-[#23212c] dark:text-[#d6d2df] dark:hover:bg-[#2b2836]'
                    }`}
                  >
                    <span className="flex w-full items-center justify-between text-xs sm:text-sm font-semibold">
                      <span>{style}</span>
                      {selected && (
                        <Check
                          className="h-3.5 w-3.5 text-[#6d5bd0] dark:text-[#b9acff]"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className="mt-0.5 text-[11px] text-[#726e7a] dark:text-[#9c98a8]">
                      {STYLE_DESCRIPTIONS[style]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Current Goal */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                3. Your current goal
              </h2>
              <span className="text-xs text-[#726e7a] dark:text-[#9c98a8]">
                Pick one primary focus
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {MATCHMAKER_GOALS.map((goal) => {
                const selected = draftGoal === goal;
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => setDraftGoal(goal)}
                    aria-pressed={selected}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] ${
                      selected
                        ? 'border-[#d4826a] bg-[#fdf0ea] text-[#8f422b] dark:border-[#d68b72] dark:bg-[#35231e] dark:text-[#f6c4b3]'
                        : 'border-[#e5ddd2] bg-[#faf6f0] text-[#45434d] hover:border-[#cfc6dc] hover:bg-[#f3ece2] dark:border-[#2f2d3a] dark:bg-[#23212c] dark:text-[#c7c3d1] dark:hover:bg-[#2b2836]'
                    }`}
                  >
                    {selected && (
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{goal}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 border-t border-[#ece5da] dark:border-[#2c2936]">
            {needsFirstTimeSetup ? (
              <button
                type="button"
                onClick={handleSkipSetup}
                className="min-h-[42px] rounded-xl px-4 py-2 text-sm font-medium text-[#64606d] hover:text-[#1f2024] hover:bg-[#f4eee5] dark:text-[#a6a3b0] dark:hover:text-[#f6f4f0] dark:hover:bg-[#262430] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                Skip for Now
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingPrefs(false)}
                className="min-h-[42px] rounded-xl px-4 py-2 text-sm font-medium text-[#64606d] hover:text-[#1f2024] hover:bg-[#f4eee5] dark:text-[#a6a3b0] dark:hover:text-[#f6f4f0] dark:hover:bg-[#262430] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5c4ac0] dark:bg-[#7c6be6] dark:hover:bg-[#6e5cd8] px-6 py-2.5 text-sm font-medium text-white shadow-xs active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] focus-visible:ring-offset-2"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>
                {needsFirstTimeSetup
                  ? 'Find Quotes for Me'
                  : 'Save Preferences'}
              </span>
            </button>
          </div>
        </motion.form>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#6d5bd0] dark:text-[#b9acff]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {discoverDifferent ? 'Discovery Mode' : 'Quote Matchmaker'}
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            {discoverDifferent
              ? 'Discover something outside your routine'
              : 'Quotes that resonate with you'}
          </h1>

          {/* Unboxed profile metadata line */}
          <p className="text-xs sm:text-sm text-[#635f6c] dark:text-[#a6a3b0] flex flex-wrap items-center gap-x-2 gap-y-1">
            {discoverDifferent ? (
              <span>
                Exploring themes beyond your usual favorites and topics
              </span>
            ) : (
              <>
                <span>Goal: {preferences.goal}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {preferences.topics.length > 0
                    ? `${preferences.topics.slice(0, 3).join(', ')}${
                        preferences.topics.length > 3
                          ? ` +${preferences.topics.length - 3}`
                          : ''
                      }`
                    : 'All topics'}
                </span>
                {preferences.styles.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{preferences.styles.slice(0, 2).join(' & ')} style</span>
                  </>
                )}
                {profileSummary.topFavoriteCategories.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Favorites lean{' '}
                      {profileSummary.topFavoriteCategories.join(' & ')}
                    </span>
                  </>
                )}
                {profileSummary.recentExcludedCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Filtering {profileSummary.recentExcludedCount} recently
                      viewed
                    </span>
                  </>
                )}
              </>
            )}
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5c4ac0] dark:bg-[#7c6be6] dark:hover:bg-[#6e5cd8] px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-xs active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh Recommendations</span>
          </button>

          <button
            type="button"
            onClick={handleToggleDiscoverMode}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] ${
              discoverDifferent
                ? 'border-[#d4826a] bg-[#fdf0ea] text-[#8f422b] dark:border-[#d68b72] dark:bg-[#35231e] dark:text-[#f6c4b3]'
                : 'border-[#e5ddd2] bg-[#fffdf9] text-[#323039] hover:bg-[#f4eee5] dark:border-[#2d2b36] dark:bg-[#1d1c24] dark:text-[#ece9e2] dark:hover:bg-[#262430]'
            }`}
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {discoverDifferent
                ? 'Back to Personalized'
                : 'Discover Something Different'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpenEditPreferences}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1d1c24] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#323039] dark:text-[#ece9e2] hover:bg-[#f4eee5] dark:hover:bg-[#262430] active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Update Preferences</span>
          </button>
        </div>
      </div>

      {/* Recommendations Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${discoverDifferent ? 'diff' : 'pers'}-${refreshSeed}`}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.22 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {recommendations.map((rec) => {
            const isFav = favoriteIds.has(rec.quote.id);
            const isCopied = justCopiedId === rec.quote.id;

            return (
              <article
                key={rec.quote.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-6 shadow-xs hover:shadow-md hover:border-[#d7cde2] dark:hover:border-[#3c384e] transition-all duration-200"
              >
                <div className="space-y-4">
                  {/* Match Reason & Category */}
                  <div className="flex items-start justify-between gap-3">
                    <p
                      className={`text-xs font-medium leading-snug ${
                        rec.isDiscoveryPick
                          ? 'text-[#a3533b] dark:text-[#f0b49f]'
                          : 'text-[#5b49be] dark:text-[#b9acff]'
                      }`}
                    >
                      {rec.reason}
                    </p>
                    <span className="shrink-0 text-[11px] font-medium text-[#7c7886] dark:text-[#8f8b9e]">
                      {rec.quote.category}
                    </span>
                  </div>

                  {/* Quote */}
                  <blockquote className="font-serif text-xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                    “{rec.quote.text}”
                  </blockquote>
                </div>

                {/* Attribution & Actions */}
                <div className="mt-6 pt-4 border-t border-[#f0e9de] dark:border-[#282633] flex flex-wrap items-center justify-between gap-3">
                  <cite className="not-italic text-sm font-medium text-[#5a5861] dark:text-[#b5b2bf]">
                    — {rec.quote.author}
                  </cite>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(rec.quote)}
                      aria-label={
                        isFav ? 'Remove from favorites' : 'Save to favorites'
                      }
                      aria-pressed={isFav}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition-all active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] ${
                        isFav
                          ? 'bg-[#fdeceb] text-[#c8434b] dark:bg-[#382126] dark:text-[#f48b91]'
                          : 'text-[#6c6876] hover:bg-[#f4eee5] hover:text-[#1f2024] dark:text-[#9c98a8] dark:hover:bg-[#262430] dark:hover:text-[#f6f4f0]'
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onCopy(rec.quote)}
                      aria-label="Copy quote"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#6c6876] hover:bg-[#f4eee5] hover:text-[#1f2024] dark:text-[#9c98a8] dark:hover:bg-[#262430] dark:hover:text-[#f6f4f0] transition-all active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                    >
                      {isCopied ? (
                        <Check
                          className="h-4 w-4 text-[#2b8a5b] dark:text-[#6fd19c]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onShare(rec.quote)}
                      aria-label="Share quote"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#6c6876] hover:bg-[#f4eee5] hover:text-[#1f2024] dark:text-[#9c98a8] dark:hover:bg-[#262430] dark:hover:text-[#f6f4f0] transition-all active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                    >
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onJournal(rec.quote)}
                      aria-label="Reflect on quote in journal"
                      title="Reflect in Journal"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#6c6876] hover:bg-[#f4eee5] hover:text-[#1f2024] dark:text-[#9c98a8] dark:hover:bg-[#262430] dark:hover:text-[#f6f4f0] transition-all active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                    >
                      <NotebookPen className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </section>
  );
};
