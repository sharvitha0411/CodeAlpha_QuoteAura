import {
  CompassGuidance,
  CompassRecommendation,
  CompassTopicId,
  Quote,
  QuoteCategory,
} from '../types/quote';

export interface CompassTopicConfig {
  id: CompassTopicId;
  label: string;
  bearingLabel: string;
  bearingDegrees: number;
  encouragement: string;
  keywords: string[];
  preferredCategories: QuoteCategory[];
  quoteMatches: { id: string; reason: string }[];
  reflectionQuestions: string[];
  practicalActions: string[];
}

export const COMPASS_EXAMPLE_PROMPTS: string[] = [
  "I'm nervous about my exams.",
  'I feel like giving up.',
  "I'm confused about my career.",
  'I need confidence.',
  "I'm struggling with consistency.",
  'I want to start something new.',
];

export const COMPASS_TOPICS: CompassTopicConfig[] = [
  {
    id: 'study',
    label: 'Study',
    bearingLabel: 'North · Calm Focus',
    bearingDegrees: 0,
    encouragement:
      'Learning happens in steady layers, not all at once. Give yourself permission to focus on just one clear page or problem right now.',
    keywords: [
      'study',
      'studying',
      'exam',
      'exams',
      'test',
      'tests',
      'quiz',
      'grade',
      'grades',
      'school',
      'college',
      'university',
      'homework',
      'assignment',
      'revise',
      'revision',
      'learn',
      'learning',
      'reading',
      'class',
      'lecture',
      'thesis',
      'research',
      'preparation',
      'prepare',
      'nervous',
    ],
    preferredCategories: ['Confidence', 'Wisdom', 'Success', 'Motivation'],
    quoteMatches: [
      {
        id: 'con-13',
        reason:
          'Reminds you that real confidence grows directly from steady preparation—every review session is already working in your favor.',
      },
      {
        id: 'wis-08',
        reason:
          'Helps quiet exam anxiety by separating imagined worst-case outcomes from the actual test in front of you.',
      },
      {
        id: 'mot-04',
        reason:
          'Brings your attention back to what is within reach right now instead of feeling overwhelmed by the whole syllabus.',
      },
      {
        id: 'suc-09',
        reason:
          'Validates that short, focused study blocks add up into mastery far better than cramming.',
      },
      {
        id: 'lif-11',
        reason:
          'Reframes studying from a source of pressure into an ongoing investment in your curiosity and growth.',
      },
      {
        id: 'con-10',
        reason:
          'Gently reminds you that you already carry more capability and resilience than test-day nerves suggest.',
      },
      {
        id: 'wis-10',
        reason:
          'Shrinks a daunting pile of notes down to one manageable first step you can take in the next five minutes.',
      },
      {
        id: 'mot-02',
        reason:
          'Reassures you that a slower, careful pace still moves you steadily toward understanding.',
      },
      {
        id: 'suc-14',
        reason:
          'Shows that meaningful progress in any subject happens one concept and one practice question at a time.',
      },
    ],
    reflectionQuestions: [
      'Which single topic or concept would give you the most peace of mind if you reviewed it calmly for 20 minutes today?',
      'What part of your preparation are you overlooking that proves you know more than your nerves admit?',
      'If a close friend felt this anxious before an exam, what gentle reminder would you offer them?',
    ],
    practicalActions: [
      'Set a timer for 15 minutes, silence notifications, and review just one small sub-topic or flashcard deck—then take a 5-minute breather.',
      'Write down the top three things you already understand well about this subject before tackling one tricky question.',
      'Close extra tabs, pour a glass of water, and summarize one key idea in three plain sentences on paper.',
    ],
  },
  {
    id: 'career',
    label: 'Career',
    bearingLabel: 'Northeast · Clear Horizon',
    bearingDegrees: 45,
    encouragement:
      'Career clarity rarely arrives as a single lightning bolt—it emerges as you test small directions, notice what energizes you, and stay curious.',
    keywords: [
      'career',
      'job',
      'work',
      'interview',
      'resume',
      'promotion',
      'boss',
      'coworker',
      'office',
      'profession',
      'calling',
      'purpose',
      'confused',
      'direction',
      'major',
      'switch',
      'quit',
      'business',
      'startup',
      'freelance',
      'opportunity',
      'salary',
      'future',
      'path',
    ],
    preferredCategories: ['Wisdom', 'Motivation', 'Success', 'Confidence'],
    quoteMatches: [
      {
        id: 'wis-06',
        reason:
          'Invites you to step outside old expectations when deciding what kind of work actually fits who you are becoming.',
      },
      {
        id: 'mot-05',
        reason:
          'Shifts the spotlight from chasing a job title to noticing the skills and character your next role will build in you.',
      },
      {
        id: 'suc-03',
        reason:
          'Encourages proactive curiosity—small conversations and experiments often open doors that job boards do not show.',
      },
      {
        id: 'wis-14',
        reason:
          'Helps distinguish busy, anxious researching from one deliberate step that brings genuine clarity.',
      },
      {
        id: 'mot-07',
        reason:
          'Reassures you that it is never too late to pivot, explore a new field, or redefine what success looks like.',
      },
      {
        id: 'suc-04',
        reason:
          'Speaks directly to moments when you have outgrown a comfortable routine and feel pulled toward more meaningful work.',
      },
      {
        id: 'tec-08',
        reason:
          'Reminds you that your career is something you actively shape through small projects and choices, not just wait to receive.',
      },
      {
        id: 'wis-11',
        reason:
          'Encourages asking honest questions about what you value rather than forcing an immediate permanent answer.',
      },
      {
        id: 'lif-16',
        reason:
          'Grounds big career decisions in what your actual daily schedule and energy feel like.',
      },
    ],
    reflectionQuestions: [
      'When you imagine a workday that leaves you energized rather than drained, what kind of problems are you solving?',
      'Are you feeling stuck because there are no options, or because you are trying to pick the whole next decade at once?',
      'What is one conversation or tiny project that could teach you more about this path without requiring a risky leap?',
    ],
    practicalActions: [
      'Jot down two columns: "Tasks that gave me energy this month" and "Tasks that drained me," and circle one pattern you notice.',
      'Reach out to one peer, mentor, or person whose work interests you and ask a single genuine question about their day-to-day.',
      'Spend 20 minutes updating one small section of your portfolio, notes, or list of roles you want to explore.',
    ],
  },
  {
    id: 'confidence',
    label: 'Confidence',
    bearingLabel: 'East · Inner Grounding',
    bearingDegrees: 90,
    encouragement:
      'Confidence does not require having zero doubt. It begins the moment you treat yourself with steady respect and take one honest step anyway.',
    keywords: [
      'confidence',
      'confident',
      'doubt',
      'doubting',
      'insecure',
      'imposter',
      'afraid',
      'fear',
      'shy',
      'nervous',
      'scared',
      'speak',
      'presentation',
      'worthy',
      'self-esteem',
      'brave',
      'courage',
      'compare',
      'comparison',
      'enough',
      'believe',
      'self',
    ],
    preferredCategories: ['Confidence', 'Motivation', 'Life'],
    quoteMatches: [
      {
        id: 'con-12',
        reason:
          'Points out a quiet truth: confidence rarely arrives before you begin—taking even a tiny action is what dissolves doubt.',
      },
      {
        id: 'con-03',
        reason:
          'Takes the pressure off being flawless and reminds you that resilience comes from allowing yourself to learn publicly.',
      },
      {
        id: 'con-14',
        reason:
          'Directly counters harsh self-criticism by inviting the same warmth and patience you naturally give people you care about.',
      },
      {
        id: 'con-08',
        reason:
          'Names how overthinking can hold you back longer than any external obstacle, inviting you to trust your next move.',
      },
      {
        id: 'con-02',
        reason:
          'Protects your self-worth when comparison or outside criticism makes you question where you stand.',
      },
      {
        id: 'con-16',
        reason:
          'Validates that feeling nervous does not mean you are unprepared—courage means moving forward alongside the butterflies.',
      },
      {
        id: 'con-01',
        reason:
          'Offers a warm, steady anchor when self-doubt tries to talk you out of an opportunity you care about.',
      },
      {
        id: 'con-06',
        reason:
          'Encourages leaning into your own voice rather than shrinking to match what everyone else seems to expect.',
      },
      {
        id: 'con-15',
        reason:
          'Reminds you that setbacks or awkward moments cannot erase the strengths you already carry within you.',
      },
    ],
    reflectionQuestions: [
      'What is one past moment where you felt uncertain beforehand, yet still handled things better than you expected?',
      'Whose voice or standard are you measuring yourself against right now—and is it actually fair to you?',
      'What would you attempt today if you did not need anyone else’s permission or instant approval?',
    ],
    practicalActions: [
      'Write down three moments from the past year where you solved a problem, showed up, or helped someone—keep them visible today.',
      'Stand up, roll your shoulders back, take three slow breaths, and speak one honest thought or question aloud in your next interaction.',
      'Send one message, share one idea, or press submit on something small you have been polishing out of hesitation.',
    ],
  },
  {
    id: 'relationships',
    label: 'Relationships',
    bearingLabel: 'Southeast · Warm Connection',
    bearingDegrees: 135,
    encouragement:
      'Human connections are rarely neat or effortless. Patience, honest listening, and healthy self-respect help guide both closeness and boundaries.',
    keywords: [
      'relationship',
      'relationships',
      'friend',
      'friends',
      'friendship',
      'family',
      'partner',
      'love',
      'lonely',
      'alone',
      'hurt',
      'conflict',
      'argument',
      'forgive',
      'trust',
      'boundary',
      'boundaries',
      'people',
      'someone',
      'talk',
      'communicate',
      'heart',
      'care',
    ],
    preferredCategories: ['Happiness', 'Wisdom', 'Confidence', 'Life'],
    quoteMatches: [
      {
        id: 'wis-16',
        reason:
          'Highlights the quiet power of listening deeply before reacting, which often transforms tense conversations.',
      },
      {
        id: 'hap-09',
        reason:
          'Celebrates the people who bring warmth into your life and nudges you to notice and nurture genuine connection.',
      },
      {
        id: 'con-05',
        reason:
          'Reminds you that healthy relationships start with treating your own needs and boundaries with kindness.',
      },
      {
        id: 'hap-10',
        reason:
          'Centers on mutual care and belonging when distance or misunderstandings leave you feeling disconnected.',
      },
      {
        id: 'hap-02',
        reason:
          'Offers a calm perspective when lingering frustration threatens to steal more peace from your day.',
      },
      {
        id: 'wis-12',
        reason:
          'Shifts focus from trying to fix someone else’s reaction toward how you choose to show up with grace.',
      },
      {
        id: 'tec-02',
        reason:
          'A gentle reminder to use messages or calls to bridge distance rather than staying isolated in your own head.',
      },
      {
        id: 'hap-15',
        reason:
          'Measures richness through meaningful friendships and shared warmth rather than keeping score.',
      },
      {
        id: 'hap-11',
        reason:
          'Shows how small, warm gestures can soften tension and invite openness back into a space.',
      },
    ],
    reflectionQuestions: [
      'In this situation, are you hoping to be understood first—or is there space to ask a curious question about what the other person is feeling?',
      'What boundary or honest feeling have you been keeping quiet to avoid discomfort?',
      'Who in your life makes you feel genuinely seen, and when did you last check in with them?',
    ],
    practicalActions: [
      'Send a brief, sincere check-in text to a friend or loved one you appreciate—with no agenda other than warmth.',
      'Before replying to a frustrating message, pause for ten minutes and write down what outcome you truly want.',
      'Practice saying one clear, kind sentence about what you need or feel without apologizing for having needs.',
    ],
  },
  {
    id: 'motivation',
    label: 'Motivation',
    bearingLabel: 'South · Fresh Momentum',
    bearingDegrees: 180,
    encouragement:
      'Waiting to feel wildly inspired before you move keeps you stuck. Starting with something almost laughably small is how spark returns.',
    keywords: [
      'motivation',
      'motivated',
      'give up',
      'giving up',
      'quit',
      'stuck',
      'unmotivated',
      'bored',
      'lazy',
      'procrastinate',
      'procrastination',
      'start',
      'new',
      'begin',
      'beginning',
      'spark',
      'drive',
      'energy',
      'hope',
      'hopeless',
      'keep going',
    ],
    preferredCategories: ['Motivation', 'Success', 'Life'],
    quoteMatches: [
      {
        id: 'mot-01',
        reason:
          'Cuts through overwhelm by reminding you that momentum begins the second you take the smallest visible first step.',
      },
      {
        id: 'suc-11',
        reason:
          'Honors resilience after setbacks—feeling discouraged does not mean you failed; standing up once more changes the story.',
      },
      {
        id: 'lif-14',
        reason:
          'Gives you a clean slate right now, no matter how yesterday or this morning went.',
      },
      {
        id: 'mot-03',
        reason:
          'Releases the need for ideal conditions and invites you to work gently with the energy you actually have today.',
      },
      {
        id: 'mot-16',
        reason:
          'Shows that meaningful effort does not have to look dramatic—small things done thoughtfully count just as much.',
      },
      {
        id: 'mot-11',
        reason:
          'Encourages taking one courageous step toward something new even when hesitation feels loud.',
      },
      {
        id: 'mot-13',
        reason:
          'Connects today’s tiny beginning to the quiet gratitude your future self will feel for starting.',
      },
      {
        id: 'suc-01',
        reason:
          'Steadies you when you feel like giving up by reframing dips in energy as a natural part of any worthwhile journey.',
      },
      {
        id: 'lif-01',
        reason:
          'Invites you to look for one hidden opening or lesson inside the exact obstacle slowing you down.',
      },
    ],
    reflectionQuestions: [
      'If you shrunk your goal down to a version that takes just five minutes today, what would that first tiny step look like?',
      'What originally made you care about this goal before fatigue or perfectionism got in the way?',
      'What would change if you aimed for "started and messy" today instead of "finished and flawless"?',
    ],
    practicalActions: [
      'Pick one task you have been avoiding and commit to working on it for just 5 minutes—give yourself full permission to stop after 5.',
      'Write the very next physical action on a sticky note (e.g., "Open document and write 3 bullet points") and do only that.',
      'Step away from screens for 3 minutes, stretch, and decide on one tiny win that would make today feel complete.',
    ],
  },
  {
    id: 'stress',
    label: 'Stress',
    bearingLabel: 'Southwest · Quiet Harbor',
    bearingDegrees: 225,
    encouragement:
      'When everything feels urgent at once, your nervous system needs steadiness before strategy. Slow down first; clarity follows calm.',
    keywords: [
      'stress',
      'stressed',
      'anxious',
      'anxiety',
      'overwhelmed',
      'overwhelm',
      'worry',
      'worried',
      'panic',
      'pressure',
      'tired',
      'exhausted',
      'burnout',
      'burned out',
      'heavy',
      'sad',
      'calm',
      'peace',
      'rest',
      'sleep',
      'too much',
    ],
    preferredCategories: ['Wisdom', 'Happiness', 'Life'],
    quoteMatches: [
      {
        id: 'lif-12',
        reason:
          'Gently pulls your mind back from spiralling over yesterday or next month into this single breathable minute.',
      },
      {
        id: 'wis-08',
        reason:
          'Helps untangle real immediate problems from the extra weight of anxious "what-if" stories.',
      },
      {
        id: 'lif-08',
        reason:
          'Invites you to strip away non-essential expectations and ask what truly needs your attention today.',
      },
      {
        id: 'wis-05',
        reason:
          'Affirms that stepping back into quiet rest is not falling behind—it is how you rebuild your strength.',
      },
      {
        id: 'hap-14',
        reason:
          'Reminds you to guard your mental space with gentler thoughts when pressure feels unrelenting.',
      },
      {
        id: 'hap-07',
        reason:
          'Anchors you in small, comforting moments right around you even during a demanding season.',
      },
      {
        id: 'wis-15',
        reason:
          'Encourages dropping three extra obligations so your mind can breathe around what matters most.',
      },
      {
        id: 'mot-06',
        reason:
          'Offers quiet reassurance that heavy seasons do not last forever and are shaping resilience within you.',
      },
      {
        id: 'lif-15',
        reason:
          'Invites grounded presence—noticing one steady thing in your surroundings can soften inner tension.',
      },
    ],
    reflectionQuestions: [
      'Of everything weighing on you right now, what actually needs to happen today—and what can wait until tomorrow?',
      'What is one small kindness or physical relief (water, fresh air, rest) your body is quietly asking for?',
      'If you set down the urge to solve everything tonight, what feels one notch lighter?',
    ],
    practicalActions: [
      'Take five slow breaths—inhaling for 4 seconds, exhaling for 6—to signal your nervous system that you are safe to pause.',
      'Do a 2-minute brain dump on paper, then circle only ONE item that truly deserves your energy today.',
      'Step outside or look out a window for two minutes and name three calm details you can see or hear.',
    ],
  },
  {
    id: 'growth',
    label: 'Personal Growth',
    bearingLabel: 'West · Reflective Insight',
    bearingDegrees: 270,
    encouragement:
      'Growth rarely feels tidy while it is happening. Curiosity about your patterns and kindness toward your missteps turn experience into wisdom.',
    keywords: [
      'growth',
      'grow',
      'personal growth',
      'change',
      'better',
      'improve',
      'evolve',
      'wisdom',
      'mistake',
      'mistakes',
      'failure',
      'fail',
      'lesson',
      'meaning',
      'mindset',
      'reflection',
      'self-awareness',
      'heal',
      'healing',
      'transform',
    ],
    preferredCategories: ['Wisdom', 'Life', 'Motivation', 'Happiness'],
    quoteMatches: [
      {
        id: 'wis-12',
        reason:
          'Captures the heart of personal growth: turning energy from fixing everything outside toward steady inner awareness.',
      },
      {
        id: 'lif-06',
        reason:
          'Honors difficult chapters by showing how painful lessons can gently transform into deeper empathy and discernment.',
      },
      {
        id: 'wis-02',
        reason:
          'Grounds growth in honest self-knowledge—understanding your triggers, values, and rhythms before forcing change.',
      },
      {
        id: 'hap-13',
        reason:
          'Connects authentic fulfillment to aligning what you believe, how you speak, and how you spend your time.',
      },
      {
        id: 'lif-13',
        reason:
          'Shows how even modest moments of courage gradually widen what feels possible in your life.',
      },
      {
        id: 'wis-09',
        reason:
          'Encourages reconnecting with your deeper "why" so daily effort feels meaningful rather than mechanical.',
      },
      {
        id: 'mot-05',
        reason:
          'Reminds you that who you become along the way matters far more than checking off external milestones.',
      },
      {
        id: 'wis-04',
        reason:
          'Celebrates open-minded curiosity—being able to examine a new perspective without feeling threatened by it.',
      },
      {
        id: 'lif-10',
        reason:
          'Shifts attention from rushing through checklists toward bringing presence and depth to the days you have.',
      },
    ],
    reflectionQuestions: [
      'What lesson has a recent frustration or mistake been quietly trying to teach you?',
      'Which personal value do you want your actions this week to reflect more clearly?',
      'How have you already grown compared to the person you were six months ago?',
    ],
    practicalActions: [
      'Write three sentences in your Quote Journal about one habit or mindset you are ready to outgrow this month.',
      'Choose one small daily routine and ask how you can make it 10% more intentional today.',
      'Reflect on a recent mistake as data, not a verdict—write down one tweak you will try next time.',
    ],
  },
  {
    id: 'discipline',
    label: 'Discipline',
    bearingLabel: 'Northwest · Steady Rhythm',
    bearingDegrees: 315,
    encouragement:
      'Consistency is not built on superhuman willpower—it thrives on small, repeatable promises you actually keep on ordinary days.',
    keywords: [
      'discipline',
      'consistent',
      'consistency',
      'habit',
      'habits',
      'routine',
      'focus',
      'distracted',
      'distraction',
      'distractions',
      'schedule',
      'daily',
      'streak',
      'stick',
      'follow through',
      'commit',
      'commitment',
      'practice',
      'effort',
      'time',
    ],
    preferredCategories: ['Success', 'Motivation', 'Wisdom'],
    quoteMatches: [
      {
        id: 'suc-12',
        reason:
          'Frames discipline not as harsh restriction, but as the steady bridge carrying your intentions into real life.',
      },
      {
        id: 'suc-09',
        reason:
          'Validates that unglamorous daily repetition—even ten quiet minutes—is what builds lasting results.',
      },
      {
        id: 'suc-13',
        reason:
          'Reminds you that consistency is shaped by ordinary habits rather than rare bursts of perfection.',
      },
      {
        id: 'mot-15',
        reason:
          'Makes consistency feel human: you do not have to win the whole year today, just run today’s short race.',
      },
      {
        id: 'suc-15',
        reason:
          'Honors tiny, repeatable actions that look modest today yet compound remarkably over time.',
      },
      {
        id: 'mot-10',
        reason:
          'Keeps you focused on steady forward motion instead of getting discouraged by how long things take.',
      },
      {
        id: 'lif-16',
        reason:
          'Shows why protecting small daily habits quietly shapes the overall direction of your life.',
      },
      {
        id: 'mot-08',
        reason:
          'Nudges you out of endless planning and back into consistent daily execution.',
      },
      {
        id: 'wis-07',
        reason:
          'Acknowledges that showing up before results appear takes patience, yet steady effort always bears fruit.',
      },
    ],
    reflectionQuestions: [
      'Where is friction making your habit too hard to start—and how could you make starting take under two minutes?',
      'What happens right before you get distracted, and what gentle boundary could protect your focus tomorrow?',
      'If you measured consistency by "never missing twice" instead of perfection, how would you treat today?',
    ],
    practicalActions: [
      'Shrink your daily habit to a "minimum viable version" (e.g., 5 minutes or 1 page) and complete today’s version right now.',
      'Put your phone in another room or across the desk for one 20-minute focus block today.',
      'Pair the habit you want to build with an existing anchor (like right after morning tea or after brushing your teeth).',
    ],
  },
];

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTokens(text: string): string[] {
  const stopWords = new Set([
    'i',
    'im',
    'me',
    'my',
    'myself',
    'the',
    'a',
    'an',
    'and',
    'or',
    'but',
    'to',
    'for',
    'of',
    'in',
    'on',
    'with',
    'about',
    'is',
    'am',
    'are',
    'be',
    'feel',
    'feeling',
    'like',
    'need',
    'want',
    'very',
    'so',
    'really',
    'struggling',
    'having',
    'this',
    'that',
    'it',
    'what',
    'how',
  ]);
  return normalizeText(text)
    .split(' ')
    .filter((token) => token.length > 2 && !stopWords.has(token));
}

