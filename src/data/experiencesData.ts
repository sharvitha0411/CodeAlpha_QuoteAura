import {
  AchievementProgressSnapshot,
  CollectibleRarity,
  ColorEmotionMood,
  ExperienceStats,
  Journey30State,
  Quote,
  QuoteCategory,
} from '../types/quote';

export interface CulturalQuote {
  id: string;
  language:
    | 'Tamil'
    | 'Hindi'
    | 'Japanese'
    | 'French'
    | 'Spanish'
    | 'Arabic'
    | 'Greek'
    | 'English';
  region: 'South Asia' | 'East Asia' | 'Europe' | 'Middle East' | 'Global';
  originalText: string;
  transliteration?: string;
  translation: string;
  author: string;
  culturalContext: string;
  category: QuoteCategory;
}

export const CULTURAL_QUOTES: CulturalQuote[] = [
  {
    id: 'cul-ta-01',
    language: 'Tamil',
    region: 'South Asia',
    originalText: 'யாதும் ஊரே யாவரும் கேளிர்.',
    transliteration: 'Yādum ūrē yāvarum kēḷir.',
    translation: 'Every town is our home, and every person is our kin.',
    author: 'Kaniyan Pungundranar (Purananuru)',
    culturalContext:
      'Composed over two millennia ago in classical Sangam Tamil poetry, this verse celebrates universal kinship, empathy, and seeing humanity as one shared community.',
    category: 'Wisdom',
  },
  {
    id: 'cul-ta-02',
    language: 'Tamil',
    region: 'South Asia',
    originalText: 'ஊக்கமது கைவிடேல்.',
    transliteration: 'Ūkkamadu kaiviḍēl.',
    translation: 'Never let go of enthusiasm and steady effort.',
    author: 'Avvaiyar (Aathichoodi)',
    culturalContext:
      'A classic Tamil moral aphorism taught across generations, reminding learners that quiet perseverance sustains every meaningful pursuit.',
    category: 'Motivation',
  },
  {
    id: 'cul-ta-03',
    language: 'Tamil',
    region: 'South Asia',
    originalText: 'உள்ளுவதெல்லாம் உயர்வுள்ளல்.',
    transliteration: 'Uḷḷuvatellām uyarvuḷḷal.',
    translation: 'In all that you aspire to, let your thoughts be noble and high.',
    author: 'Thiruvalluvar (Tirukkural)',
    culturalContext:
      'From the Tirukkural, one of Tamil literature’s most revered ethical works, emphasizing that the quality of our aspirations shapes the direction of our lives.',
    category: 'Success',
  },
  {
    id: 'cul-hi-01',
    language: 'Hindi',
    region: 'South Asia',
    originalText: 'जहाँ चाह वहाँ राह।',
    transliteration: 'Jahān chāh wahān rāh.',
    translation: 'Where there is heartfelt will, a path reveals itself.',
    author: 'Traditional Hindi Proverb',
    culturalContext:
      'A widely cherished South Asian saying reminding people that earnest determination often uncovers possibilities that hesitation overlooks.',
    category: 'Motivation',
  },
  {
    id: 'cul-hi-02',
    language: 'Hindi',
    region: 'South Asia',
    originalText: 'धीरे धीरे रे मना, धीरे सब कुछ होय।',
    transliteration: 'Dhīre dhīre re manā, dhīre sab kuch hoy.',
    translation: 'Slowly, O mind, slowly everything unfolds in its true season.',
    author: 'Sant Kabir',
    culturalContext:
      'From the couplets (dohas) of mystic poet Kabir, contrasting rushed impatience with the patient ripening of fruit on a tree.',
    category: 'Wisdom',
  },
  {
    id: 'cul-hi-03',
    language: 'Hindi',
    region: 'South Asia',
    originalText: 'अंधकार को कोसने से अच्छा है एक दिया जलाना।',
    transliteration: 'Andhakār ko kosne se achhā hai ek diyā jalānā.',
    translation: 'Better than cursing the darkness is lighting a single small lamp.',
    author: 'Traditional Saying',
    culturalContext:
      'Rooted in the imagery of lighting a clay diya lamp, symbolizing constructive action over passive complaint.',
    category: 'Confidence',
  },
  {
    id: 'cul-ja-01',
    language: 'Japanese',
    region: 'East Asia',
    originalText: '七転び八起き。',
    transliteration: 'Nanakorobi yaoki.',
    translation: 'Fall seven times, rise eight.',
    author: 'Traditional Japanese Proverb',
    culturalContext:
      'Often associated with the Daruma doll tradition, this proverb honors resilience—treating setbacks as natural chapters of mastery.',
    category: 'Motivation',
  },
  {
    id: 'cul-ja-02',
    language: 'Japanese',
    region: 'East Asia',
    originalText: '一期一会。',
    transliteration: 'Ichi-go ichi-e.',
    translation: 'One time, one meeting—treasure every encounter as unrepeatable.',
    author: 'Japanese Tea Tradition',
    culturalContext:
      'Central to Japanese tea ceremony mindfulness, teaching deep presence and gratitude because no exact moment ever repeats identically.',
    category: 'Life',
  },
  {
    id: 'cul-ja-03',
    language: 'Japanese',
    region: 'East Asia',
    originalText: '千里の道も一歩から。',
    transliteration: 'Senri no michi mo ippo kara.',
    translation: 'Even a journey of a thousand miles begins with a single step.',
    author: 'East Asian Proverb (after Laozi)',
    culturalContext:
      'Cherished across East Asian philosophy as an antidote to overwhelm: monumental goals shrink into doable first footsteps.',
    category: 'Success',
  },
  {
    id: 'cul-fr-01',
    language: 'French',
    region: 'Europe',
    originalText: 'Petit à petit, l’oiseau fait son nid.',
    translation: 'Little by little, the bird builds its nest.',
    author: 'Traditional French Proverb',
    culturalContext:
      'A gentle French idiom celebrating patient craftsmanship and consistent small habits that accumulate into something enduring.',
    category: 'Success',
  },
  {
    id: 'cul-fr-02',
    language: 'French',
    region: 'Europe',
    originalText:
      'Au milieu de l’hiver, j’ai découvert en moi un invincible été.',
    translation:
      'In the midst of winter, I found there was, within me, an invincible summer.',
    author: 'Albert Camus',
    culturalContext:
      'Written in Camus’s lyrical essay "Return to Tipasa", reflecting inner warmth and quiet endurance even during bleak seasons.',
    category: 'Confidence',
  },
  {
    id: 'cul-fr-03',
    language: 'French',
    region: 'Europe',
    originalText: 'Le bonheur est souvent la seule chose qu’on puisse donner sans l’avoir.',
    translation: 'Happiness is often the only thing we can give even when we feel short of it.',
    author: 'Voltaire (attributed tradition)',
    culturalContext:
      'In French literary culture, offering warmth or kindness to others frequently rekindles joy inside oneself.',
    category: 'Happiness',
  },
  {
    id: 'cul-es-01',
    language: 'Spanish',
    region: 'Europe',
    originalText: 'Caminante, no hay camino, se hace camino al andar.',
    translation: 'Traveler, there is no pre-made road; the road is made by walking.',
    author: 'Antonio Machado',
    culturalContext:
      'From Spanish poet Antonio Machado’s "Proverbios y cantares", encouraging courage when stepping into uncharted territory.',
    category: 'Life',
  },
  {
    id: 'cul-es-02',
    language: 'Spanish',
    region: 'Europe',
    originalText: 'Al mal tiempo, buena cara.',
    translation: 'To stormy weather, show a steady, hopeful face.',
    author: 'Traditional Spanish Proverb',
    culturalContext:
      'A staple across the Spanish-speaking world, emphasizing composure, humor, and dignity when external circumstances turn difficult.',
    category: 'Happiness',
  },
  {
    id: 'cul-ar-01',
    language: 'Arabic',
    region: 'Middle East',
    originalText: 'الصبر مفتاح الفرج.',
    transliteration: 'Aṣ-ṣabru miftāḥu al-faraj.',
    translation: 'Patience is the key to relief and opening.',
    author: 'Traditional Arabic Proverb',
    culturalContext:
      'In Arabic literary heritage, "sabr" conveys active steadfastness—staying grounded while waiting for a closed door to open.',
    category: 'Wisdom',
  },
  {
    id: 'cul-ar-02',
    language: 'Arabic',
    region: 'Middle East',
    originalText: 'من جدّ وجد، ومن زرع حصد.',
    transliteration: 'Man jadda wajada, wa man zara‘a ḥaṣad.',
    translation: 'Whoever strives sincerely finds, and whoever sows harvests.',
    author: 'Traditional Arabic Proverb',
    culturalContext:
      'A classic rhythmic couplet pairing dedicated effort with natural harvest—reminding learners that honest work bears fruit.',
    category: 'Success',
  },
  {
    id: 'cul-el-01',
    language: 'Greek',
    region: 'Europe',
    originalText: 'Γνῶθι σεαυτόν.',
    transliteration: 'Gnōthi seautón.',
    translation: 'Know thyself.',
    author: 'Ancient Delphic Maxim',
    culturalContext:
      'Inscribed at the Temple of Apollo at Delphi, serving as a timeless cornerstone of self-reflection and mindful living.',
    category: 'Wisdom',
  },
  {
    id: 'cul-en-01',
    language: 'English',
    region: 'Global',
    originalText: 'Smooth seas do not make skillful sailors.',
    translation: 'Smooth seas do not make skillful sailors.',
    author: 'Traditional Maritime Proverb',
    culturalContext:
      'Used widely across seafaring traditions to honor how challenging waters sharpen poise, judgment, and capability.',
    category: 'Confidence',
  },
  {
    id: 'cul-en-02',
    language: 'English',
    region: 'Global',
    originalText: 'The best time to plant a tree was twenty years ago. The second best time is today.',
    translation: 'The best time to plant a tree was twenty years ago. The second best time is today.',
    author: 'Traditional Proverb',
    culturalContext:
      'A beloved global proverb against regret, redirecting focus from missed past opportunities toward what you can begin today.',
    category: 'Motivation',
  },
];

