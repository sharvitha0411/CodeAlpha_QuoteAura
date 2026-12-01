export type QuoteCategory =
  | 'Motivation'
  | 'Success'
  | 'Life'
  | 'Happiness'
  | 'Confidence'
  | 'Wisdom'
  | 'Technology';

export type CategoryFilter = 'All' | QuoteCategory;

export type MoodType =
  | 'Happy'
  | 'Sad'
  | 'Stressed'
  | 'Confused'
  | 'Confident'
  | 'Tired'
  | 'Motivated'
  | 'Peaceful';

export interface Quote {
  id: string;
  text: string;
  author: string;
  category: QuoteCategory;
  isCustom?: boolean;
  createdAt?: string;
}

export interface HistoryEntry {
  quoteId: string;
  viewedAt: string;
}

export type ViewMode =
  | 'discover'
  | 'daily'
  | 'favorites'
  | 'history'
  | 'journal'
  | 'mood-calendar'
  | 'poster-studio'
  | 'achievements'
  | 'capsules'
  | 'compass'
  | 'puzzle'
  | 'scrapbook'
  | 'matchmaker'
  | 'goals'
  | 'mood-quotes'
  | 'daily-challenge'
  | 'streak'
  | 'feature-hub'
  | 'galaxy'
  | 'fortune-box'
  | 'then-vs-now'
  | 'swipe-discovery'
  | 'choose-story'
  | 'collectibles'
  | 'cultures'
  | 'soundscape'
  | 'color-emotion'
  | 'journey-30'
  | 'secret-message'
  | 'blind-reveal'
  | 'inspiration-dna'
  | 'time-travel'
  | 'quote-remix'
  | 'more';

export type ThemeMode = 'light' | 'dark';

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
}

export type ChallengeTheme =
  | 'Positive Thinking'
  | 'Personal Growth'
  | 'Self-Reflection';

export interface DailyChallenge {
  id: string;
  prompt: string;
  theme: ChallengeTheme;
}

export interface ChallengeCompletion {
  dateKey: string;
  challengeId: string;
  completed: boolean;
}

export interface JournalQuoteSnapshot {
  id?: string;
  text: string;
  author: string;
  category: QuoteCategory;
}

export interface JournalEntry {
  id: string;
  reflection: string;
  mood: MoodType;
  quote: JournalQuoteSnapshot | null;
  entryDate: string;
  createdAt: string;
  updatedAt?: string;
}

export type CalendarMoodType =
  | 'Happy'
  | 'Peaceful'
  | 'Motivated'
  | 'Sad'
  | 'Stressed'
  | 'Tired'
  | 'Confident'
  | 'Grateful';

export interface MoodCalendarEntry {
  dateKey: string;
  mood: CalendarMoodType;
  note: string;
  updatedAt: string;
}

export type PosterFontStyle = 'editorial' | 'italic' | 'modern' | 'classic';
export type PosterAlignment = 'left' | 'center' | 'right';
export type PosterDecoration =
  | 'none'
  | 'stars'
  | 'leaves'
  | 'sparkles'
  | 'shapes';
export type PosterBackgroundType = 'gradient' | 'solid';

export interface PosterTemplate {
  id: string;
  name: string;
  type: PosterBackgroundType;
  bgStart: string;
  bgEnd: string;
  textColor: string;
  accentColor: string;
}

export interface PosterDesignConfig {
  templateId: string;
  backgroundType: PosterBackgroundType;
  bgStart: string;
  bgEnd: string;
  textColor: string;
  accentColor: string;
  fontStyle: PosterFontStyle;
  alignment: PosterAlignment;
  decoration: PosterDecoration;
}

export type AchievementCategory =
  | 'Discovery'
  | 'Curation'
  | 'Consistency'
  | 'Reflection'
  | 'Growth'
  | 'Mindfulness'
  | 'Creativity';

export interface AchievementProgressSnapshot {
  quotesViewedCount: number;
  favoritesCount: number;
  bestStreak: number;
  journalCount: number;
  challengesCompletedCount: number;
  moodsRecordedCount: number;
  postersCreatedCount: number;
}

export interface AchievementState {
  unlockedAtById: Record<string, string>;
  completedChallengeDates: string[];
  postersCreatedCount: number;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  target: number;
  unitLabel: string;
  getProgress: (snapshot: AchievementProgressSnapshot) => number;
}

export interface UnlockedAchievementNotice {
  achievement: AchievementDefinition;
  unlockedAt: string;
}

export interface TimeCapsule {
  id: string;
  message: string;
  quote: JournalQuoteSnapshot | null;
  unlockDate: string; // YYYY-MM-DD local calendar date
  createdAt: string; // ISO timestamp
  isOpened: boolean;
  isRead: boolean;
  openedAt?: string;
}

export type CompassTopicId =
  | 'study'
  | 'career'
  | 'confidence'
  | 'relationships'
  | 'motivation'
  | 'stress'
  | 'growth'
  | 'discipline';

export interface CompassRecommendation {
  quote: Quote;
  fitReason: string;
}

export interface CompassGuidance {
  topicId: CompassTopicId;
  topicLabel: string;
  bearingLabel: string;
  bearingDegrees: number;
  encouragement: string;
  recommendations: CompassRecommendation[];
  reflectionQuestion: string;
  practicalAction: string;
  matchedQuery: string;
}