function detectTopicScores(
  query: string,
  explicitTopic?: CompassTopicId | null
): { primary: CompassTopicConfig; secondary: CompassTopicConfig | null } {
  const normalized = normalizeText(query);
  const tokens = extractTokens(query);

  const scored = COMPASS_TOPICS.map((topic) => {
    let score = 0;

    if (explicitTopic && topic.id === explicitTopic) {
      score += 18;
    }

    for (const kw of topic.keywords) {
      if (kw.includes(' ')) {
        if (normalized.includes(kw)) {
          score += 7;
        }
      } else if (tokens.includes(kw) || normalized.includes(kw)) {
        score += 4;
      }
    }

    return { topic, score };
  }).sort((a, b) => b.score - a.score);

  if (scored[0].score === 0) {
    // Graceful default if custom text uses uncommon phrasing
    const fallbackIndex =
      normalized.length % COMPASS_TOPICS.length;
    const primary = COMPASS_TOPICS[fallbackIndex];
    return { primary, secondary: null };
  }

  return {
    primary: scored[0].topic,
    secondary: scored[1].score >= 4 ? scored[1].topic : null,
  };
}

function buildFallbackReason(
  quote: Quote,
  topic: CompassTopicConfig,
  matchedQuery: string
): string {
  const trimmed = matchedQuery.trim();
  const contextSnippet =
    trimmed.length > 0 && trimmed.length <= 56
      ? `what you shared ("${trimmed}")`
      : `your focus on ${topic.label.toLowerCase()}`;

  switch (quote.category) {
    case 'Confidence':
      return `Encourages steady self-belief around ${contextSnippet}, reminding you to trust your own voice and capacity.`;
    case 'Motivation':
      return `Offers practical encouragement to take one grounded step forward in ${contextSnippet}.`;
    case 'Wisdom':
      return `Brings calm perspective to ${contextSnippet}, helping you step back and see what matters clearly.`;
    case 'Success':
      return `Connects ${contextSnippet} to patient, consistent effort rather than demanding instant results.`;
    case 'Happiness':
      return `Invites warmth and emotional balance while you navigate ${contextSnippet}.`;
    case 'Life':
      return `Centers on resilience and everyday presence, supporting you gently through ${contextSnippet}.`;
    case 'Technology':
      return `Highlights clear problem-solving and intentional creation, a helpful lens for ${contextSnippet}.`;
    default:
      return `Resonates directly with ${contextSnippet} by pairing honest reflection with steady forward movement.`;
  }
}

