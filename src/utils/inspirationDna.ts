import {
  AchievementState,
  HistoryEntry,
  JournalEntry,
  Journey30State,
  MoodCalendarEntry,
  PersonalGoal,
  Quote,
  SwipeDiscoveryState,
} from '../types/quote';

export interface InspirationDnaDimension {
  key:
    | 'Courage'
    | 'Curiosity'
    | 'Resilience'
    | 'Peace'
    | 'Ambition'
    | 'Creativity'
    | 'Compassion';
  score: number; // 0..100
  reason: string;
  accentHex: string;
}

export interface InspirationDnaProfile {
  hasEnoughData: boolean;
  totalSignals: number;
  archetypeTitle: string;
  archetypeSummary: string;
  dimensions: InspirationDnaDimension[];
  topStrengths: InspirationDnaDimension[];
}

export function computeInspirationDna(input: {
  favoriteQuotes: Quote[];
  journalEntries: JournalEntry[];
  moodCalendarEntries: Record<string, MoodCalendarEntry>;
  historyEntries: HistoryEntry[];
  goals: PersonalGoal[];
  achievementState: AchievementState;
  journey30: Journey30State;
  swipeDiscovery: SwipeDiscoveryState;
  remixesCount: number;
  artworksCount: number;
  scrapbookPagesCount: number;
  puzzleGamesPlayed: number;
  streakBest: number;
}): InspirationDnaProfile {
  const totalSignals =
    input.favoriteQuotes.length +
    input.journalEntries.length +
    Object.keys(input.moodCalendarEntries).length +
    input.goals.length +
    input.journey30.completedDays.length +
    input.swipeDiscovery.totalSwiped +
    input.remixesCount +
    input.artworksCount +
    input.puzzleGamesPlayed +
    Math.max(0, input.historyEntries.length - 1);

  const favCatCount = (cat: Quote['category']) =>
    input.favoriteQuotes.filter((q) => q.category === cat).length;

  const calmJournalCount = input.journalEntries.filter(
    (j) => j.mood === 'Peaceful' || j.mood === 'Happy' || j.mood === 'Tired'
  ).length;
  const calmCalendarCount = Object.values(input.moodCalendarEntries).filter(
    (m) => m.mood === 'Peaceful' || m.mood === 'Grateful' || m.mood === 'Happy'
  ).length;

  const completedGoalsCount = input.goals.filter((g) => g.isCompleted).length;
  const activeGoalsCount = input.goals.length;

  const clamp = (n: number) => Math.max(12, Math.min(100, Math.round(n)));

  const courageRaw =
    18 +
    favCatCount('Confidence') * 12 +
    favCatCount('Motivation') * 6 +
    input.journalEntries.filter((j) => j.mood === 'Confident').length * 10 +
    activeGoalsCount * 8;

  const curiosityRaw =
    18 +
    Math.min(40, input.historyEntries.length * 2.5) +
    input.puzzleGamesPlayed * 10 +
    Math.min(25, input.swipeDiscovery.totalSwiped * 2.5) +
    favCatCount('Wisdom') * 8;

  const resilienceRaw =
    18 +
    input.streakBest * 7 +
    input.journey30.completedDays.length * 4 +
    input.achievementState.completedChallengeDates.length * 7 +
    completedGoalsCount * 14;

  const peaceRaw =
    18 +
    calmJournalCount * 11 +
    calmCalendarCount * 9 +
    favCatCount('Life') * 8 +
    favCatCount('Happiness') * 6;

  const ambitionRaw =
    18 +
    favCatCount('Success') * 12 +
    favCatCount('Motivation') * 7 +
    activeGoalsCount * 12 +
    completedGoalsCount * 15;

  const creativityRaw =
    18 +
    input.remixesCount * 16 +
    input.artworksCount * 16 +
    input.achievementState.postersCreatedCount * 12 +
    Math.max(0, input.scrapbookPagesCount - 1) * 14 +
    favCatCount('Technology') * 6;

  const compassionRaw =
    18 +
    input.journalEntries.length * 8 +
    Object.values(input.moodCalendarEntries).filter((m) => m.mood === 'Grateful')
      .length *
      14 +
    favCatCount('Happiness') * 9 +
    favCatCount('Life') * 7;

  const dimensions: InspirationDnaDimension[] = [
    {
      key: 'Courage',
      score: clamp(courageRaw),
      accentHex: '#e98b6b',
      reason: `Shaped by ${favCatCount('Confidence')} Confidence favorites & ${activeGoalsCount} personal goals.`,
    },
    {
      key: 'Curiosity',
      score: clamp(curiosityRaw),
      accentHex: '#6d5bd0',
      reason: `Driven by ${input.historyEntries.length} quotes explored, ${input.swipeDiscovery.totalSwiped} swipes & ${input.puzzleGamesPlayed} puzzles.`,
    },
    {
      key: 'Resilience',
      score: clamp(resilienceRaw),
      accentHex: '#4f9d76',
      reason: `Built from a ${input.streakBest}-day streak, ${input.journey30.completedDays.length} journey days & ${input.achievementState.completedChallengeDates.length} challenges.`,
    },
    {
      key: 'Peace',
      score: clamp(peaceRaw),
      accentHex: '#67a4c9',
      reason: `Reflected in ${calmJournalCount + calmCalendarCount} calm/grateful logs & ${favCatCount('Life')} Life favorites.`,
    },
    {
      key: 'Ambition',
      score: clamp(ambitionRaw),
      accentHex: '#d49a3a',
      reason: `Fueled by ${favCatCount('Success')} Success favorites & ${completedGoalsCount}/${activeGoalsCount} goals completed.`,
    },
    {
      key: 'Creativity',
      score: clamp(creativityRaw),
      accentHex: '#b36ae2',
      reason: `Crafted through ${input.remixesCount} remixes, ${input.artworksCount} color artworks & ${input.achievementState.postersCreatedCount} posters.`,
    },
    {
      key: 'Compassion',
      score: clamp(compassionRaw),
      accentHex: '#d8708d',
      reason: `Rooted in ${input.journalEntries.length} personal reflections & ${favCatCount('Happiness')} Happiness favorites.`,
    },
  ];

  const sorted = [...dimensions].sort((a, b) => b.score - a.score);
  const top1 = sorted[0];
  const top2 = sorted[1];

  const archetypeTitle =
    totalSignals < 3
      ? 'Emerging Explorer'
      : `${top1.key}-${top2.key} Thinker`;

  const archetypeSummary =
    totalSignals < 3
      ? 'Save a few favorites, write a reflection, or try interactive activities to reveal a richer portrait of your inspiration profile.'
      : `Your QuoteAura footprint stands out most in ${top1.key} (${top1.score}%) and ${top2.key} (${top2.score}%), blending steady ${top1.key.toLowerCase()} with thoughtful ${top2.key.toLowerCase()}.`;

  return {
    hasEnoughData: totalSignals >= 3,
    totalSignals,
    archetypeTitle,
    archetypeSummary,
    dimensions,
    topStrengths: sorted.slice(0, 3),
  };
}
