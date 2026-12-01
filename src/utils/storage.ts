import {
  AchievementState,
  ArtworkPatternStyle,
  CalendarMoodType,
  CategoryFilter,
  ChallengeCompletion,
  ColorEmotionMood,
  ExperienceStats,
  GoalCategory,
  GoalMilestone,
  HistoryEntry,
  JournalEntry,
  JournalQuoteSnapshot,
  Journey30State,
  MatchmakerGoal,
  MatchmakerPreferences,
  MatchmakerStyle,
  MatchmakerTopic,
  MoodCalendarEntry,
  MoodType,
  PersonalGoal,
  PuzzleMode,
  PuzzleStats,
  Quote,
  QuoteCategory,
  QuoteRemixItem,
  SavedColorArtwork,
  ScrapbookElement,
  ScrapbookPage,
  ScrapbookPaperTexture,
  SecretMessagePayload,
  SecretMessageThemeId,
  StreakData,
  SwipeDiscoveryState,
  ThemeMode,
  ThenVsNowComparison,
  TimeCapsule,
} from '../types/quote';

const STORAGE_KEYS = {
  favorites: 'quoteaura:favorites:v1',
  history: 'quoteaura:history:v1',
  theme: 'quoteaura:theme:v1',
  category: 'quoteaura:category:v1',
  streak: 'quoteaura:streak:v1',
  challenge: 'quoteaura:daily-challenge:v1',
  customQuotes: 'quoteaura:custom-quotes:v1',
  journal: 'quoteaura:journal:v1',
  moodCalendar: 'quoteaura:mood-calendar:v1',
  achievements: 'quoteaura:achievements:v1',
  capsules: 'quoteaura:capsules:v1',
  puzzleStats: 'quoteaura:puzzle-stats:v1',
  scrapbook: 'quoteaura:scrapbook:v1',
  matchmakerPrefs: 'quoteaura:matchmaker:v1',
  goals: 'quoteaura:goals:v1',
  thenVsNow: 'quoteaura:then-vs-now:v1',
  colorArtworks: 'quoteaura:color-artworks:v1',
  journey30: 'quoteaura:journey-30:v1',
  secretMessages: 'quoteaura:secret-messages:v1',
  remixes: 'quoteaura:remixes:v1',
  swipeDiscovery: 'quoteaura:swipe:v1',
  experienceStats: 'quoteaura:experience-stats:v1',
} as const;

const MAX_HISTORY_ITEMS = 60;

function safeReadStorage(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function loadFavorites(): string[] {
  const raw = safeReadStorage(STORAGE_KEYS.favorites);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === 'string');
    }
    return [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): boolean {
  return safeWriteStorage(STORAGE_KEYS.favorites, JSON.stringify(ids));
}

export function loadHistory(): HistoryEntry[] {
  const raw = safeReadStorage(STORAGE_KEYS.history);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter(
          (entry): entry is HistoryEntry =>
            typeof entry === 'object' &&
            entry !== null &&
            typeof (entry as HistoryEntry).quoteId === 'string' &&
            typeof (entry as HistoryEntry).viewedAt === 'string'
        )
        .slice(0, MAX_HISTORY_ITEMS);
    }
    return [];
  } catch {
    return [];
  }
}

export function saveHistory(entries: HistoryEntry[]): boolean {
  return safeWriteStorage(
    STORAGE_KEYS.history,
    JSON.stringify(entries.slice(0, MAX_HISTORY_ITEMS))
  );
}

