import {
  AchievementDefinition,
  AchievementProgressSnapshot,
  AchievementState,
} from '../types/quote';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-inspiration',
    title: 'First Inspiration',
    description: 'View your first quote.',
    category: 'Discovery',
    target: 1,
    unitLabel: 'quote viewed',
    getProgress: (s) => s.quotesViewedCount,
  },
  {
    id: 'quote-collector',
    title: 'Quote Collector',
    description: 'Save 10 favorite quotes.',
    category: 'Curation',
    target: 10,
    unitLabel: 'favorites',
    getProgress: (s) => s.favoritesCount,
  },
  {
    id: 'quote-enthusiast',
    title: 'Quote Enthusiast',
    description: 'Save 25 favorite quotes.',
    category: 'Curation',
    target: 25,
    unitLabel: 'favorites',
    getProgress: (s) => s.favoritesCount,
  },
  {
    id: 'daily-reader',
    title: 'Daily Reader',
    description: 'View quotes on 3 consecutive days.',
    category: 'Consistency',
    target: 3,
    unitLabel: 'day streak',
    getProgress: (s) => s.bestStreak,
  },
  {
    id: 'consistency-champion',
    title: 'Consistency Champion',
    description: 'Reach a 7-day streak.',
    category: 'Consistency',
    target: 7,
    unitLabel: 'day streak',
    getProgress: (s) => s.bestStreak,
  },
  {
    id: 'inspiration-master',
    title: 'Inspiration Master',
    description: 'Reach a 30-day streak.',
    category: 'Consistency',
    target: 30,
    unitLabel: 'day streak',
    getProgress: (s) => s.bestStreak,
  },
  {
    id: 'reflection-starter',
    title: 'Reflection Starter',
    description: 'Create your first journal entry.',
    category: 'Reflection',
    target: 1,
    unitLabel: 'journal entry',
    getProgress: (s) => s.journalCount,
  },
  {
    id: 'reflective-mind',
    title: 'Reflective Mind',
    description: 'Create 10 journal entries.',
    category: 'Reflection',
    target: 10,
    unitLabel: 'journal entries',
    getProgress: (s) => s.journalCount,
  },
  {
    id: 'challenge-accepted',
    title: 'Challenge Accepted',
    description: 'Complete your first daily challenge.',
    category: 'Growth',
    target: 1,
    unitLabel: 'challenge',
    getProgress: (s) => s.challengesCompletedCount,
  },
  {
    id: 'challenge-champion',
    title: 'Challenge Champion',
    description: 'Complete 10 daily challenges.',
    category: 'Growth',
    target: 10,
    unitLabel: 'challenges',
    getProgress: (s) => s.challengesCompletedCount,
  },
  {
    id: 'mood-explorer',
    title: 'Mood Explorer',
    description: 'Record 7 mood entries.',
    category: 'Mindfulness',
    target: 7,
    unitLabel: 'moods logged',
    getProgress: (s) => s.moodsRecordedCount,
  },
  {
    id: 'creative-mind',
    title: 'Creative Mind',
    description: 'Create your first quote poster.',
    category: 'Creativity',
    target: 1,
    unitLabel: 'poster created',
    getProgress: (s) => s.postersCreatedCount,
  },
];

export function evaluateAchievements(
  snapshot: AchievementProgressSnapshot,
  prevState: AchievementState,
  nowIso: string = new Date().toISOString()
): {
  nextUnlockedAtById: Record<string, string>;
  newlyUnlocked: AchievementDefinition[];
  changed: boolean;
} {
  const nextUnlockedAtById: Record<string, string> = {
    ...prevState.unlockedAtById,
  };
  const newlyUnlocked: AchievementDefinition[] = [];
  let changed = false;

  for (const achievement of ACHIEVEMENTS) {
    // Never unlock an already-unlocked achievement repeatedly
    if (nextUnlockedAtById[achievement.id]) {
      continue;
    }
    const progress = achievement.getProgress(snapshot);
    if (progress >= achievement.target) {
      nextUnlockedAtById[achievement.id] = nowIso;
      newlyUnlocked.push(achievement);
      changed = true;
    }
  }

  return {
    nextUnlockedAtById,
    newlyUnlocked,
    changed,
  };
}