export interface StoryOutcome {
  title: string;
  encouragement: string;
  quoteCategory: QuoteCategory;
  reflectionQuestion: string;
  practicalAction: string;
}

export interface StoryStepOption {
  label: string;
  nextStep?: {
    prompt: string;
    options: { label: string; outcome: StoryOutcome }[];
  };
  outcome?: StoryOutcome;
}

export interface StoryScenario {
  id: string;
  title: string;
  subtitle: string;
  firstPrompt: string;
  options: StoryStepOption[];
}

export const STORY_SCENARIOS: StoryScenario[] = [
  {
    id: 'career-confusion',
    title: 'Navigating Career Crossroads',
    subtitle: 'Unsure which direction fits your energy and strengths',
    firstPrompt: 'What feels heaviest about your career decision right now?',
    options: [
      {
        label: 'I have too many ideas and feel paralyzed',
        nextStep: {
          prompt: 'If you treated the next 30 days as a low-stakes experiment, how would you test one idea?',
          options: [
            {
              label: 'Shadow or talk to someone doing that work',
              outcome: {
                title: 'Curiosity Over Certainty',
                encouragement:
                  'Clarity rarely comes from overthinking alone—conversations turn abstract options into real human stories.',
                quoteCategory: 'Wisdom',
                reflectionQuestion:
                  'Whose real-world experience could teach me more in 20 minutes than a week of guessing?',
                practicalAction:
                  'Send one short, respectful message to a peer or mentor asking one thoughtful question today.',
              },
            },
            {
              label: 'Build a tiny weekend project to test my interest',
              outcome: {
                title: 'Learn by Making',
                encouragement:
                  'Small hands-on experiments reveal whether you enjoy the daily craft, not just the idea of it.',
                quoteCategory: 'Technology',
                reflectionQuestion:
                  'What is the smallest tangible prototype or sample I can finish in 2 hours?',
                practicalAction:
                  'Block 45 minutes this week to create one rough draft or test piece.',
              },
            },
          ],
        },
      },
      {
        label: 'I worry I am falling behind peers',
        nextStep: {
          prompt: 'When you mute comparison for a moment, what kind of work genuinely energizes you?',
          options: [
            {
              label: 'Creative problem-solving and building',
              outcome: {
                title: 'Your Own Timeline',
                encouragement:
                  'Every meaningful career unfolds at its own cadence. Depth compounds faster than rushed imitation.',
                quoteCategory: 'Confidence',
                reflectionQuestion:
                  'What skill am I quietly improving today that I will thank myself for a year from now?',
                practicalAction:
                  'Write down three strengths you enjoy using, then schedule 30 minutes to practice one.',
              },
            },
            {
              label: 'Helping people and steadying teams',
              outcome: {
                title: 'Quiet Leadership',
                encouragement:
                  'Reliability, empathy, and thoughtful communication are rare superpowers in any field.',
                quoteCategory: 'Success',
                reflectionQuestion:
                  'Where did my calm presence or support make someone else’s week noticeably lighter?',
                practicalAction:
                  'Take initiative on one collaborative task or offer clear help where a team feels stuck.',
              },
            },
          ],
        },
      },
    ],
  },
  {
    id: 'lack-of-motivation',
    title: 'Rebuilding Lost Momentum',
    subtitle: 'When energy feels low and starting seems hard',
    firstPrompt: 'What kind of resistance are you noticing today?',
    options: [
      {
        label: 'The task looks too big so I keep putting it off',
        nextStep: {
          prompt: 'What would shrink this task down to something so light you could start in two minutes?',
          options: [
            {
              label: 'Commit to just 5 focused minutes',
              outcome: {
                title: 'The Five-Minute Spark',
                encouragement:
                  'Action often precedes motivation, not the other way around. Starting gently breaks inertia.',
                quoteCategory: 'Motivation',
                reflectionQuestion:
                  'What is the very first 5-minute action I can complete without waiting to feel inspired?',
                practicalAction:
                  'Set a 5-minute timer, clear distractions, and work strictly on the opening step.',
              },
            },
            {
              label: 'Break it into 3 tiny checklists',
              outcome: {
                title: 'Small Wins Compound',
                encouragement:
                  'Checking off one tiny piece signals progress to your brain and restores calm momentum.',
                quoteCategory: 'Success',
                reflectionQuestion:
                  'Which single mini-step would create the biggest sense of relief once done?',
                practicalAction:
                  'Write 3 tiny steps on paper and finish only step #1 before noon.',
              },
            },
          ],
        },
      },
      {
        label: 'I feel mentally drained and burnt out',
        outcome: {
          title: 'Rest Is Fuel, Not Quitting',
          encouragement:
            'Sometimes low motivation is simply a tired mind asking for genuine recovery before the next climb.',
          quoteCategory: 'Life',
          reflectionQuestion:
            'What would true, guilt-free rest look like for the next hour?',
          practicalAction:
            'Step away from screens for 15 minutes, hydrate, stretch, and return to just one gentle priority.',
        },
      },
    ],
  },
  {
    id: 'friendship-problems',
    title: 'Untangling Friendship Tension',
    subtitle: 'Handling distance, misunderstandings, or unspoken hurt',
    firstPrompt: 'What is happening between you and this friend?',
    options: [
      {
        label: 'There was an awkward misunderstanding',
        outcome: {
          title: 'Gentle Honesty',
          encouragement:
            'Clear kindness dissolves stories our minds invent in silence. Most good friendships survive honest care.',
          quoteCategory: 'Happiness',
          reflectionQuestion:
            'How can I share how I felt using calm "I" statements without blaming?',
          practicalAction:
            'Send a warm, low-pressure note: "Hey, I value our friendship—want to catch up when you have space?"',
        },
      },
      {
        label: 'We seem to be drifting apart naturally',
        outcome: {
          title: 'Graceful Seasons',
          encouragement:
            'Not every change means failure; people evolve through new chapters while cherishing shared memories.',
          quoteCategory: 'Wisdom',
          reflectionQuestion:
            'What gratitude can I hold for how this friendship shaped me, even as rhythms shift?',
          practicalAction:
            'Reach out with a brief appreciative memory or focus energy on nurturing reciprocal connections.',
        },
      },
    ],
  },
  {
    id: 'confidence-issues',
    title: 'Stepping Out of Self-Doubt',
    subtitle: 'Finding your voice when imposter syndrome whispers',
    firstPrompt: 'Where is self-doubt showing up strongest?',
    options: [
      {
        label: 'Speaking up or sharing my work publicly',
        outcome: {
          title: 'Courage Before Polish',
          encouragement:
            'Your perspective does not need to be flawless to help or resonate with someone else.',
          quoteCategory: 'Confidence',
          reflectionQuestion:
            'What would I share or say today if I cared 20% less about sounding perfect?',
          practicalAction:
            'Share one honest thought, question, or draft with a trusted person today.',
        },
      },
      {
        label: 'Doubting whether I am capable enough',
        outcome: {
          title: 'Evidence Over Fear',
          encouragement:
            'Self-doubt forgets every past challenge you already navigated. Look at your track record.',
          quoteCategory: 'Confidence',
          reflectionQuestion:
            'What hard thing did I once think I could not handle—yet eventually learned to do?',
          practicalAction:
            'List 3 moments you solved a difficult problem, and keep that note nearby.',
        },
      },
    ],
  },
  {
    id: 'fear-of-failure',
    title: 'Facing the Fear of Failure',
    subtitle: 'Moving forward even when outcomes feel uncertain',
    firstPrompt: 'What happens if you try and it does not go perfectly?',
    options: [
      {
        label: 'I am afraid others will judge the stumble',
        outcome: {
          title: 'In the Arena',
          encouragement:
            'People who build meaningful things rarely worry about imperfect attempts—only spectators stay spotless.',
          quoteCategory: 'Confidence',
          reflectionQuestion:
            'Will anyone care about a small stumble a year from now, compared to not trying at all?',
          practicalAction:
            'Take one visible step today and treat feedback as data rather than a verdict.',
        },
      },
      {
        label: 'I hate feeling like a beginner again',
        outcome: {
          title: 'The Beginner’s Privilege',
          encouragement:
            'Every expert started clumsy. Being a beginner means you are actively expanding your horizon.',
          quoteCategory: 'Wisdom',
          reflectionQuestion:
            'What excites me about learning this craft from scratch with fresh eyes?',
          practicalAction:
            'Celebrate one clumsy first draft or practice session today as proof you began.',
        },
      },
    ],
  },
  {
    id: 'personal-goal',
    title: 'Sustaining a Personal Goal',
    subtitle: 'Turning big intentions into steady everyday reality',
    firstPrompt: 'What does your goal need most right now?',
    options: [
      {
        label: 'A realistic daily rhythm I can actually keep',
        outcome: {
          title: 'Consistency Beats Intensity',
          encouragement:
            'Twenty quiet minutes four times a week outlasts an exhausting sprint every single time.',
          quoteCategory: 'Motivation',
          reflectionQuestion:
            'What minimum daily habit can I uphold even on my busiest Tuesday?',
          practicalAction:
            'Anchor your habit right after an existing routine (morning tea, lunch walk, or evening wind-down).',
        },
      },
      {
        label: 'Reconnect with why I started',
        outcome: {
          title: 'Purpose Anchors Effort',
          encouragement:
            'When the "how" feels tedious, remembering the "who" and "why" restores quiet energy.',
          quoteCategory: 'Life',
          reflectionQuestion:
            'How will achieving this goal make everyday life richer for me or those around me?',
          practicalAction:
            'Write your personal "why" in one sentence and attach it to your goal in QuoteAura.',
        },
      },
    ],
  },
];