export function loadTheme(): ThemeMode {
  const raw = safeReadStorage(STORAGE_KEYS.theme);
  if (raw === 'dark' || raw === 'light') {
    return raw;
  }
  try {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Fallback to light
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): boolean {
  return safeWriteStorage(STORAGE_KEYS.theme, theme);
}

const VALID_CATEGORIES: CategoryFilter[] = [
  'All',
  'Motivation',
  'Success',
  'Life',
  'Happiness',
  'Confidence',
  'Wisdom',
  'Technology',
];

export function loadSelectedCategory(): CategoryFilter {
  const raw = safeReadStorage(STORAGE_KEYS.category);
  if (raw && VALID_CATEGORIES.includes(raw as CategoryFilter)) {
    return raw as CategoryFilter;
  }
  return 'All';
}

export function saveSelectedCategory(category: CategoryFilter): boolean {
  return safeWriteStorage(STORAGE_KEYS.category, category);
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKeyUtcMs(dateKey: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = Date.UTC(year, month - 1, day);
  // Validate that calendar rollover didn't happen (e.g. Feb 30)
  const check = new Date(utc);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return utc;
}

export function getCalendarDayDiff(fromKey: string, toKey: string): number | null {
  const fromMs = parseDateKeyUtcMs(fromKey);
  const toMs = parseDateKeyUtcMs(toKey);
  if (fromMs === null || toMs === null) return null;
  return Math.round((toMs - fromMs) / 86_400_000);
}

export function loadStreak(): StreakData {
  const raw = safeReadStorage(STORAGE_KEYS.streak);
  if (!raw) {
    return { currentStreak: 0, longestStreak: 0, lastActiveDate: null };
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { currentStreak: 0, longestStreak: 0, lastActiveDate: null };
    }
    const record = parsed as Partial<StreakData>;
    const currentStreak =
      typeof record.currentStreak === 'number' &&
      Number.isFinite(record.currentStreak) &&
      record.currentStreak >= 0
        ? Math.floor(record.currentStreak)
        : 0;
    const longestStreak =
      typeof record.longestStreak === 'number' &&
      Number.isFinite(record.longestStreak) &&
      record.longestStreak >= 0
        ? Math.floor(record.longestStreak)
        : 0;
    const lastActiveDate =
      typeof record.lastActiveDate === 'string' &&
      parseDateKeyUtcMs(record.lastActiveDate) !== null
        ? record.lastActiveDate
        : null;

    return {
      currentStreak,
      longestStreak: Math.max(longestStreak, currentStreak),
      lastActiveDate,
    };
  } catch {
    return { currentStreak: 0, longestStreak: 0, lastActiveDate: null };
  }
}

export function saveStreak(streak: StreakData): boolean {
  return safeWriteStorage(STORAGE_KEYS.streak, JSON.stringify(streak));
}

export function computeUpdatedStreak(
  prev: StreakData,
  date: Date = new Date()
): { next: StreakData; changed: boolean } {
  const todayKey = getLocalDateKey(date);

  if (!prev.lastActiveDate || prev.currentStreak <= 0) {
    const next: StreakData = {
      currentStreak: 1,
      longestStreak: Math.max(prev.longestStreak, 1),
      lastActiveDate: todayKey,
    };
    return { next, changed: true };
  }

  const diffDays = getCalendarDayDiff(prev.lastActiveDate, todayKey);

  // Same calendar day: count a day only once
  if (diffDays === 0) {
    return { next: prev, changed: false };
  }

  // Consecutive day: increment streak
  if (diffDays === 1) {
    const currentStreak = prev.currentStreak + 1;
    const next: StreakData = {
      currentStreak,
      longestStreak: Math.max(prev.longestStreak, currentStreak),
      lastActiveDate: todayKey,
    };
    return { next, changed: true };
  }

  // Missed one or more days (or invalid/future date): reset current streak to 1
  const next: StreakData = {
    currentStreak: 1,
    longestStreak: Math.max(prev.longestStreak, 1),
    lastActiveDate: todayKey,
  };
  return { next, changed: true };
}

export function loadChallengeCompletion(
  dateKey: string,
  challengeId: string
): boolean {
  const raw = safeReadStorage(STORAGE_KEYS.challenge);
  if (!raw) return false;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return false;
    const record = parsed as Partial<ChallengeCompletion>;
    return (
      record.dateKey === dateKey &&
      record.challengeId === challengeId &&
      record.completed === true
    );
  } catch {
    return false;
  }
}

export function saveChallengeCompletion(record: ChallengeCompletion): boolean {
  return safeWriteStorage(STORAGE_KEYS.challenge, JSON.stringify(record));
}

const VALID_QUOTE_CATEGORIES: QuoteCategory[] = [
  'Motivation',
  'Success',
  'Life',
  'Happiness',
  'Confidence',
  'Wisdom',
  'Technology',
];

export function loadCustomQuotes(): Quote[] {
  const raw = safeReadStorage(STORAGE_KEYS.customQuotes);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Quote => {
        if (typeof item !== 'object' || item === null) return false;
        const candidate = item as Partial<Quote>;
        return (
          typeof candidate.id === 'string' &&
          candidate.id.length > 0 &&
          typeof candidate.text === 'string' &&
          candidate.text.trim().length > 0 &&
          typeof candidate.author === 'string' &&
          candidate.author.trim().length > 0 &&
          typeof candidate.category === 'string' &&
          VALID_QUOTE_CATEGORIES.includes(candidate.category as QuoteCategory)
        );
      })
      .map((item) => ({
        ...item,
        text: item.text.trim(),
        author: item.author.trim(),
        isCustom: true,
      }));
  } catch {
    return [];
  }
}

export function saveCustomQuotes(quotes: Quote[]): boolean {
  return safeWriteStorage(STORAGE_KEYS.customQuotes, JSON.stringify(quotes));
}

