import {
  HistoryEntry,
  MatchmakerGoal,
  MatchmakerPreferences,
  MatchmakerRecommendation,
  MatchmakerStyle,
  MatchmakerTopic,
  Quote,
  QuoteCategory,
} from '../types/quote';

export const MATCHMAKER_TOPICS: MatchmakerTopic[] = [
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

export const MATCHMAKER_STYLES: MatchmakerStyle[] = [
  'Short',
  'Deep',
  'Calm',
  'Powerful',
  'Funny',
  'Philosophical',
  'Practical',
];

export const MATCHMAKER_GOALS: MatchmakerGoal[] = [
  'Study Better',
  'Build Confidence',
  'Stay Consistent',
  'Career Growth',
  'Find Peace',
  'Improve Discipline',
  'Explore',
];

interface TopicRule {
  primaryCategories: QuoteCategory[];
  secondaryCategories: QuoteCategory[];
  keywords: string[];
}

const TOPIC_RULES: Record<MatchmakerTopic, TopicRule> = {
  Motivation: {
    primaryCategories: ['Motivation'],
    secondaryCategories: ['Success', 'Confidence'],
    keywords: ['start', 'begin', 'keep going', 'dream', 'action', 'goal', 'perseverance', 'effort', 'ahead', 'drive'],
  },
  Life: {
    primaryCategories: ['Life'],
    secondaryCategories: ['Wisdom', 'Happiness'],
    keywords: ['life', 'live', 'living', 'journey', 'moment', 'time', 'years', 'world', 'experience', 'path'],
  },
  Success: {
    primaryCategories: ['Success'],
    secondaryCategories: ['Motivation', 'Confidence'],
    keywords: ['success', 'achieve', 'achievement', 'great', 'work', 'win', 'opportunity', 'failure', 'effort', 'excellence'],
  },
  Confidence: {
    primaryCategories: ['Confidence'],
    secondaryCategories: ['Motivation', 'Success'],
    keywords: ['believe', 'yourself', 'fear', 'courage', 'brave', 'bold', 'worth', 'compare', 'doubt', 'voice', 'enough'],
  },
  Happiness: {
    primaryCategories: ['Happiness'],
    secondaryCategories: ['Life', 'Wisdom'],
    keywords: ['happy', 'happiness', 'joy', 'smile', 'laugh', 'grateful', 'gratitude', 'kind', 'love', 'cheer'],
  },
  Wisdom: {
    primaryCategories: ['Wisdom'],
    secondaryCategories: ['Life', 'Happiness'],
    keywords: ['wise', 'wisdom', 'truth', 'mind', 'know', 'understand', 'silence', 'listen', 'soul', 'character'],
  },
  Discipline: {
    primaryCategories: ['Motivation', 'Success'],
    secondaryCategories: ['Wisdom'],
    keywords: ['habit', 'daily', 'today', 'clock', 'slowly', 'stop', 'practice', 'patience', 'persist', 'focus', 'do', 'consistent', 'work'],
  },
  Creativity: {
    primaryCategories: ['Technology', 'Life'],
    secondaryCategories: ['Motivation', 'Confidence'],
    keywords: ['create', 'creativity', 'imagine', 'imagination', 'art', 'design', 'invent', 'dream', 'new', 'curious', 'build', 'idea'],
  },
  Friendship: {
    primaryCategories: ['Happiness', 'Life'],
    secondaryCategories: ['Wisdom'],
    keywords: ['friend', 'people', 'kind', 'kindness', 'together', 'share', 'love', 'heart', 'others', 'smile', 'compassion'],
  },
  Career: {
    primaryCategories: ['Success', 'Technology'],
    secondaryCategories: ['Motivation', 'Confidence'],
    keywords: ['work', 'craft', 'profession', 'lead', 'leadership', 'opportunity', 'build', 'prepare', 'talent', 'service', 'great'],
  },
  Study: {
    primaryCategories: ['Wisdom', 'Motivation'],
    secondaryCategories: ['Success', 'Technology'],
    keywords: ['learn', 'learning', 'study', 'knowledge', 'read', 'book', 'question', 'curious', 'mistake', 'teach', 'mind', 'think', 'prepare'],
  },
  'Personal Growth': {
    primaryCategories: ['Wisdom', 'Confidence'],
    secondaryCategories: ['Life', 'Motivation'],
    keywords: ['become', 'change', 'grow', 'growth', 'better', 'learn', 'improve', 'yourself', 'character', 'transform', 'forward'],
  },
};

interface GoalRule {
  categories: QuoteCategory[];
  preferredTopics: MatchmakerTopic[];
  preferredStyles: MatchmakerStyle[];
  keywords: string[];
}

const GOAL_RULES: Record<MatchmakerGoal, GoalRule> = {
  'Study Better': {
    categories: ['Wisdom', 'Motivation', 'Technology'],
    preferredTopics: ['Study', 'Discipline', 'Personal Growth'],
    preferredStyles: ['Practical', 'Short'],
    keywords: ['learn', 'knowledge', 'mind', 'question', 'curious', 'prepare', 'think', 'slowly', 'begin', 'practice'],
  },
  'Build Confidence': {
    categories: ['Confidence', 'Motivation'],
    preferredTopics: ['Confidence', 'Personal Growth'],
    preferredStyles: ['Powerful', 'Short'],
    keywords: ['believe', 'yourself', 'courage', 'fear', 'brave', 'bold', 'worth', 'enough', 'stand', 'own'],
  },
  'Stay Consistent': {
    categories: ['Motivation', 'Success'],
    preferredTopics: ['Discipline', 'Motivation'],
    preferredStyles: ['Practical', 'Powerful'],
    keywords: ['today', 'clock', 'slowly', 'stop', 'continue', 'perseverance', 'step', 'every', 'daily', 'action'],
  },
  'Career Growth': {
    categories: ['Success', 'Technology', 'Confidence'],
    preferredTopics: ['Career', 'Success', 'Creativity'],
    preferredStyles: ['Practical', 'Powerful'],
    keywords: ['work', 'opportunity', 'build', 'great', 'action', 'craft', 'design', 'future', 'lead', 'fail'],
  },
  'Find Peace': {
    categories: ['Happiness', 'Life', 'Wisdom'],
    preferredTopics: ['Happiness', 'Life', 'Wisdom'],
    preferredStyles: ['Calm', 'Deep'],
    keywords: ['peace', 'calm', 'quiet', 'breath', 'present', 'moment', 'kind', 'grateful', 'enough', 'joy', 'simple'],
  },
  'Improve Discipline': {
    categories: ['Success', 'Motivation', 'Wisdom'],
    preferredTopics: ['Discipline', 'Success'],
    preferredStyles: ['Practical', 'Short'],
    keywords: ['do', 'action', 'start', 'hard', 'effort', 'focus', 'wait', 'today', 'clock', 'continue'],
  },
  Explore: {
    categories: ['Life', 'Wisdom', 'Technology', 'Happiness'],
    preferredTopics: ['Life', 'Creativity', 'Wisdom'],
    preferredStyles: ['Philosophical', 'Deep'],
    keywords: ['wonder', 'curious', 'world', 'new', 'discover', 'imagine', 'journey', 'future'],
  },
};

const HUMOR_AUTHORS = new Set([
  'oscar wilde',
  'mark twain',
  'mae west',
  'douglas adams',
  'e. e. cummings',
  'vidal sassoon',
  'linus torvalds',
  'groucho marx',
  'george bernard shaw',
  'w. c. fields',
  'albert einstein',
]);

const STYLE_KEYWORDS: Record<MatchmakerStyle, string[]> = {
  Short: [],
  Deep: ['soul', 'life', 'meaning', 'truth', 'become', 'heart', 'silence', 'within', 'destiny', 'shadow', 'light'],
  Calm: ['peace', 'calm', 'gentle', 'slowly', 'quiet', 'present', 'moment', 'smile', 'breathe', 'gratitude', 'simple', 'nature'],
  Powerful: ['courage', 'fear', 'never', 'dare', 'action', 'conquer', 'destiny', 'great', 'strong', 'impossible', 'power', 'triumph'],
  Funny: ['dictionary', 'laugh', 'smile', 'secret', 'nonsense', 'problem', 'nobody', 'coffee', 'yourself', 'else is already taken', 'before work'],
  Philosophical: ['wisdom', 'truth', 'universe', 'mind', 'thought', 'existence', 'time', 'reason', 'know', 'understand', 'human', 'question'],
  Practical: ['start', 'do', 'use', 'step', 'today', 'action', 'work', 'build', 'prepare', 'habit', 'make', 'can', 'where you are'],
};

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function includesKeyword(haystack: string, keyword: string): boolean {
  if (keyword.includes(' ')) {
    return haystack.includes(keyword);
  }
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}`, 'i').test(haystack);
}

export function classifyQuoteStyles(quote: Quote): MatchmakerStyle[] {
  const styles = new Set<MatchmakerStyle>();
  const words = countWords(quote.text);
  const lower = quote.text.toLowerCase();
  const authorLower = quote.author.toLowerCase();

  if (words <= 12) {
    styles.add('Short');
  }

  if (words >= 13 || STYLE_KEYWORDS.Deep.some((kw) => includesKeyword(lower, kw))) {
    styles.add('Deep');
  }

  if (
    quote.category === 'Happiness' ||
    quote.category === 'Life' ||
    STYLE_KEYWORDS.Calm.some((kw) => includesKeyword(lower, kw))
  ) {
    styles.add('Calm');
  }

  if (
    quote.category === 'Motivation' ||
    quote.category === 'Confidence' ||
    STYLE_KEYWORDS.Powerful.some((kw) => includesKeyword(lower, kw))
  ) {
    styles.add('Powerful');
  }

  if (
    HUMOR_AUTHORS.has(authorLower) ||
    STYLE_KEYWORDS.Funny.some((kw) => includesKeyword(lower, kw))
  ) {
    styles.add('Funny');
  }

  if (
    quote.category === 'Wisdom' ||
    STYLE_KEYWORDS.Philosophical.some((kw) => includesKeyword(lower, kw))
  ) {
    styles.add('Philosophical');
  }

  if (
    quote.category === 'Success' ||
    quote.category === 'Technology' ||
    STYLE_KEYWORDS.Practical.some((kw) => includesKeyword(lower, kw))
  ) {
    styles.add('Practical');
  }

  return Array.from(styles);
}

function seededOffset(seed: number, id: string): number {
  let hash = seed * 31 + 17;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 33 + id.charCodeAt(i)) % 10007;
  }
  return (hash % 100) / 1000; // tiny deterministic jitter (0.000 - 0.099)
}

export interface MatchmakerProfileSummary {
  topFavoriteCategories: QuoteCategory[];
  recentExcludedCount: number;
  hasExplicitPrefs: boolean;
}

export function summarizeMatchmakerProfile(
  preferences: MatchmakerPreferences,
  favoriteQuotes: Quote[],
  historyEntries: HistoryEntry[]
): MatchmakerProfileSummary {
  const favCounts = new Map<QuoteCategory, number>();
  for (const q of favoriteQuotes) {
    favCounts.set(q.category, (favCounts.get(q.category) ?? 0) + 1);
  }
  const topFavoriteCategories = Array.from(favCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([cat]) => cat);

  const recentSet = new Set(historyEntries.slice(0, 15).map((h) => h.quoteId));

  const hasExplicitPrefs =
    preferences.topics.length > 0 ||
    preferences.styles.length > 0 ||
    preferences.goal !== 'Explore';

  return {
    topFavoriteCategories,
    recentExcludedCount: recentSet.size,
    hasExplicitPrefs,
  };
}

export interface GenerateMatchmakerOptions {
  allQuotes: Quote[];
  preferences: MatchmakerPreferences;
  favoriteQuotes: Quote[];
  historyEntries: HistoryEntry[];
  excludeIds?: string[];
  discoverDifferent?: boolean;
  refreshSeed?: number;
  limit?: number;
}

interface ScoredCandidate {
  quote: Quote;
  score: number;
  reason: string;
  matchTag: string;
  isDiscoveryPick: boolean;
}

export function generateMatchmakerRecommendations({
  allQuotes,
  preferences,
  favoriteQuotes,
  historyEntries,
  excludeIds = [],
  discoverDifferent = false,
  refreshSeed = 0,
  limit = 6,
}: GenerateMatchmakerOptions): MatchmakerRecommendation[] {
  if (allQuotes.length === 0) return [];

  const quoteById = new Map<string, Quote>();
  for (const q of allQuotes) {
    quoteById.set(q.id, q);
  }

  const favoriteIdSet = new Set(favoriteQuotes.map((q) => q.id));
  const excludeIdSet = new Set(excludeIds);
  const recentIds = new Set(historyEntries.slice(0, 15).map((h) => h.quoteId));

  // Analyze category affinities from Favorites (primary) + older History (secondary)
  const favoriteCatCounts = new Map<QuoteCategory, number>();
  for (const fav of favoriteQuotes) {
    favoriteCatCounts.set(
      fav.category,
      (favoriteCatCounts.get(fav.category) ?? 0) + 1
    );
  }

  const historyCatCounts = new Map<QuoteCategory, number>();
  for (const entry of historyEntries.slice(0, 40)) {
    const q = quoteById.get(entry.quoteId);
    if (q) {
      historyCatCounts.set(
        q.category,
        (historyCatCounts.get(q.category) ?? 0) + 1
      );
    }
  }

  const topFavoriteCategories = Array.from(favoriteCatCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([cat]) => cat);

  const topHistoryCategories = Array.from(historyCatCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([cat]) => cat);

  // Extract favorite keywords for subtle pattern matching
  const favWords = new Set<string>();
  for (const fav of favoriteQuotes) {
    for (const token of fav.text.toLowerCase().split(/[^a-z]+/)) {
      if (token.length >= 5) favWords.add(token);
    }
  }

  const goalRule = GOAL_RULES[preferences.goal] ?? GOAL_RULES.Explore;

  const scoreQuote = (
    quote: Quote,
    allowRecent: boolean,
    allowExcludedBatch: boolean
  ): ScoredCandidate | null => {
    if (!allowRecent && recentIds.has(quote.id)) return null;
    if (!allowExcludedBatch && excludeIdSet.has(quote.id)) return null;

    const lower = quote.text.toLowerCase();
    const quoteStyles = classifyQuoteStyles(quote);

    if (discoverDifferent) {
      // "Discover Something Different": prefer categories & topics outside usual user profile
      const usualCategories = new Set<QuoteCategory>();
      for (const topic of preferences.topics) {
        TOPIC_RULES[topic].primaryCategories.forEach((c) => usualCategories.add(c));
      }
      topFavoriteCategories.slice(0, 2).forEach((c) => usualCategories.add(c));
      if (preferences.goal !== 'Explore') {
        goalRule.categories.slice(0, 1).forEach((c) => usualCategories.add(c));
      }

      let score = 1.5;
      const inUsualCategory = usualCategories.has(quote.category);
      if (!inUsualCategory) {
        score += 5.0;
      } else {
        score -= 2.5;
      }

      // Bonus for styles the user hasn't picked
      const unusualStyles = quoteStyles.filter(
        (s) => !preferences.styles.includes(s)
      );
      if (unusualStyles.length > 0) {
        score += 1.6;
      }

      // Avoid already-favorited quotes in discovery mode
      if (favoriteIdSet.has(quote.id)) {
        score -= 4.0;
      }

      // Boost underrepresented categories like Technology or Wisdom when outside profile
      const histCount = historyCatCounts.get(quote.category) ?? 0;
      score += Math.max(0, 2.0 - histCount * 0.35);

      score += seededOffset(refreshSeed, quote.id);

      const styleLabel = unusualStyles[0] ?? quoteStyles[0] ?? 'Fresh';
      const reason = !inUsualCategory
        ? `Outside your usual picks — a ${styleLabel.toLowerCase()} perspective from ${quote.category}`
        : `A fresh ${styleLabel.toLowerCase()} voice by ${quote.author} to broaden your perspective`;

      return {
        quote,
        score,
        reason,
        matchTag: `Fresh · ${quote.category}`,
        isDiscoveryPick: true,
      };
    }

    // Standard personalized Matchmaker scoring
    let score = 0;
    let bestTopicMatch: { topic: MatchmakerTopic; strength: number } | null = null;
    const matchedStyles: MatchmakerStyle[] = [];
    let matchedGoal = false;
    let matchedFavoriteCategory = false;

    // 1. User-selected topics
    for (const topic of preferences.topics) {
      const rule = TOPIC_RULES[topic];
      let topicScore = 0;
      if (rule.primaryCategories.includes(quote.category)) {
        topicScore += 4.2;
      } else if (rule.secondaryCategories.includes(quote.category)) {
        topicScore += 2.1;
      }

      let kwHits = 0;
      for (const kw of rule.keywords) {
        if (includesKeyword(lower, kw)) {
          kwHits += 1;
        }
      }
      topicScore += Math.min(kwHits, 3) * 1.9;

      if (topicScore > 0) {
        score += topicScore;
        if (!bestTopicMatch || topicScore > bestTopicMatch.strength) {
          bestTopicMatch = { topic, strength: topicScore };
        }
      }
    }

    // 2. Preferred quote styles
    for (const style of preferences.styles) {
      if (quoteStyles.includes(style)) {
        score += 2.6;
        matchedStyles.push(style);
      }
    }

    // 3. Current goal
    if (preferences.goal !== 'Explore') {
      let goalScore = 0;
      if (goalRule.categories.includes(quote.category)) {
        goalScore += 2.6;
      }
      for (const kw of goalRule.keywords) {
        if (includesKeyword(lower, kw)) {
          goalScore += 1.4;
        }
      }
      if (goalScore >= 2.6) {
        matchedGoal = true;
      }
      score += Math.min(goalScore, 5.5);
    } else {
      // Explore rewards variety across categories
      score += 0.8;
    }

    // 4. Favorite category & keyword patterns
    const favCatRank = topFavoriteCategories.indexOf(quote.category);
    if (favCatRank === 0) {
      score += 3.6;
      matchedFavoriteCategory = true;
    } else if (favCatRank === 1) {
      score += 2.4;
      matchedFavoriteCategory = true;
    } else if (favCatRank >= 2) {
      score += 1.4;
      matchedFavoriteCategory = true;
    }

    // Subtle overlap with favorite words
    if (favWords.size > 0 && !favoriteIdSet.has(quote.id)) {
      let wordOverlap = 0;
      for (const token of lower.split(/[^a-z]+/)) {
        if (token.length >= 5 && favWords.has(token)) {
          wordOverlap += 1;
        }
      }
      score += Math.min(wordOverlap, 2) * 0.75;
    }

    // 5. History category pattern (gentle signal when favorites/topics are sparse)
    const histRank = topHistoryCategories.indexOf(quote.category);
    if (histRank === 0) score += 1.1;
    else if (histRank === 1) score += 0.6;

    // 6. Prefer un-favorited quotes so recommendations bring new discoveries
    if (favoriteIdSet.has(quote.id)) {
      score -= 1.8;
    }

    // Deterministic tie-breaker & refresh rotation
    score += seededOffset(refreshSeed, quote.id);

    // Build accurate, human-friendly explanation
    let reason = '';
    let matchTag: string = quote.category;

    if (bestTopicMatch && matchedStyles.length > 0) {
      reason = `Because you enjoy ${bestTopicMatch.topic.toLowerCase()} quotes in a ${matchedStyles[0].toLowerCase()} style`;
      matchTag = `${bestTopicMatch.topic} · ${matchedStyles[0]}`;
    } else if (bestTopicMatch && matchedGoal) {
      reason = `Matches your ${bestTopicMatch.topic.toLowerCase()} interest and "${preferences.goal}" goal`;
      matchTag = bestTopicMatch.topic;
    } else if (bestTopicMatch) {
      reason = `Because you enjoy quotes about ${bestTopicMatch.topic.toLowerCase()}`;
      matchTag = bestTopicMatch.topic;
    } else if (matchedGoal && matchedStyles.length > 0) {
      reason = `Tailored for your "${preferences.goal}" goal with a ${matchedStyles[0].toLowerCase()} tone`;
      matchTag = preferences.goal;
    } else if (matchedFavoriteCategory) {
      reason = `Inspired by your saved ${quote.category.toLowerCase()} favorites`;
      matchTag = `Liked ${quote.category}`;
    } else if (matchedGoal) {
      reason = `Supports your current focus: ${preferences.goal}`;
      matchTag = preferences.goal;
    } else if (matchedStyles.length > 0) {
      reason = `Fits your preferred ${matchedStyles[0].toLowerCase()} quote style`;
      matchTag = `${matchedStyles[0]} Style`;
    } else if (topHistoryCategories.includes(quote.category)) {
      reason = `Picked from ${quote.category.toLowerCase()} themes you’ve explored`;
      matchTag = quote.category;
    } else {
      reason = `Curated ${quote.category.toLowerCase()} reflection to spark fresh perspective`;
      matchTag = quote.category;
    }

    return {
      quote,
      score,
      reason,
      matchTag,
      isDiscoveryPick: false,
    };
  };

  // Pass 1: Strict (exclude recently viewed + exclude current batch)
  let candidates = allQuotes
    .map((q) => scoreQuote(q, false, false))
    .filter((c): c is ScoredCandidate => c !== null);

  // Pass 2: Allow current batch if pool is too small
  if (candidates.length < limit) {
    const existingIds = new Set(candidates.map((c) => c.quote.id));
    const extra = allQuotes
      .map((q) => scoreQuote(q, false, true))
      .filter(
        (c): c is ScoredCandidate =>
          c !== null && !existingIds.has(c.quote.id)
      );
    candidates = [...candidates, ...extra];
  }

  // Pass 3: Allow recently viewed if user has viewed nearly all quotes
  if (candidates.length < limit) {
    const existingIds = new Set(candidates.map((c) => c.quote.id));
    const extra = allQuotes
      .map((q) => scoreQuote(q, true, true))
      .filter(
        (c): c is ScoredCandidate =>
          c !== null && !existingIds.has(c.quote.id)
      );
    candidates = [...candidates, ...extra];
  }

  candidates.sort((a, b) => b.score - a.score);

  // Diversity pass: avoid picking >2 quotes from the exact same author or >3 from one category
  const picked: ScoredCandidate[] = [];
  const authorCounts = new Map<string, number>();
  const categoryCounts = new Map<QuoteCategory, number>();

  for (const item of candidates) {
    if (picked.length >= limit) break;
    const authCount = authorCounts.get(item.quote.author) ?? 0;
    const catCount = categoryCounts.get(item.quote.category) ?? 0;
    if (authCount >= 1 || (discoverDifferent && catCount >= 2)) {
      continue;
    }
    picked.push(item);
    authorCounts.set(item.quote.author, authCount + 1);
    categoryCounts.set(item.quote.category, catCount + 1);
  }

  // Backfill if diversity constraints were too tight
  if (picked.length < limit) {
    const pickedIds = new Set(picked.map((p) => p.quote.id));
    for (const item of candidates) {
      if (picked.length >= limit) break;
      if (!pickedIds.has(item.quote.id)) {
        picked.push(item);
        pickedIds.add(item.quote.id);
      }
    }
  }

  return picked.map(({ quote, reason, matchTag, isDiscoveryPick }) => ({
    quote,
    reason,
    matchTag,
    isDiscoveryPick,
  }));
}