export function generateCompassGuidance(params: {
  query: string;
  explicitTopic?: CompassTopicId | null;
  allQuotes: Quote[];
  rotationStep?: number;
  excludeQuoteIds?: string[];
}): CompassGuidance {
  const {
    query,
    explicitTopic,
    allQuotes,
    rotationStep = 0,
    excludeQuoteIds = [],
  } = params;

  const { primary, secondary } = detectTopicScores(query, explicitTopic);
  const tokens = extractTokens(query);
  const quoteById = new Map(allQuotes.map((q) => [q.id, q]));
  const excludeSet = new Set(excludeQuoteIds);

  const candidateReasons = new Map<string, string>();
  const scoredCandidates: { quote: Quote; score: number }[] = [];

  for (const quote of allQuotes) {
    let score = 0;

    // 1. Curated primary topic affinity
    const primaryCuratedIdx = primary.quoteMatches.findIndex(
      (m) => m.id === quote.id
    );
    if (primaryCuratedIdx !== -1) {
      score += 40 - primaryCuratedIdx;
      candidateReasons.set(quote.id, primary.quoteMatches[primaryCuratedIdx].reason);
    }

    // 2. Curated secondary topic affinity (for nuanced multi-theme queries)
    if (secondary) {
      const secondaryCuratedIdx = secondary.quoteMatches.findIndex(
        (m) => m.id === quote.id
      );
      if (secondaryCuratedIdx !== -1) {
        score += 22 - secondaryCuratedIdx;
        if (!candidateReasons.has(quote.id)) {
          candidateReasons.set(
            quote.id,
            secondary.quoteMatches[secondaryCuratedIdx].reason
          );
        }
      }
    }

    // 3. Category preference match (also lets custom quotes shine!)
    const catIdx = primary.preferredCategories.indexOf(quote.category);
    if (catIdx !== -1) {
      score += 12 - catIdx * 2;
    }

    // 4. Direct keyword overlap between user's description and quote text/author
    const quoteTextNorm = normalizeText(`${quote.text} ${quote.author}`);
    for (const token of tokens) {
      if (quoteTextNorm.includes(token)) {
        score += 10;
      }
    }

    // Slight boost for custom quotes matching category or keywords
    if (quote.isCustom && score > 10) {
      score += 6;
    }

    // Rotate away from previously shown batch when "Try Another Direction" is pressed
    if (excludeSet.has(quote.id)) {
      score -= 28;
    }

    if (score > 0) {
      scoredCandidates.push({ quote, score });
    }
  }

  // Fallback if pool is tiny
  if (scoredCandidates.length < 3) {
    for (const quote of allQuotes) {
      if (!scoredCandidates.some((c) => c.quote.id === quote.id)) {
        scoredCandidates.push({ quote, score: 1 });
      }
    }
  }

  scoredCandidates.sort((a, b) => b.score - a.score);

  // Pick 3 distinct quotes (rotating cleanly across top-matching window)
  const topWindow = scoredCandidates.slice(
    0,
    Math.min(scoredCandidates.length, 12)
  );
  const selected: Quote[] = [];

  if (rotationStep > 0 && topWindow.length > 3) {
    const startOffset = (rotationStep * 3) % topWindow.length;
    for (let i = 0; i < topWindow.length && selected.length < 3; i++) {
      const candidate = topWindow[(startOffset + i) % topWindow.length].quote;
      if (!selected.some((q) => q.id === candidate.id)) {
        selected.push(candidate);
      }
    }
  } else {
    for (const item of topWindow) {
      if (!selected.some((q) => q.id === item.quote.id)) {
        selected.push(item.quote);
      }
      if (selected.length === 3) break;
    }
  }

  // Guarantee 3 quotes if collection has at least 3
  for (const fallback of allQuotes) {
    if (selected.length >= 3) break;
    if (!selected.some((q) => q.id === fallback.id)) {
      selected.push(fallback);
    }
  }

  // Ensure curated quote lookups stay fresh if custom quotes didn't override
  const recommendations: CompassRecommendation[] = selected.map((q) => {
    const resolvedQuote = quoteById.get(q.id) ?? q;
    const fitReason =
      candidateReasons.get(resolvedQuote.id) ??
      buildFallbackReason(resolvedQuote, primary, query);
    return {
      quote: resolvedQuote,
      fitReason,
    };
  });

  const reflectionQuestion =
    primary.reflectionQuestions[
      rotationStep % primary.reflectionQuestions.length
    ];
  const practicalAction =
    primary.practicalActions[rotationStep % primary.practicalActions.length];

  return {
    topicId: primary.id,
    topicLabel: primary.label,
    bearingLabel: primary.bearingLabel,
    bearingDegrees: (primary.bearingDegrees + rotationStep * 15) % 360,
    encouragement: primary.encouragement,
    recommendations,
    reflectionQuestion,
    practicalAction,
    matchedQuery: query.trim() || primary.label,
  };
}