const VALID_MOODS: MoodType[] = [
  'Happy',
  'Sad',
  'Stressed',
  'Confused',
  'Confident',
  'Tired',
  'Motivated',
  'Peaceful',
];

export function loadJournalEntries(): JournalEntry[] {
  const raw = safeReadStorage(STORAGE_KEYS.journal);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const results: JournalEntry[] = [];

    for (const item of parsed) {
      if (typeof item !== 'object' || item === null) continue;
      const candidate = item as Partial<JournalEntry>;
      if (
        typeof candidate.id !== 'string' ||
        candidate.id.length === 0 ||
        typeof candidate.reflection !== 'string' ||
        candidate.reflection.trim().length === 0 ||
        typeof candidate.mood !== 'string' ||
        !VALID_MOODS.includes(candidate.mood as MoodType) ||
        typeof candidate.createdAt !== 'string'
      ) {
        continue;
      }

      let validQuote: JournalEntry['quote'] = null;
      if (candidate.quote && typeof candidate.quote === 'object') {
        const q = candidate.quote;
        if (
          typeof q.text === 'string' &&
          q.text.trim().length > 0 &&
          typeof q.author === 'string' &&
          q.author.trim().length > 0 &&
          typeof q.category === 'string' &&
          VALID_QUOTE_CATEGORIES.includes(q.category as QuoteCategory)
        ) {
          validQuote = {
            id: typeof q.id === 'string' ? q.id : undefined,
            text: q.text.trim(),
            author: q.author.trim(),
            category: q.category as QuoteCategory,
          };
        }
      }

      const entryDate =
        typeof candidate.entryDate === 'string' &&
        !Number.isNaN(new Date(candidate.entryDate).getTime())
          ? candidate.entryDate
          : candidate.createdAt;

      results.push({
        id: candidate.id,
        reflection: candidate.reflection,
        mood: candidate.mood as MoodType,
        quote: validQuote,
        entryDate,
        createdAt: candidate.createdAt,
        updatedAt:
          typeof candidate.updatedAt === 'string'
            ? candidate.updatedAt
            : undefined,
      });
    }

    return results;
  } catch {
    return [];
  }
}

export function saveJournalEntries(entries: JournalEntry[]): boolean {
  return safeWriteStorage(STORAGE_KEYS.journal, JSON.stringify(entries));
}

const VALID_CALENDAR_MOODS: CalendarMoodType[] = [
  'Happy',
  'Peaceful',
  'Motivated',
  'Sad',
  'Stressed',
  'Tired',
  'Confident',
  'Grateful',
];

export function loadMoodCalendarEntries(): Record<string, MoodCalendarEntry> {
  const raw = safeReadStorage(STORAGE_KEYS.moodCalendar);
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    const result: Record<string, MoodCalendarEntry> = {};
    for (const [key, value] of Object.entries(
      parsed as Record<string, unknown>
    )) {
      if (parseDateKeyUtcMs(key) === null) continue;
      if (typeof value !== 'object' || value === null) continue;
      const candidate = value as Partial<MoodCalendarEntry>;
      if (
        typeof candidate.mood !== 'string' ||
        !VALID_CALENDAR_MOODS.includes(candidate.mood as CalendarMoodType)
      ) {
        continue;
      }
      result[key] = {
        dateKey: key,
        mood: candidate.mood as CalendarMoodType,
        note: typeof candidate.note === 'string' ? candidate.note : '',
        updatedAt:
          typeof candidate.updatedAt === 'string'
            ? candidate.updatedAt
            : new Date().toISOString(),
      };
    }
    return result;
  } catch {
    return {};
  }
}

export function saveMoodCalendarEntries(
  entries: Record<string, MoodCalendarEntry>
): boolean {
  return safeWriteStorage(STORAGE_KEYS.moodCalendar, JSON.stringify(entries));
}

export function loadAchievementState(): AchievementState {
  const empty: AchievementState = {
    unlockedAtById: {},
    completedChallengeDates: [],
    postersCreatedCount: 0,
  };
  const raw = safeReadStorage(STORAGE_KEYS.achievements);
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return empty;
    const candidate = parsed as Partial<AchievementState>;

    const unlockedAtById: Record<string, string> = {};
    if (
      candidate.unlockedAtById &&
      typeof candidate.unlockedAtById === 'object' &&
      !Array.isArray(candidate.unlockedAtById)
    ) {
      for (const [id, iso] of Object.entries(candidate.unlockedAtById)) {
        if (
          typeof id === 'string' &&
          id.length > 0 &&
          typeof iso === 'string' &&
          !Number.isNaN(new Date(iso).getTime())
        ) {
          unlockedAtById[id] = iso;
        }
      }
    }

    const completedChallengeDates = Array.isArray(
      candidate.completedChallengeDates
    )
      ? Array.from(
          new Set(
            candidate.completedChallengeDates.filter(
              (d): d is string =>
                typeof d === 'string' && parseDateKeyUtcMs(d) !== null
            )
          )
        )
      : [];

    const postersCreatedCount =
      typeof candidate.postersCreatedCount === 'number' &&
      Number.isFinite(candidate.postersCreatedCount) &&
      candidate.postersCreatedCount >= 0
        ? Math.floor(candidate.postersCreatedCount)
        : 0;

    return {
      unlockedAtById,
      completedChallengeDates,
      postersCreatedCount,
    };
  } catch {
    return empty;
  }
}