export interface JourneyDaySpec {
  day: number;
  title: string;
  category: QuoteCategory;
  reflectionQuestion: string;
  challenge: string;
}

export const JOURNEY_30_DAYS: JourneyDaySpec[] = [
  { day: 1, title: 'Fresh Beginning', category: 'Motivation', reflectionQuestion: 'What intention do you want guiding your next 30 days?', challenge: 'Write one clear focus sentence for this month.' },
  { day: 2, title: 'Notice Small Joys', category: 'Happiness', reflectionQuestion: 'What tiny ordinary detail brought warmth to today?', challenge: 'Name three small moments you appreciated before evening.' },
  { day: 3, title: 'Quiet Courage', category: 'Confidence', reflectionQuestion: 'Where could a calm 10% boost of bravery help you today?', challenge: 'Say yes to one thing you usually overthink.' },
  { day: 4, title: 'Mindful Pace', category: 'Life', reflectionQuestion: 'Are you rushing anywhere that deserves patience instead?', challenge: 'Spend 10 unhurried minutes away from notifications.' },
  { day: 5, title: 'Learn with Curiosity', category: 'Wisdom', reflectionQuestion: 'What question has been sitting on your mind lately?', challenge: 'Read or explore one topic purely out of curiosity.' },
  { day: 6, title: 'Craft & Persistence', category: 'Success', reflectionQuestion: 'What skill rewards you most when practiced steadily?', challenge: 'Dedicate 20 focused minutes to your main craft or study.' },
  { day: 7, title: 'Week One Check-In', category: 'Wisdom', reflectionQuestion: 'What shifted in your mindset over your first seven days?', challenge: 'Save one favorite quote from this week into your Journal.' },
  { day: 8, title: 'Digital Calm', category: 'Technology', reflectionQuestion: 'How can your tools serve your peace rather than steal attention?', challenge: 'Create a 30-minute screen-free window today.' },
  { day: 9, title: 'Kindness Outward', category: 'Happiness', reflectionQuestion: 'Who deserves a genuine thank-you from you this week?', challenge: 'Send an encouraging text or note to someone.' },
  { day: 10, title: 'Start Before Ready', category: 'Motivation', reflectionQuestion: 'What task are you waiting to feel "ready" to begin?', challenge: 'Work on it for just 5 minutes right after reading this.' },
  { day: 11, title: 'Self-Trust', category: 'Confidence', reflectionQuestion: 'What promise to yourself have you kept recently?', challenge: 'Honor one small personal commitment before bedtime.' },
  { day: 12, title: 'Perspective Shift', category: 'Life', reflectionQuestion: 'How might today’s frustration look five years from now?', challenge: 'Reframe one annoyance into a lesson or patience rep.' },
  { day: 13, title: 'Deep Focus', category: 'Success', reflectionQuestion: 'What single priority matters more than ten minor tasks?', challenge: 'Complete your top task before checking social feeds.' },
  { day: 14, title: 'Midpoint Breath', category: 'Happiness', reflectionQuestion: 'What deserves celebration in how far you have come?', challenge: 'Take a mindful walk or listen to calming ambience.' },
  { day: 15, title: 'Halfway Clarity', category: 'Wisdom', reflectionQuestion: 'What habit is starting to feel natural now?', challenge: 'Trim one distraction that no longer aligns with you.' },
  { day: 16, title: 'Creative Spark', category: 'Technology', reflectionQuestion: 'What new idea could you sketch without judging it?', challenge: 'Try Quote Remix or write a brief creative note.' },
  { day: 17, title: 'Steady Resilience', category: 'Motivation', reflectionQuestion: 'How have past setbacks quietly strengthened your footing?', challenge: 'Pick up one paused project and take one small step.' },
  { day: 18, title: 'Inner Voice', category: 'Confidence', reflectionQuestion: 'Would you talk to a close friend the way you talked to yourself today?', challenge: 'Replace one harsh self-critique with fair encouragement.' },
  { day: 19, title: 'Listening Deeply', category: 'Wisdom', reflectionQuestion: 'When did you last listen without preparing your reply?', challenge: 'Give someone your full, undivided attention in conversation.' },
  { day: 20, title: 'Action Over Doubt', category: 'Success', reflectionQuestion: 'Which uncertainty can only be answered by trying?', challenge: 'Ship, send, or test one small piece of work today.' },
  { day: 21, title: 'Three-Week Milestone', category: 'Life', reflectionQuestion: 'What feels lighter today than on Day 1?', challenge: 'Revisit a Day 1–7 reflection or write a brief note.' },
  { day: 22, title: 'Gentle Gratitude', category: 'Happiness', reflectionQuestion: 'What strength in your body or mind worked hard for you today?', challenge: 'Write down two things you thank your mind or body for.' },
  { day: 23, title: 'Bold Boundaries', category: 'Confidence', reflectionQuestion: 'Where do you need a respectful, clear boundary?', challenge: 'Say no gracefully to one low-priority demand.' },
  { day: 24, title: 'Intentional Tools', category: 'Technology', reflectionQuestion: 'How can technology help you build something meaningful this month?', challenge: 'Organize one digital space or bookmark folder calmly.' },
  { day: 25, title: 'Sustained Drive', category: 'Motivation', reflectionQuestion: 'What keeps you going when novelty wears off?', challenge: 'Check off one milestone on a personal goal.' },
  { day: 26, title: 'Embrace Imperfection', category: 'Life', reflectionQuestion: 'Where is perfectionism slowing down honest progress?', challenge: 'Leave something "good enough" and move forward.' },
  { day: 27, title: 'Quiet Mastery', category: 'Success', reflectionQuestion: 'What foundational detail did you improve this week?', challenge: 'Refine one small habit you want to carry beyond Day 30.' },
  { day: 28, title: 'Shared Light', category: 'Happiness', reflectionQuestion: 'Which quote from QuoteAura would brighten someone else’s day?', challenge: 'Share or copy a meaningful quote for a friend.' },
  { day: 29, title: 'Looking Ahead', category: 'Wisdom', reflectionQuestion: 'What message would you seal for yourself six months from now?', challenge: 'Draft a short note to your future self.' },
  { day: 30, title: 'Journey Fulfilled', category: 'Confidence', reflectionQuestion: 'Who are you becoming through consistent daily reflection?', challenge: 'Celebrate completing all 30 days and set your next horizon.' },
];