export type PuzzleMode =
  | 'fill-blanks'
  | 'guess-author'
  | 'arrange-words'
  | 'quiz';

export type PuzzleDifficulty = 'easy' | 'medium' | 'hard';

export interface PuzzleStats {
  gamesPlayed: number;
  bestScore: number;
  totalScore: number;
  totalCorrect: number;
  bestScoreByMode: Record<PuzzleMode, number>;
  gamesPlayedByMode: Record<PuzzleMode, number>;
}

export type ScrapbookPaperTexture =
  | 'cream-linen'
  | 'blush-dot'
  | 'lavender-grid'
  | 'sage-kraft'
  | 'sky-cloud'
  | 'midnight-ink';

export type ScrapbookTextStyle =
  | 'editorial'
  | 'handwritten'
  | 'clean'
  | 'typewriter';

export type ScrapbookStickerKind =
  | 'star'
  | 'heart'
  | 'flower'
  | 'cloud'
  | 'sparkle'
  | 'tape'
  | 'moon'
  | 'ribbon';

export type ScrapbookElementType = 'quote' | 'note' | 'image' | 'sticker';

export interface ScrapbookElement {
  id: string;
  type: ScrapbookElementType;
  x: number; // percentage 0..100 (center X)
  y: number; // percentage 0..100 (center Y)
  rotation: number; // degrees (-12..12)
  textStyle?: ScrapbookTextStyle;
  quoteText?: string;
  quoteAuthor?: string;
  noteText?: string;
  noteTone?: 'butter' | 'blush' | 'lavender' | 'sage';
  imageId?: string;
  imageCaption?: string;
  stickerKind?: ScrapbookStickerKind;
  stickerColor?: string;
  stickerSize?: 'sm' | 'md' | 'lg';
}

export interface ScrapbookPage {
  id: string;
  title: string;
  background: ScrapbookPaperTexture;
  elements: ScrapbookElement[];
  createdAt: string;
  updatedAt: string;
}

export type MatchmakerTopic =
  | 'Motivation'
  | 'Life'
  | 'Success'
  | 'Confidence'
  | 'Happiness'
  | 'Wisdom'
  | 'Discipline'
  | 'Creativity'
  | 'Friendship'
  | 'Career'
  | 'Study'
  | 'Personal Growth';

export type MatchmakerStyle =
  | 'Short'
  | 'Deep'
  | 'Calm'
  | 'Powerful'
  | 'Funny'
  | 'Philosophical'
  | 'Practical';

export type MatchmakerGoal =
  | 'Study Better'
  | 'Build Confidence'
  | 'Stay Consistent'
  | 'Career Growth'
  | 'Find Peace'
  | 'Improve Discipline'
  | 'Explore';

export interface MatchmakerPreferences {
  topics: MatchmakerTopic[];
  styles: MatchmakerStyle[];
  goal: MatchmakerGoal;
  hasCompletedSetup: boolean;
  skippedSetup: boolean;
  updatedAt: string;
}

export interface MatchmakerRecommendation {
  quote: Quote;
  reason: string;
  matchTag: string;
  isDiscoveryPick?: boolean;
}

export type GoalCategory =
  | 'Education'
  | 'Career'
  | 'Fitness'
  | 'Personal Growth'
  | 'Creativity'
  | 'Habits'
  | 'Other';

export interface GoalMilestone {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface PersonalGoal {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  startDate: string; // YYYY-MM-DD local date
  targetDate: string; // YYYY-MM-DD local date or ''
  quote: JournalQuoteSnapshot | null;
  milestones: GoalMilestone[];
  manualProgress: number; // 0..100 used when milestones array is empty
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ThenVsNowComparison {
  id: string;
  sourceEntryId: string;
  quoteText: string;
  quoteAuthor: string;
  oldReflection: string;
  oldDate: string;
  oldMood: MoodType;
  newReflection: string;
  newMood: MoodType;
  updatedAt: string;
}

export type ColorEmotionMood =
  | 'Peace'
  | 'Happiness'
  | 'Courage'
  | 'Sadness'
  | 'Ambition'
  | 'Love'
  | 'Hope'
  | 'Confidence';

export type ArtworkPatternStyle = 'waves' | 'orbs' | 'constellation' | 'horizon';

export interface SavedColorArtwork {
  id: string;
  quoteText: string;
  quoteAuthor: string;
  mood: ColorEmotionMood;
  paletteIndex: number;
  pattern: ArtworkPatternStyle;
  createdAt: string;
}

export interface Journey30State {
  completedDays: number[];
  notesByDay: Record<number, string>;
  lastCompletedDate: string | null;
  streakDays: number;
}

export type SecretMessageThemeId =
  | 'velvet-lavender'
  | 'warm-parchment'
  | 'midnight-gold'
  | 'rose-dusk';

export interface SecretMessagePayload {
  id: string;
  quoteText: string;
  quoteAuthor: string;
  quoteCategory: QuoteCategory;
  personalMessage: string;
  senderName: string;
  themeId: SecretMessageThemeId;
  createdAt: string;
}

export interface QuoteRemixItem {
  id: string;
  text: string;
  authorLabel: string;
  themeId: string;
  createdAt: string;
}

export interface SwipeDiscoveryState {
  savedIds: string[];
  skippedIds: string[];
  totalSwiped: number;
}

export type CollectibleRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export interface ExperienceStats {
  fortunesOpened: number;
  blindRevealsCount: number;
  storiesCompleted: number;
}