export function saveAchievementState(state: AchievementState): boolean {
  return safeWriteStorage(STORAGE_KEYS.achievements, JSON.stringify(state));
}

export function loadTimeCapsules(): TimeCapsule[] {
  const raw = safeReadStorage(STORAGE_KEYS.capsules);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const results: TimeCapsule[] = [];

    for (const item of parsed) {
      if (typeof item !== 'object' || item === null) continue;
      const candidate = item as Partial<TimeCapsule>;
      if (
        typeof candidate.id !== 'string' ||
        candidate.id.length === 0 ||
        typeof candidate.message !== 'string' ||
        candidate.message.trim().length === 0 ||
        typeof candidate.unlockDate !== 'string' ||
        parseDateKeyUtcMs(candidate.unlockDate) === null ||
        typeof candidate.createdAt !== 'string'
      ) {
        continue;
      }

      let validQuote: TimeCapsule['quote'] = null;
      if (candidate.quote && typeof candidate.quote === 'object') {
        const q = candidate.quote;
        if (
          typeof q.text === 'string' &&
          q.text.trim().length > 0 &&
          typeof q.author === 'string' &&
          q.author.trim().length > 0 &&
          typeof q.category === 'string' &&
          VALID_QUOTE_CATEGORIES.includes(q.category as QuoteCategory)
        ) {
          validQuote = {
            id: typeof q.id === 'string' ? q.id : undefined,
            text: q.text.trim(),
            author: q.author.trim(),
            category: q.category as QuoteCategory,
          };
        }
      }

      results.push({
        id: candidate.id,
        message: candidate.message,
        quote: validQuote,
        unlockDate: candidate.unlockDate,
        createdAt: candidate.createdAt,
        isOpened: Boolean(candidate.isOpened),
        isRead: Boolean(candidate.isRead),
        openedAt:
          typeof candidate.openedAt === 'string'
            ? candidate.openedAt
            : undefined,
      });
    }

    return results;
  } catch {
    return [];
  }
}

export function saveTimeCapsules(capsules: TimeCapsule[]): boolean {
  return safeWriteStorage(STORAGE_KEYS.capsules, JSON.stringify(capsules));
}

const PUZZLE_MODES: PuzzleMode[] = [
  'fill-blanks',
  'guess-author',
  'arrange-words',
  'quiz',
];

export function getDefaultPuzzleStats(): PuzzleStats {
  return {
    gamesPlayed: 0,
    bestScore: 0,
    totalScore: 0,
    totalCorrect: 0,
    bestScoreByMode: {
      'fill-blanks': 0,
      'guess-author': 0,
      'arrange-words': 0,
      quiz: 0,
    },
    gamesPlayedByMode: {
      'fill-blanks': 0,
      'guess-author': 0,
      'arrange-words': 0,
      quiz: 0,
    },
  };
}

export function loadPuzzleStats(): PuzzleStats {
  const empty = getDefaultPuzzleStats();
  const raw = safeReadStorage(STORAGE_KEYS.puzzleStats);
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return empty;
    const candidate = parsed as Partial<PuzzleStats>;

    const safeNonNeg = (val: unknown): number =>
      typeof val === 'number' && Number.isFinite(val) && val >= 0
        ? Math.floor(val)
        : 0;

    const bestScoreByMode = { ...empty.bestScoreByMode };
    const gamesPlayedByMode = { ...empty.gamesPlayedByMode };

    for (const mode of PUZZLE_MODES) {
      if (candidate.bestScoreByMode && typeof candidate.bestScoreByMode === 'object') {
        bestScoreByMode[mode] = safeNonNeg(candidate.bestScoreByMode[mode]);
      }
      if (candidate.gamesPlayedByMode && typeof candidate.gamesPlayedByMode === 'object') {
        gamesPlayedByMode[mode] = safeNonNeg(candidate.gamesPlayedByMode[mode]);
      }
    }

    return {
      gamesPlayed: safeNonNeg(candidate.gamesPlayed),
      bestScore: safeNonNeg(candidate.bestScore),
      totalScore: safeNonNeg(candidate.totalScore),
      totalCorrect: safeNonNeg(candidate.totalCorrect),
      bestScoreByMode,
      gamesPlayedByMode,
    };
  } catch {
    return empty;
  }
}