export interface CollectibleDefinition {
  id: string;
  title: string;
  description: string;
  rarity: CollectibleRarity;
  unlockCondition: string;
  categoryLabel: string;
  target: number;
  getCurrent: (ctx: CollectibleEvalContext) => number;
}

export interface CollectibleEvalContext {
  snapshot: AchievementProgressSnapshot;
  experienceStats: ExperienceStats;
  journeyCompletedDays: number;
  goalsCompleted: number;
  remixesCount: number;
  artworksCount: number;
  puzzleGamesPlayed: number;
}

export const QUOTE_COLLECTIBLES: CollectibleDefinition[] = [
  {
    id: 'col-spark-seed',
    title: 'First Spark Card',
    description: 'An illuminated card marking your opening moment of reflection.',
    rarity: 'Common',
    unlockCondition: 'View at least 1 quote',
    categoryLabel: 'Discovery',
    target: 1,
    getCurrent: (c) => c.snapshot.quotesViewedCount,
  },
  {
    id: 'col-bookmark-feather',
    title: 'Velvet Bookmark',
    description: 'Woven for readers who keep resonant words close at hand.',
    rarity: 'Common',
    unlockCondition: 'Save 3 favorite quotes',
    categoryLabel: 'Curation',
    target: 3,
    getCurrent: (c) => c.snapshot.favoritesCount,
  },
  {
    id: 'col-ink-quill',
    title: 'Quiet Quill Token',
    description: 'Awarded when personal thoughts first meet the page.',
    rarity: 'Common',
    unlockCondition: 'Write 1 journal entry',
    categoryLabel: 'Reflection',
    target: 1,
    getCurrent: (c) => c.snapshot.journalCount,
  },
  {
    id: 'col-fortune-charm',
    title: 'Starlight Fortune Charm',
    description: 'Drawn from the mystery of the Quote Fortune Box.',
    rarity: 'Common',
    unlockCondition: 'Open 3 fortunes in Quote Fortune Box',
    categoryLabel: 'Experience',
    target: 3,
    getCurrent: (c) => c.experienceStats.fortunesOpened,
  },
  {
    id: 'col-puzzle-prism',
    title: 'Wordsmith Prism',
    description: 'Earned by sharpening memory through playful quote puzzles.',
    rarity: 'Rare',
    unlockCondition: 'Complete 3 Quote Puzzle games',
    categoryLabel: 'Play',
    target: 3,
    getCurrent: (c) => c.puzzleGamesPlayed,
  },
  {
    id: 'col-ember-lantern',
    title: 'Three-Dawn Lantern',
    description: 'Burns steadily across three consecutive days of inspiration.',
    rarity: 'Rare',
    unlockCondition: 'Reach a 3-day quote streak',
    categoryLabel: 'Consistency',
    target: 3,
    getCurrent: (c) => c.snapshot.bestStreak,
  },
  {
    id: 'col-veil-mirror',
    title: 'Veilbreaker Mirror',
    description: 'Revealed by trusting your intuition in Blind Quote Reveal.',
    rarity: 'Rare',
    unlockCondition: 'Reveal 5 blind quotes',
    categoryLabel: 'Intuition',
    target: 5,
    getCurrent: (c) => c.experienceStats.blindRevealsCount,
  },
  {
    id: 'col-chroma-canvas',
    title: 'Chromatic Aura Print',
    description: 'A bespoke emotional palette captured and preserved.',
    rarity: 'Rare',
    unlockCondition: 'Save 2 Quote Color Emotion artworks',
    categoryLabel: 'Creativity',
    target: 2,
    getCurrent: (c) => c.artworksCount,
  },
  {
    id: 'col-curator-folio',
    title: 'Curator’s Folio',
    description: 'A prized anthology of ten deeply treasured quotes.',
    rarity: 'Epic',
    unlockCondition: 'Save 10 favorite quotes',
    categoryLabel: 'Curation',
    target: 10,
    getCurrent: (c) => c.snapshot.favoritesCount,
  },
  {
    id: 'col-week-compass',
    title: 'Seven-Star Astrolabe',
    description: 'Charts seven unbroken days of mindful quote discovery.',
    rarity: 'Epic',
    unlockCondition: 'Reach a 7-day quote streak',
    categoryLabel: 'Consistency',
    target: 7,
    getCurrent: (c) => c.snapshot.bestStreak,
  },
  {
    id: 'col-remix-crest',
    title: 'Alchemist’s Crest',
    description: 'Crafted by weaving original thoughts in Quote Remix.',
    rarity: 'Epic',
    unlockCondition: 'Save 3 original quote remixes',
    categoryLabel: 'Creativity',
    target: 3,
    getCurrent: (c) => c.remixesCount,
  },
  {
    id: 'col-story-scroll',
    title: 'Pathfinder Scroll',
    description: 'Earned by exploring branching wisdom in Choose Your Story.',
    rarity: 'Epic',
    unlockCondition: 'Complete 3 interactive stories',
    categoryLabel: 'Experience',
    target: 3,
    getCurrent: (c) => c.experienceStats.storiesCompleted,
  },
  {
    id: 'col-goal-crown',
    title: 'Summit Laurel',
    description: 'Honors turning inspiration into a completed personal goal.',
    rarity: 'Epic',
    unlockCondition: 'Complete 1 goal in Goal Tracker',
    categoryLabel: 'Growth',
    target: 1,
    getCurrent: (c) => c.goalsCompleted,
  },
  {
    id: 'col-journey-half',
    title: 'Horizon Meridian',
    description: 'Awarded halfway through the 30-Day Inspiration Journey.',
    rarity: 'Legendary',
    unlockCondition: 'Complete 15 days in the 30-Day Journey',
    categoryLabel: 'Growth',
    target: 15,
    getCurrent: (c) => c.journeyCompletedDays,
  },
  {
    id: 'col-archive-star',
    title: 'Archivist’s Constellation',
    description: 'For dedicated thinkers who keep twenty-five favorites and five reflections.',
    rarity: 'Legendary',
    unlockCondition: 'Save 25 favorite quotes',
    categoryLabel: 'Mastery',
    target: 25,
    getCurrent: (c) => c.snapshot.favoritesCount,
  },
  {
    id: 'col-journey-master',
    title: 'Celestial Crown of QuoteAura',
    description: 'The rarest emblem, celebrating all 30 days of intentional reflection.',
    rarity: 'Legendary',
    unlockCondition: 'Complete all 30 days of the Inspiration Journey',
    categoryLabel: 'Mastery',
    target: 30,
    getCurrent: (c) => c.journeyCompletedDays,
  },
];