export function savePuzzleStats(stats: PuzzleStats): boolean {
  return safeWriteStorage(STORAGE_KEYS.puzzleStats, JSON.stringify(stats));
}

const VALID_SCRAPBOOK_PAPERS: ScrapbookPaperTexture[] = [
  'cream-linen',
  'blush-dot',
  'lavender-grid',
  'sage-kraft',
  'sky-cloud',
  'midnight-ink',
];

export function loadScrapbookPages(): ScrapbookPage[] {
  const raw = safeReadStorage(STORAGE_KEYS.scrapbook);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const results: ScrapbookPage[] = [];

    for (const item of parsed) {
      if (typeof item !== 'object' || item === null) continue;
      const candidate = item as Partial<ScrapbookPage>;
      if (
        typeof candidate.id !== 'string' ||
        candidate.id.length === 0 ||
        typeof candidate.title !== 'string'
      ) {
        continue;
      }

      const background: ScrapbookPaperTexture =
        typeof candidate.background === 'string' &&
        VALID_SCRAPBOOK_PAPERS.includes(
          candidate.background as ScrapbookPaperTexture
        )
          ? (candidate.background as ScrapbookPaperTexture)
          : 'cream-linen';

      const elements: ScrapbookElement[] = Array.isArray(candidate.elements)
        ? candidate.elements.filter((el): el is ScrapbookElement => {
            if (typeof el !== 'object' || el === null) return false;
            const e = el as Partial<ScrapbookElement>;
            return (
              typeof e.id === 'string' &&
              e.id.length > 0 &&
              (e.type === 'quote' ||
                e.type === 'note' ||
                e.type === 'image' ||
                e.type === 'sticker') &&
              typeof e.x === 'number' &&
              Number.isFinite(e.x) &&
              typeof e.y === 'number' &&
              Number.isFinite(e.y)
            );
          })
        : [];

      const nowIso = new Date().toISOString();
      results.push({
        id: candidate.id,
        title: candidate.title.trim() || 'Untitled Scrapbook',
        background,
        elements,
        createdAt:
          typeof candidate.createdAt === 'string' ? candidate.createdAt : nowIso,
        updatedAt:
          typeof candidate.updatedAt === 'string' ? candidate.updatedAt : nowIso,
      });
    }

    return results;
  } catch {
    return [];
  }
}

export function saveScrapbookPages(pages: ScrapbookPage[]): boolean {
  return safeWriteStorage(STORAGE_KEYS.scrapbook, JSON.stringify(pages));
}

const VALID_MATCHMAKER_TOPICS: MatchmakerTopic[] = [
  'Motivation',
  'Life',
  'Success',
  'Confidence',
  'Happiness',
  'Wisdom',
  'Discipline',
  'Creativity',
  'Friendship',
  'Career',
  'Study',
  'Personal Growth',
];

const VALID_MATCHMAKER_STYLES: MatchmakerStyle[] = [
  'Short',
  'Deep',
  'Calm',
  'Powerful',
  'Funny',
  'Philosophical',
  'Practical',
];

const VALID_MATCHMAKER_GOALS: MatchmakerGoal[] = [
  'Study Better',
  'Build Confidence',
  'Stay Consistent',
  'Career Growth',
  'Find Peace',
  'Improve Discipline',
  'Explore',
];

export function getDefaultMatchmakerPreferences(): MatchmakerPreferences {
  return {
    topics: [],
    styles: [],
    goal: 'Explore',
    hasCompletedSetup: false,
    skippedSetup: false,
    updatedAt: new Date().toISOString(),
  };
}

export function loadMatchmakerPreferences(): MatchmakerPreferences {
  const empty = getDefaultMatchmakerPreferences();
  const raw = safeReadStorage(STORAGE_KEYS.matchmakerPrefs);
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return empty;
    const candidate = parsed as Partial<MatchmakerPreferences>;

    const topics = Array.isArray(candidate.topics)
      ? candidate.topics.filter((t): t is MatchmakerTopic =>
          VALID_MATCHMAKER_TOPICS.includes(t as MatchmakerTopic)
        )
      : [];

    const styles = Array.isArray(candidate.styles)
      ? candidate.styles.filter((s): s is MatchmakerStyle =>
          VALID_MATCHMAKER_STYLES.includes(s as MatchmakerStyle)
        )
      : [];

    const goal =
      typeof candidate.goal === 'string' &&
      VALID_MATCHMAKER_GOALS.includes(candidate.goal as MatchmakerGoal)
        ? (candidate.goal as MatchmakerGoal)
        : 'Explore';

    return {
      topics,
      styles,
      goal,
      hasCompletedSetup: Boolean(candidate.hasCompletedSetup),
      skippedSetup: Boolean(candidate.skippedSetup),
      updatedAt:
        typeof candidate.updatedAt === 'string'
          ? candidate.updatedAt
          : empty.updatedAt,
    };
  } catch {
    return empty;
  }
}