export const REMIX_PHRASE_BLOCKS = {
  beginnings: [
    'Even on quiet mornings,',
    'When the path feels uncertain,',
    'Every small step forward',
    'Behind every bold beginning',
    'Trust the gentle rhythm that',
    'With steady patience,',
    'Inside each ordinary day',
    'Courage whispers that',
  ],
  motivational: [
    'perseverance',
    'quiet discipline',
    'unwavering hope',
    'steady curiosity',
    'kind resilience',
    'brave action',
    'clarity',
    'purposeful effort',
  ],
  emotional: [
    'warms the tired heart',
    'turns doubt into wonder',
    'anchors a restless mind',
    'heals yesterday’s weight',
    'sparks peaceful confidence',
    'brightens unseen corners',
    'honors how far you’ve come',
  ],
  action: [
    'begin right where you stand',
    'keep showing up gently',
    'choose growth over fear',
    'protect your creative focus',
    'let small progress compound',
    'speak kindly to yourself',
    'plant seeds for tomorrow',
  ],
  endings: [
    'and watch your horizon widen.',
    '— one honest moment at a time.',
    'until your confidence speaks for itself.',
    'because your story is still unfolding.',
    'with grace and quiet strength.',
    'and let today be enough.',
  ],
};

export interface EmotionPaletteSpec {
  id: string;
  name: string;
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  accentA: string;
  accentB: string;
  textColor: string;
  subTextColor: string;
}

export const COLOR_EMOTION_PALETTES: Record<
  ColorEmotionMood,
  EmotionPaletteSpec[]
> = {
  Peace: [
    {
      id: 'peace-mist',
      name: 'Lavender Mist',
      bgStart: '#f4f0fc',
      bgMid: '#e6eef8',
      bgEnd: '#e8f4ee',
      accentA: '#8c7de8',
      accentB: '#7ab8a3',
      textColor: '#1f2330',
      subTextColor: '#545b6e',
    },
    {
      id: 'peace-twilight',
      name: 'Still Pond',
      bgStart: '#18222d',
      bgMid: '#243447',
      bgEnd: '#1f2e2b',
      accentA: '#8ecae6',
      accentB: '#b8b2f5',
      textColor: '#f3f7fa',
      subTextColor: '#b7c8d6',
    },
  ],
  Happiness: [
    {
      id: 'happy-sunbeam',
      name: 'Warm Sunbeam',
      bgStart: '#fff8e8',
      bgMid: '#fde6cc',
      bgEnd: '#fbd8d4',
      accentA: '#eba04d',
      accentB: '#e67e73',
      textColor: '#2d2018',
      subTextColor: '#6b4f41',
    },
    {
      id: 'happy-meadow',
      name: 'Golden Meadow',
      bgStart: '#fdf9e9',
      bgMid: '#eef6da',
      bgEnd: '#fce8d5',
      accentA: '#d99b26',
      accentB: '#6ba87d',
      textColor: '#24291b',
      subTextColor: '#58614a',
    },
  ],
  Courage: [
    {
      id: 'courage-ember',
      name: 'Ember Dawn',
      bgStart: '#231622',
      bgMid: '#3d1f2d',
      bgEnd: '#5b2e26',
      accentA: '#f28b66',
      accentB: '#f4c26b',
      textColor: '#fdf6f2',
      subTextColor: '#e2c4b8',
    },
    {
      id: 'courage-terracotta',
      name: 'Rising Sun',
      bgStart: '#fdf1ea',
      bgMid: '#f7d5c4',
      bgEnd: '#efe2f8',
      accentA: '#c95c3c',
      accentB: '#745cc9',
      textColor: '#2a1b17',
      subTextColor: '#694b43',
    },
  ],
  Sadness: [
    {
      id: 'sad-rain',
      name: 'Evening Rain',
      bgStart: '#141926',
      bgMid: '#1f273d',
      bgEnd: '#272940',
      accentA: '#7a98d4',
      accentB: '#a395d8',
      textColor: '#eef2fa',
      subTextColor: '#aeb9d0',
    },
    {
      id: 'sad-silver',
      name: 'Silver Cloud',
      bgStart: '#edf1f7',
      bgMid: '#dde4ef',
      bgEnd: '#e6e2f2',
      accentA: '#657aa8',
      accentB: '#8c7ec2',
      textColor: '#1f2533',
      subTextColor: '#566078',
    },
  ],
  Ambition: [
    {
      id: 'ambition-indigo',
      name: 'Obsidian Gold',
      bgStart: '#141320',
      bgMid: '#231e3d',
      bgEnd: '#2b2438',
      accentA: '#e6b35a',
      accentB: '#8e7cf0',
      textColor: '#faf7f0',
      subTextColor: '#cbc3dc',
    },
    {
      id: 'ambition-ivory',
      name: 'Summit Ivory',
      bgStart: '#faf6ef',
      bgMid: '#ede6f9',
      bgEnd: '#f7ead6',
      accentA: '#5f4bc4',
      accentB: '#c88c32',
      textColor: '#1e1b29',
      subTextColor: '#58526b',
    },
  ],
  Love: [
    {
      id: 'love-blush',
      name: 'Rose Velvet',
      bgStart: '#fdf0f1',
      bgMid: '#f9dbe0',
      bgEnd: '#f3e5f8',
      accentA: '#d46b7e',
      accentB: '#9e74d4',
      textColor: '#2b1c21',
      subTextColor: '#6b4d57',
    },
    {
      id: 'love-plum',
      name: 'Midnight Rose',
      bgStart: '#23141c',
      bgMid: '#3a1d2c',
      bgEnd: '#291c33',
      accentA: '#eb8ca0',
      accentB: '#f2be99',
      textColor: '#fdf4f6',
      subTextColor: '#dfc0c8',
    },
  ],
  Hope: [
    {
      id: 'hope-aurora',
      name: 'Spring Aurora',
      bgStart: '#eef9f4',
      bgMid: '#e6f0fc',
      bgEnd: '#fcf3e3',
      accentA: '#4da37e',
      accentB: '#e0a44d',
      textColor: '#1c2823',
      subTextColor: '#4f635a',
    },
    {
      id: 'hope-starlight',
      name: 'Starlight Horizon',
      bgStart: '#171d2b',
      bgMid: '#213042',
      bgEnd: '#2e2a45',
      accentA: '#7cd9b4',
      accentB: '#f5d08a',
      textColor: '#f4f9f7',
      subTextColor: '#b7ccc6',
    },
  ],
  Confidence: [
    {
      id: 'conf-royal',
      name: 'Royal Lavender',
      bgStart: '#f4effc',
      bgMid: '#e2d7fa',
      bgEnd: '#fae8de',
      accentA: '#644ec7',
      accentB: '#d67a5c',
      textColor: '#1e1a2c',
      subTextColor: '#554d6b',
    },
    {
      id: 'conf-cosmos',
      name: 'Deep Violet',
      bgStart: '#171326',
      bgMid: '#2b2048',
      bgEnd: '#35223b',
      accentA: '#b29ef8',
      accentB: '#f2a488',
      textColor: '#f8f5ff',
      subTextColor: '#c9bee6',
    },
  ],
};

export function pickQuoteForTheme(
  allQuotes: Quote[],
  category: QuoteCategory,
  excludeIds: Set<string> = new Set()
): Quote {
  const pool = allQuotes.filter(
    (q) => q.category === category && !excludeIds.has(q.id)
  );
  const candidates =
    pool.length > 0
      ? pool
      : allQuotes.filter((q) => q.category === category);
  const finalPool = candidates.length > 0 ? candidates : allQuotes;
  return finalPool[Math.floor(Math.random() * finalPool.length)];
}