export function saveMatchmakerPreferences(
  prefs: MatchmakerPreferences
): boolean {
  return safeWriteStorage(STORAGE_KEYS.matchmakerPrefs, JSON.stringify(prefs));
}

const VALID_GOAL_CATEGORIES: GoalCategory[] = [
  'Education',
  'Career',
  'Fitness',
  'Personal Growth',
  'Creativity',
  'Habits',
  'Other',
];

export function loadGoals(): PersonalGoal[] {
  const raw = safeReadStorage(STORAGE_KEYS.goals);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const nowIso = new Date().toISOString();
    const fallbackToday = getLocalDateKey();
    const results: PersonalGoal[] = [];

    for (const item of parsed) {
      if (typeof item !== 'object' || item === null) continue;
      const candidate = item as Partial<PersonalGoal>;
      if (
        typeof candidate.id !== 'string' ||
        candidate.id.length === 0 ||
        typeof candidate.title !== 'string' ||
        candidate.title.trim().length === 0
      ) {
        continue;
      }

      const category =
        typeof candidate.category === 'string' &&
        VALID_GOAL_CATEGORIES.includes(candidate.category as GoalCategory)
          ? (candidate.category as GoalCategory)
          : 'Personal Growth';

      const startDate =
        typeof candidate.startDate === 'string' &&
        parseDateKeyUtcMs(candidate.startDate) !== null
          ? candidate.startDate
          : fallbackToday;

      const targetDate =
        typeof candidate.targetDate === 'string' &&
        parseDateKeyUtcMs(candidate.targetDate) !== null
          ? candidate.targetDate
          : '';

      let validQuote: JournalQuoteSnapshot | null = null;
      if (candidate.quote && typeof candidate.quote === 'object') {
        const q = candidate.quote;
        if (
          typeof q.text === 'string' &&
          q.text.trim().length > 0 &&
          typeof q.author === 'string' &&
          q.author.trim().length > 0 &&
          typeof q.category === 'string' &&
          VALID_QUOTE_CATEGORIES.includes(q.category as QuoteCategory)
        ) {
          validQuote = {
            id: typeof q.id === 'string' ? q.id : undefined,
            text: q.text.trim(),
            author: q.author.trim(),
            category: q.category as QuoteCategory,
          };
        }
      }

      const milestones: GoalMilestone[] = [];
      if (Array.isArray(candidate.milestones)) {
        for (const ms of candidate.milestones) {
          if (typeof ms !== 'object' || ms === null) continue;
          const m = ms as Partial<GoalMilestone>;
          if (
            typeof m.id !== 'string' ||
            m.id.length === 0 ||
            typeof m.title !== 'string' ||
            m.title.trim().length === 0
          ) {
            continue;
          }
          milestones.push({
            id: m.id,
            title: m.title.trim(),
            completed: Boolean(m.completed),
            createdAt: typeof m.createdAt === 'string' ? m.createdAt : nowIso,
          });
        }
      }

      const rawManual =
        typeof candidate.manualProgress === 'number' &&
        Number.isFinite(candidate.manualProgress)
          ? Math.max(0, Math.min(100, Math.round(candidate.manualProgress)))
          : 0;

      const isCompleted = Boolean(candidate.isCompleted);

      results.push({
        id: candidate.id,
        title: candidate.title.trim(),
        description:
          typeof candidate.description === 'string'
            ? candidate.description.trim()
            : '',
        category,
        startDate,
        targetDate,
        quote: validQuote,
        milestones,
        manualProgress: isCompleted ? 100 : rawManual,
        isCompleted,
        completedAt:
          isCompleted && typeof candidate.completedAt === 'string'
            ? candidate.completedAt
            : undefined,
        createdAt:
          typeof candidate.createdAt === 'string' ? candidate.createdAt : nowIso,
        updatedAt:
          typeof candidate.updatedAt === 'string' ? candidate.updatedAt : nowIso,
      });
    }

    return results;
  } catch {
    return [];
  }
}

export function saveGoals(goals: PersonalGoal[]): boolean {
  return safeWriteStorage(STORAGE_KEYS.goals, JSON.stringify(goals));
}

export function loadThenVsNowComparisons(): ThenVsNowComparison[] {
  const raw = safeReadStorage(STORAGE_KEYS.thenVsNow);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const results: ThenVsNowComparison[] = [];
    for (const item of parsed) {
      if (typeof item !== 'object' || item === null) continue;
      const c = item as Partial<ThenVsNowComparison>;
      if (
        typeof c.id !== 'string' ||
        typeof c.sourceEntryId !== 'string' ||
        typeof c.newReflection !== 'string' ||
        !c.newReflection.trim()
      ) {
        continue;
      }
      results.push({
        id: c.id,
        sourceEntryId: c.sourceEntryId,
        quoteText: typeof c.quoteText === 'string' ? c.quoteText : '',
        quoteAuthor: typeof c.quoteAuthor === 'string' ? c.quoteAuthor : '',
        oldReflection: typeof c.oldReflection === 'string' ? c.oldReflection : '',
        oldDate: typeof c.oldDate === 'string' ? c.oldDate : new Date().toISOString(),
        oldMood: VALID_MOODS.includes(c.oldMood as MoodType)
          ? (c.oldMood as MoodType)
          : 'Peaceful',
        newReflection: c.newReflection.trim(),
        newMood: VALID_MOODS.includes(c.newMood as MoodType)
          ? (c.newMood as MoodType)
          : 'Peaceful',
        updatedAt:
          typeof c.updatedAt === 'string' ? c.updatedAt : new Date().toISOString(),
      });
    }
    return results;
  } catch {
    return [];
  }
}

export function saveThenVsNowComparisons(
  items: ThenVsNowComparison[]
): boolean {
  return safeWriteStorage(STORAGE_KEYS.thenVsNow, JSON.stringify(items));
}

const VALID_COLOR_MOODS: ColorEmotionMood[] = [
  'Peace',
  'Happiness',
  'Courage',
  'Sadness',
  'Ambition',
  'Love',
  'Hope',
  'Confidence',
];

const VALID_ARTWORK_PATTERNS: ArtworkPatternStyle[] = [
  'waves',
  'orbs',
  'constellation',
  'horizon',
];

export function loadSavedColorArtworks(): SavedColorArtwork[] {
  const raw = safeReadStorage(STORAGE_KEYS.colorArtworks);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const results: SavedColorArtwork[] = [];
    for (const item of parsed) {
      if (typeof item !== 'object' || item === null) continue;
      const a = item as Partial<SavedColorArtwork>;
      if (typeof a.id !== 'string' || typeof a.quoteText !== 'string') continue;
      results.push({
        id: a.id,
        quoteText: a.quoteText,
        quoteAuthor: typeof a.quoteAuthor === 'string' ? a.quoteAuthor : 'Unknown',
        mood: VALID_COLOR_MOODS.includes(a.mood as ColorEmotionMood)
          ? (a.mood as ColorEmotionMood)
          : 'Peace',
        paletteIndex:
          typeof a.paletteIndex === 'number' && a.paletteIndex >= 0
            ? Math.floor(a.paletteIndex)
            : 0,
        pattern: VALID_ARTWORK_PATTERNS.includes(
          a.pattern as ArtworkPatternStyle
        )
          ? (a.pattern as ArtworkPatternStyle)
          : 'waves',
        createdAt:
          typeof a.createdAt === 'string' ? a.createdAt : new Date().toISOString(),
      });
    }
    return results;
  } catch {
    return [];
  }
}

export function saveSavedColorArtworks(items: SavedColorArtwork[]): boolean {
  return safeWriteStorage(STORAGE_KEYS.colorArtworks, JSON.stringify(items));
}

export function loadJourney30State(): Journey30State {
  const empty: Journey30State = {
    completedDays: [],
    notesByDay: {},
    lastCompletedDate: null,
    streakDays: 0,
  };
  const raw = safeReadStorage(STORAGE_KEYS.journey30);
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return empty;
    const c = parsed as Partial<Journey30State>;
    const completedDays = Array.isArray(c.completedDays)
      ? Array.from(
          new Set(
            c.completedDays.filter(
              (d): d is number => typeof d === 'number' && d >= 1 && d <= 30
            )
          )
        ).sort((a, b) => a - b)
      : [];
    const notesByDay: Record<number, string> = {};
    if (c.notesByDay && typeof c.notesByDay === 'object') {
      for (const [k, v] of Object.entries(c.notesByDay)) {
        const dayNum = Number(k);
        if (dayNum >= 1 && dayNum <= 30 && typeof v === 'string') {
          notesByDay[dayNum] = v;
        }
      }
    }
    return {
      completedDays,
      notesByDay,
      lastCompletedDate:
        typeof c.lastCompletedDate === 'string' ? c.lastCompletedDate : null,
      streakDays:
        typeof c.streakDays === 'number' && c.streakDays >= 0
          ? Math.floor(c.streakDays)
          : completedDays.length,
    };
  } catch {
    return empty;
  }
}

export function saveJourney30State(state: Journey30State): boolean {
  return safeWriteStorage(STORAGE_KEYS.journey30, JSON.stringify(state));
}

const VALID_SECRET_THEMES: SecretMessageThemeId[] = [
  'velvet-lavender',
  'warm-parchment',
  'midnight-gold',
  'rose-dusk',
];

export function loadSecretMessages(): SecretMessagePayload[] {
  const raw = safeReadStorage(STORAGE_KEYS.secretMessages);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const results: SecretMessagePayload[] = [];
    for (const item of parsed) {
      if (typeof item !== 'object' || item === null) continue;
      const m = item as Partial<SecretMessagePayload>;
      if (
        typeof m.id !== 'string' ||
        typeof m.quoteText !== 'string' ||
        typeof m.personalMessage !== 'string'
      ) {
        continue;
      }
      results.push({
        id: m.id,
        quoteText: m.quoteText,
        quoteAuthor: typeof m.quoteAuthor === 'string' ? m.quoteAuthor : 'Unknown',
        quoteCategory: VALID_QUOTE_CATEGORIES.includes(
          m.quoteCategory as QuoteCategory
        )
          ? (m.quoteCategory as QuoteCategory)
          : 'Wisdom',
        personalMessage: m.personalMessage,
        senderName: typeof m.senderName === 'string' ? m.senderName : 'A friend',
        themeId: VALID_SECRET_THEMES.includes(m.themeId as SecretMessageThemeId)
          ? (m.themeId as SecretMessageThemeId)
          : 'velvet-lavender',
        createdAt:
          typeof m.createdAt === 'string' ? m.createdAt : new Date().toISOString(),
      });
    }
    return results;
  } catch {
    return [];
  }
}

export function saveSecretMessages(items: SecretMessagePayload[]): boolean {
  return safeWriteStorage(STORAGE_KEYS.secretMessages, JSON.stringify(items));
}

export function loadQuoteRemixes(): QuoteRemixItem[] {
  const raw = safeReadStorage(STORAGE_KEYS.remixes);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is QuoteRemixItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as QuoteRemixItem).id === 'string' &&
        typeof (item as QuoteRemixItem).text === 'string'
    );
  } catch {
    return [];
  }
}

export function saveQuoteRemixes(items: QuoteRemixItem[]): boolean {
  return safeWriteStorage(STORAGE_KEYS.remixes, JSON.stringify(items));
}

export function loadSwipeDiscoveryState(): SwipeDiscoveryState {
  const empty: SwipeDiscoveryState = {
    savedIds: [],
    skippedIds: [],
    totalSwiped: 0,
  };
  const raw = safeReadStorage(STORAGE_KEYS.swipeDiscovery);
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return empty;
    const c = parsed as Partial<SwipeDiscoveryState>;
    return {
      savedIds: Array.isArray(c.savedIds)
        ? c.savedIds.filter((s): s is string => typeof s === 'string')
        : [],
      skippedIds: Array.isArray(c.skippedIds)
        ? c.skippedIds.filter((s): s is string => typeof s === 'string')
        : [],
      totalSwiped:
        typeof c.totalSwiped === 'number' && c.totalSwiped >= 0
          ? Math.floor(c.totalSwiped)
          : 0,
    };
  } catch {
    return empty;
  }
}

export function saveSwipeDiscoveryState(state: SwipeDiscoveryState): boolean {
  return safeWriteStorage(STORAGE_KEYS.swipeDiscovery, JSON.stringify(state));
}

export function loadExperienceStats(): ExperienceStats {
  const empty: ExperienceStats = {
    fortunesOpened: 0,
    blindRevealsCount: 0,
    storiesCompleted: 0,
  };
  const raw = safeReadStorage(STORAGE_KEYS.experienceStats);
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return empty;
    const c = parsed as Partial<ExperienceStats>;
    return {
      fortunesOpened:
        typeof c.fortunesOpened === 'number' && c.fortunesOpened >= 0
          ? Math.floor(c.fortunesOpened)
          : 0,
      blindRevealsCount:
        typeof c.blindRevealsCount === 'number' && c.blindRevealsCount >= 0
          ? Math.floor(c.blindRevealsCount)
          : 0,
      storiesCompleted:
        typeof c.storiesCompleted === 'number' && c.storiesCompleted >= 0
          ? Math.floor(c.storiesCompleted)
          : 0,
    };
  } catch {
    return empty;
  }
}

export function saveExperienceStats(stats: ExperienceStats): boolean {
  return safeWriteStorage(STORAGE_KEYS.experienceStats, JSON.stringify(stats));
}

