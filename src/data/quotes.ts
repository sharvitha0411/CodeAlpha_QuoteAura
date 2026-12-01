import { CategoryFilter, DailyChallenge, MoodType, Quote, QuoteCategory } from '../types/quote';

export const QUOTE_CATEGORIES: QuoteCategory[] = [
  'Motivation',
  'Success',
  'Life',
  'Happiness',
  'Confidence',
  'Wisdom',
  'Technology',
];

export const CATEGORY_FILTERS: CategoryFilter[] = ['All', ...QUOTE_CATEGORIES];

export const QUOTES: Quote[] = [
  // Motivation (16)
  {
    id: 'mot-01',
    text: 'The secret of getting ahead is getting started.',
    author: 'Mark Twain',
    category: 'Motivation',
  },
  {
    id: 'mot-02',
    text: 'It does not matter how slowly you go as long as you do not stop.',
    author: 'Confucius',
    category: 'Motivation',
  },
  {
    id: 'mot-03',
    text: 'Do what you can, with what you have, where you are.',
    author: 'Theodore Roosevelt',
    category: 'Motivation',
  },
  {
    id: 'mot-04',
    text: 'Start where you are. Use what you have. Do what you can.',
    author: 'Arthur Ashe',
    category: 'Motivation',
  },
  {
    id: 'mot-05',
    text: 'What you get by achieving your goals is not as important as what you become by achieving your goals.',
    author: 'Zig Ziglar',
    category: 'Motivation',
  },
  {
    id: 'mot-06',
    text: 'Hardships often prepare ordinary people for an extraordinary destiny.',
    author: 'C. S. Lewis',
    category: 'Motivation',
  },
  {
    id: 'mot-07',
    text: 'You are never too old to set another goal or to dream a new dream.',
    author: 'C. S. Lewis',
    category: 'Motivation',
  },
  {
    id: 'mot-08',
    text: 'Action is the foundational key to all success.',
    author: 'Pablo Picasso',
    category: 'Motivation',
  },
  {
    id: 'mot-09',
    text: 'Act as if what you do makes a difference. It does.',
    author: 'William James',
    category: 'Motivation',
  },
  {
    id: 'mot-10',
    text: 'Don’t watch the clock; do what it does. Keep going.',
    author: 'Sam Levenson',
    category: 'Motivation',
  },
  {
    id: 'mot-11',
    text: 'Everything you’ve ever wanted is on the other side of fear.',
    author: 'George Addair',
    category: 'Motivation',
  },
  {
    id: 'mot-12',
    text: 'The future depends on what you do today.',
    author: 'Mahatma Gandhi',
    category: 'Motivation',
  },
  {
    id: 'mot-13',
    text: 'A year from now you may wish you had started today.',
    author: 'Karen Lamb',
    category: 'Motivation',
  },
  {
    id: 'mot-14',
    text: 'Dream big and dare to fail.',
    author: 'Norman Vaughan',
    category: 'Motivation',
  },
  {
    id: 'mot-15',
    text: 'Perseverance is not a long race; it is many short races one after the other.',
    author: 'Walter Elliot',
    category: 'Motivation',
  },
  {
    id: 'mot-16',
    text: 'If you cannot do great things, do small things in a great way.',
    author: 'Napoleon Hill',
    category: 'Motivation',
  },

  // Success (16)
  {
    id: 'suc-01',
    text: 'Success is not final, failure is not fatal: it is the courage to continue that counts.',
    author: 'Winston Churchill',
    category: 'Success',
  },
  {
    id: 'suc-02',
    text: 'Success usually comes to those who are too busy to be looking for it.',
    author: 'Henry David Thoreau',
    category: 'Success',
  },
  {
    id: 'suc-03',
    text: 'Opportunities don’t happen. You create them.',
    author: 'Chris Grosser',
    category: 'Success',
  },
  {
    id: 'suc-04',
    text: 'Don’t be afraid to give up the good to go for the great.',
    author: 'John D. Rockefeller',
    category: 'Success',
  },
  {
    id: 'suc-05',
    text: 'I find that the harder I work, the more luck I seem to have.',
    author: 'Thomas Jefferson',
    category: 'Success',
  },
  {
    id: 'suc-06',
    text: 'Success is walking from failure to failure with no loss of enthusiasm.',
    author: 'Winston Churchill',
    category: 'Success',
  },
  {
    id: 'suc-07',
    text: 'The road to success and the road to failure are almost exactly the same.',
    author: 'Colin R. Davis',
    category: 'Success',
  },
  {
    id: 'suc-08',
    text: 'Try not to become a person of success, but rather try to become a person of value.',
    author: 'Albert Einstein',
    category: 'Success',
  },
  {
    id: 'suc-09',
    text: 'Success is the sum of small efforts, repeated day in and day out.',
    author: 'Robert Collier',
    category: 'Success',
  },
  {
    id: 'suc-10',
    text: 'The only place where success comes before work is in the dictionary.',
    author: 'Vidal Sassoon',
    category: 'Success',
  },
  {
    id: 'suc-11',
    text: 'Fall seven times and stand up eight.',
    author: 'Japanese Proverb',
    category: 'Success',
  },
  {
    id: 'suc-12',
    text: 'Discipline is the bridge between goals and accomplishment.',
    author: 'Jim Rohn',
    category: 'Success',
  },
  {
    id: 'suc-13',
    text: 'Excellence is not an act, but a habit.',
    author: 'Will Durant',
    category: 'Success',
  },
  {
    id: 'suc-14',
    text: 'Real change, enduring change, happens one step at a time.',
    author: 'Ruth Bader Ginsburg',
    category: 'Success',
  },
  {
    id: 'suc-15',
    text: 'Great things are done by a series of small things brought together.',
    author: 'Vincent van Gogh',
    category: 'Success',
  },
  {
    id: 'suc-16',
    text: 'Work hard in silence, let your success be your noise.',
    author: 'Frank Ocean',
    category: 'Success',
  },

  // Life (16)
  {
    id: 'lif-01',
    text: 'In the middle of every difficulty lies opportunity.',
    author: 'Albert Einstein',
    category: 'Life',
  },
  {
    id: 'lif-02',
    text: 'Life is what happens when you’re busy making other plans.',
    author: 'John Lennon',
    category: 'Life',
  },
  {
    id: 'lif-03',
    text: 'The purpose of our lives is to be happy.',
    author: 'Dalai Lama',
    category: 'Life',
  },
  {
    id: 'lif-04',
    text: 'You only live once, but if you do it right, once is enough.',
    author: 'Mae West',
    category: 'Life',
  },
  {
    id: 'lif-05',
    text: 'Life is either a daring adventure or nothing at all.',
    author: 'Helen Keller',
    category: 'Life',
  },
  {
    id: 'lif-06',
    text: 'Turn your wounds into wisdom.',
    author: 'Oprah Winfrey',
    category: 'Life',
  },
  {
    id: 'lif-07',
    text: 'To live is the rarest thing in the world. Most people exist, that is all.',
    author: 'Oscar Wilde',
    category: 'Life',
  },
  {
    id: 'lif-08',
    text: 'Life is really simple, but we insist on making it complicated.',
    author: 'Confucius',
    category: 'Life',
  },
  {
    id: 'lif-09',
    text: 'Keep your face always toward the sunshine—and shadows will fall behind you.',
    author: 'Walt Whitman',
    category: 'Life',
  },
  {
    id: 'lif-10',
    text: 'It is not length of life, but depth of life.',
    author: 'Ralph Waldo Emerson',
    category: 'Life',
  },
  {
    id: 'lif-11',
    text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.',
    author: 'Mahatma Gandhi',
    category: 'Life',
  },
  {
    id: 'lif-12',
    text: 'Do not dwell in the past, do not dream of the future, concentrate the mind on the present moment.',
    author: 'Buddha',
    category: 'Life',
  },
  {
    id: 'lif-13',
    text: 'Life shrinks or expands in proportion to one’s courage.',
    author: 'Anaïs Nin',
    category: 'Life',
  },
  {
    id: 'lif-14',
    text: 'Every moment is a fresh beginning.',
    author: 'T. S. Eliot',
    category: 'Life',
  },
  {
    id: 'lif-15',
    text: 'Be present in all things and thankful for all things.',
    author: 'Maya Angelou',
    category: 'Life',
  },
  {
    id: 'lif-16',
    text: 'How we spend our days is, of course, how we spend our lives.',
    author: 'Annie Dillard',
    category: 'Life',
  },

  // Happiness (16)
  {
    id: 'hap-01',
    text: 'Happiness is not something ready made. It comes from your own actions.',
    author: 'Dalai Lama',
    category: 'Happiness',
  },
  {
    id: 'hap-02',
    text: 'For every minute you are angry you lose sixty seconds of happiness.',
    author: 'Ralph Waldo Emerson',
    category: 'Happiness',
  },
  {
    id: 'hap-03',
    text: 'Joy is not in things; it is in us.',
    author: 'Richard Wagner',
    category: 'Happiness',
  },
  {
    id: 'hap-04',
    text: 'The most wasted of all days is one without laughter.',
    author: 'E. E. Cummings',
    category: 'Happiness',
  },
  {
    id: 'hap-05',
    text: 'Happiness depends upon ourselves.',
    author: 'Aristotle',
    category: 'Happiness',
  },
  {
    id: 'hap-06',
    text: 'Folks are usually about as happy as they make their minds up to be.',
    author: 'Abraham Lincoln',
    category: 'Happiness',
  },
  {
    id: 'hap-07',
    text: 'Enjoy the little things, for one day you may look back and realize they were the big things.',
    author: 'Robert Brault',
    category: 'Happiness',
  },
  {
    id: 'hap-08',
    text: 'Gratitude turns what we have into enough.',
    author: 'Aesop',
    category: 'Happiness',
  },
  {
    id: 'hap-09',
    text: 'Let us be grateful to the people who make us happy; they are the charming gardeners who make our souls blossom.',
    author: 'Marcel Proust',
    category: 'Happiness',
  },
  {
    id: 'hap-10',
    text: 'There is only one happiness in this life, to love and be loved.',
    author: 'George Sand',
    category: 'Happiness',
  },
  {
    id: 'hap-11',
    text: 'Sometimes your joy is the source of your smile, but sometimes your smile can be the source of your joy.',
    author: 'Thich Nhat Hanh',
    category: 'Happiness',
  },
  {
    id: 'hap-12',
    text: 'If you want to be happy, be.',
    author: 'Leo Tolstoy',
    category: 'Happiness',
  },
  {
    id: 'hap-13',
    text: 'Happiness is when what you think, what you say, and what you do are in harmony.',
    author: 'Mahatma Gandhi',
    category: 'Happiness',
  },
  {
    id: 'hap-14',
    text: 'The happiness of your life depends upon the quality of your thoughts.',
    author: 'Marcus Aurelius',
    category: 'Happiness',
  },
  {
    id: 'hap-15',
    text: 'Count your age by friends, not years. Count your life by smiles, not tears.',
    author: 'John Lennon',
    category: 'Happiness',
  },
  {
    id: 'hap-16',
    text: 'Very little is needed to make a happy life; it is all within yourself, in your way of thinking.',
    author: 'Marcus Aurelius',
    category: 'Happiness',
  },

  // Confidence (16)
  {
    id: 'con-01',
    text: 'Believe you can and you’re halfway there.',
    author: 'Theodore Roosevelt',
    category: 'Confidence',
  },
  {
    id: 'con-02',
    text: 'No one can make you feel inferior without your consent.',
    author: 'Eleanor Roosevelt',
    category: 'Confidence',
  },
  {
    id: 'con-03',
    text: 'Confidence comes not from always being right but from not fearing to be wrong.',
    author: 'Peter T. McIntyre',
    category: 'Confidence',
  },
  {
    id: 'con-04',
    text: 'With realization of one’s own potential and self-confidence in one’s ability, one can build a better world.',
    author: 'Dalai Lama',
    category: 'Confidence',
  },
  {
    id: 'con-05',
    text: 'You yourself, as much as anybody in the entire universe, deserve your love and affection.',
    author: 'Buddha',
    category: 'Confidence',
  },
  {
    id: 'con-06',
    text: 'To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment.',
    author: 'Ralph Waldo Emerson',
    category: 'Confidence',
  },
  {
    id: 'con-07',
    text: 'Optimism is the faith that leads to achievement. Nothing can be done without hope and confidence.',
    author: 'Helen Keller',
    category: 'Confidence',
  },
  {
    id: 'con-08',
    text: 'Doubt kills more dreams than failure ever will.',
    author: 'Suzy Kassem',
    category: 'Confidence',
  },
  {
    id: 'con-09',
    text: 'As soon as you trust yourself, you will know how to live.',
    author: 'Johann Wolfgang von Goethe',
    category: 'Confidence',
  },
  {
    id: 'con-10',
    text: 'You are braver than you believe, stronger than you seem, and smarter than you think.',
    author: 'A. A. Milne',
    category: 'Confidence',
  },
  {
    id: 'con-11',
    text: 'Self-confidence is the first requisite to great undertakings.',
    author: 'Samuel Johnson',
    category: 'Confidence',
  },
  {
    id: 'con-12',
    text: 'Inaction breeds doubt and fear. Action breeds confidence and courage.',
    author: 'Dale Carnegie',
    category: 'Confidence',
  },
  {
    id: 'con-13',
    text: 'One important key to success is self-confidence. An important key to self-confidence is preparation.',
    author: 'Arthur Ashe',
    category: 'Confidence',
  },
  {
    id: 'con-14',
    text: 'Talk to yourself like you would to someone you love.',
    author: 'Brené Brown',
    category: 'Confidence',
  },
  {
    id: 'con-15',
    text: 'Nothing can dim the light which shines from within.',
    author: 'Maya Angelou',
    category: 'Confidence',
  },
  {
    id: 'con-16',
    text: 'Courage is not the absence of fear, but rather the assessment that something else is more important than fear.',
    author: 'Franklin D. Roosevelt',
    category: 'Confidence',
  },

  // Wisdom (16)
  {
    id: 'wis-01',
    text: 'The only true wisdom is in knowing you know nothing.',
    author: 'Socrates',
    category: 'Wisdom',
  },
  {
    id: 'wis-02',
    text: 'Knowing yourself is the beginning of all wisdom.',
    author: 'Aristotle',
    category: 'Wisdom',
  },
  {
    id: 'wis-03',
    text: 'The fool doth think he is wise, but the wise man knows himself to be a fool.',
    author: 'William Shakespeare',
    category: 'Wisdom',
  },
  {
    id: 'wis-04',
    text: 'It is the mark of an educated mind to be able to entertain a thought without accepting it.',
    author: 'Aristotle',
    category: 'Wisdom',
  },
  {
    id: 'wis-05',
    text: 'Silence is a source of great strength.',
    author: 'Lao Tzu',
    category: 'Wisdom',
  },
  {
    id: 'wis-06',
    text: 'We cannot solve our problems with the same thinking we used when we created them.',
    author: 'Albert Einstein',
    category: 'Wisdom',
  },
  {
    id: 'wis-07',
    text: 'Patience is bitter, but its fruit is sweet.',
    author: 'Jean-Jacques Rousseau',
    category: 'Wisdom',
  },
  {
    id: 'wis-08',
    text: 'We suffer more often in imagination than in reality.',
    author: 'Seneca',
    category: 'Wisdom',
  },
  {
    id: 'wis-09',
    text: 'He who has a why to live can bear almost any how.',
    author: 'Friedrich Nietzsche',
    category: 'Wisdom',
  },
  {
    id: 'wis-10',
    text: 'The journey of a thousand miles begins with one single step.',
    author: 'Lao Tzu',
    category: 'Wisdom',
  },
  {
    id: 'wis-11',
    text: 'Judge a man by his questions rather than by his answers.',
    author: 'Voltaire',
    category: 'Wisdom',
  },
  {
    id: 'wis-12',
    text: 'Yesterday I was clever, so I wanted to change the world. Today I am wise, so I am changing myself.',
    author: 'Rumi',
    category: 'Wisdom',
  },
  {
    id: 'wis-13',
    text: 'Waste no more time arguing about what a good man should be. Be one.',
    author: 'Marcus Aurelius',
    category: 'Wisdom',
  },
  {
    id: 'wis-14',
    text: 'Never confuse movement with action.',
    author: 'Ernest Hemingway',
    category: 'Wisdom',
  },
  {
    id: 'wis-15',
    text: 'Simplicity is the ultimate sophistication.',
    author: 'Leonardo da Vinci',
    category: 'Wisdom',
  },
  {
    id: 'wis-16',
    text: 'Knowledge speaks, but wisdom listens.',
    author: 'Jimi Hendrix',
    category: 'Wisdom',
  },

  // Technology (16)
  {
    id: 'tec-01',
    text: 'Any sufficiently advanced technology is indistinguishable from magic.',
    author: 'Arthur C. Clarke',
    category: 'Technology',
  },
  {
    id: 'tec-02',
    text: 'Technology is best when it brings people together.',
    author: 'Matt Mullenweg',
    category: 'Technology',
  },
  {
    id: 'tec-03',
    text: 'The advance of technology is based on making it fit in so that you don’t really even notice it, so it’s part of everyday life.',
    author: 'Bill Gates',
    category: 'Technology',
  },
  {
    id: 'tec-04',
    text: 'It has become appallingly obvious that our technology has exceeded our humanity.',
    author: 'Albert Einstein',
    category: 'Technology',
  },
  {
    id: 'tec-05',
    text: 'The science of today is the technology of tomorrow.',
    author: 'Edward Teller',
    category: 'Technology',
  },
  {
    id: 'tec-06',
    text: 'Talk is cheap. Show me the code.',
    author: 'Linus Torvalds',
    category: 'Technology',
  },
  {
    id: 'tec-07',
    text: 'Programs must be written for people to read, and only incidentally for machines to execute.',
    author: 'Harold Abelson',
    category: 'Technology',
  },
  {
    id: 'tec-08',
    text: 'The best way to predict the future is to invent it.',
    author: 'Alan Kay',
    category: 'Technology',
  },
  {
    id: 'tec-09',
    text: 'Technology is a useful servant but a dangerous master.',
    author: 'Christian Lous Lange',
    category: 'Technology',
  },
  {
    id: 'tec-10',
    text: 'First, solve the problem. Then, write the code.',
    author: 'John Johnson',
    category: 'Technology',
  },
  {
    id: 'tec-11',
    text: 'Good design is as little design as possible.',
    author: 'Dieter Rams',
    category: 'Technology',
  },
  {
    id: 'tec-12',
    text: 'The Web as I envisaged it, we have not seen it yet. The future is still so much bigger than the past.',
    author: 'Tim Berners-Lee',
    category: 'Technology',
  },
  {
    id: 'tec-13',
    text: 'Innovation distinguishes between a leader and a follower.',
    author: 'Steve Jobs',
    category: 'Technology',
  },
  {
    id: 'tec-14',
    text: 'Software is a great combination between artistry and engineering.',
    author: 'Bill Gates',
    category: 'Technology',
  },
  {
    id: 'tec-15',
    text: 'We are stuck with technology when what we really want is just stuff that works.',
    author: 'Douglas Adams',
    category: 'Technology',
  },
  {
    id: 'tec-16',
    text: 'Computers are useless. They can only give you answers.',
    author: 'Pablo Picasso',
    category: 'Technology',
  },
];

export function getQuotesByCategory(
  category: CategoryFilter,
  customQuotes: Quote[] = []
): Quote[] {
  const allQuotes = customQuotes.length > 0 ? [...customQuotes, ...QUOTES] : QUOTES;
  if (category === 'All') {
    return allQuotes;
  }
  return allQuotes.filter((quote) => quote.category === category);
}

export function getRandomQuote(
  category: CategoryFilter,
  excludeId?: string,
  customQuotes: Quote[] = []
): Quote {
  const pool = getQuotesByCategory(category, customQuotes);
  if (pool.length === 0) {
    return QUOTES[0];
  }
  if (pool.length === 1) {
    return pool[0];
  }
  const candidates = excludeId ? pool.filter((q) => q.id !== excludeId) : pool;
  const activePool = candidates.length > 0 ? candidates : pool;
  const index = Math.floor(Math.random() * activePool.length);
  return activePool[index];
}

export function getDailyQuote(date: Date = new Date()): Quote {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const dateKey = year * 10000 + month * 100 + day;
  // Deterministic hash so the daily quote stays stable for the full calendar day
  let hash = dateKey * 2654435761;
  hash = (hash ^ (hash >>> 16)) >>> 0;
  const index = hash % QUOTES.length;
  return QUOTES[index];
}

export function getQuoteById(
  id: string,
  customQuotes: Quote[] = []
): Quote | undefined {
  return customQuotes.find((q) => q.id === id) ?? QUOTES.find((q) => q.id === id);
}

export const MOODS: { id: MoodType; label: string; hint: string }[] = [
  { id: 'Happy', label: 'Happy', hint: 'Joyful & grateful' },
  { id: 'Sad', label: 'Sad', hint: 'Gentle encouragement' },
  { id: 'Stressed', label: 'Stressed', hint: 'Calm perspective' },
  { id: 'Confused', label: 'Confused', hint: 'Clarity & direction' },
  { id: 'Confident', label: 'Confident', hint: 'Bold self-belief' },
  { id: 'Tired', label: 'Tired', hint: 'Steady perseverance' },
  { id: 'Motivated', label: 'Motivated', hint: 'Momentum & drive' },
  { id: 'Peaceful', label: 'Peaceful', hint: 'Stillness & harmony' },
];

export const MOOD_QUOTE_IDS: Record<MoodType, string[]> = {
  Happy: [
    'hap-01',
    'hap-03',
    'hap-04',
    'hap-05',
    'hap-06',
    'hap-07',
    'hap-08',
    'hap-09',
    'hap-10',
    'hap-11',
    'hap-12',
    'hap-15',
    'lif-03',
    'lif-09',
  ],
  Sad: [
    'mot-06',
    'lif-01',
    'lif-06',
    'lif-09',
    'lif-14',
    'hap-11',
    'suc-11',
    'wis-07',
    'wis-09',
    'con-05',
    'con-10',
    'con-14',
    'con-15',
  ],
  Stressed: [
    'lif-08',
    'lif-12',
    'lif-15',
    'hap-02',
    'hap-13',
    'hap-14',
    'hap-16',
    'wis-05',
    'wis-08',
    'wis-15',
    'mot-02',
    'mot-03',
  ],
  Confused: [
    'wis-01',
    'wis-02',
    'wis-04',
    'wis-06',
    'wis-10',
    'wis-11',
    'wis-12',
    'wis-16',
    'con-03',
    'con-09',
    'lif-16',
    'tec-10',
  ],
  Confident: [
    'con-01',
    'con-02',
    'con-04',
    'con-06',
    'con-07',
    'con-08',
    'con-11',
    'con-12',
    'con-13',
    'con-15',
    'con-16',
    'suc-01',
    'mot-11',
    'mot-14',
  ],
  Tired: [
    'mot-02',
    'mot-03',
    'mot-04',
    'mot-10',
    'mot-15',
    'mot-16',
    'suc-06',
    'suc-09',
    'suc-11',
    'suc-14',
    'suc-15',
    'wis-07',
    'wis-10',
  ],
  Motivated: [
    'mot-01',
    'mot-05',
    'mot-07',
    'mot-08',
    'mot-09',
    'mot-11',
    'mot-12',
    'mot-13',
    'mot-14',
    'suc-02',
    'suc-03',
    'suc-04',
    'suc-12',
    'tec-08',
  ],
  Peaceful: [
    'lif-12',
    'lif-15',
    'lif-16',
    'hap-03',
    'hap-07',
    'hap-08',
    'hap-11',
    'hap-13',
    'hap-14',
    'hap-16',
    'wis-05',
    'wis-15',
    'tec-11',
  ],
};

const MOOD_CUSTOM_CATEGORIES: Record<MoodType, QuoteCategory[]> = {
  Happy: ['Happiness'],
  Sad: ['Life'],
  Stressed: ['Wisdom', 'Life'],
  Confused: ['Wisdom'],
  Confident: ['Confidence'],
  Tired: ['Motivation', 'Success'],
  Motivated: ['Motivation', 'Success'],
  Peaceful: ['Life', 'Happiness'],
};

export function getQuotesForMood(
  mood: MoodType,
  customQuotes: Quote[] = []
): Quote[] {
  const idSet = new Set(MOOD_QUOTE_IDS[mood]);
  const builtIn = QUOTES.filter((quote) => idSet.has(quote.id));
  const allowedCategories = new Set(MOOD_CUSTOM_CATEGORIES[mood]);
  const matchingCustom = customQuotes.filter((quote) =>
    allowedCategories.has(quote.category)
  );
  return [...matchingCustom, ...builtIn];
}

export function getRandomQuoteForMood(
  mood: MoodType,
  excludeId?: string,
  customQuotes: Quote[] = []
): Quote {
  const pool = getQuotesForMood(mood, customQuotes);
  if (pool.length === 0) {
    return QUOTES[0];
  }
  if (pool.length === 1) {
    return pool[0];
  }
  const candidates = excludeId ? pool.filter((q) => q.id !== excludeId) : pool;
  const activePool = candidates.length > 0 ? candidates : pool;
  const index = Math.floor(Math.random() * activePool.length);
  return activePool[index];
}

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'chl-01',
    prompt: 'Save a quote that inspires you.',
    theme: 'Positive Thinking',
  },
  {
    id: 'chl-02',
    prompt: "Write down one thing you're grateful for.",
    theme: 'Positive Thinking',
  },
  {
    id: 'chl-03',
    prompt: 'Share a positive thought with someone.',
    theme: 'Positive Thinking',
  },
  {
    id: 'chl-04',
    prompt: 'Take five minutes to reflect on your goals.',
    theme: 'Self-Reflection',
  },
  {
    id: 'chl-05',
    prompt: 'Notice one small win from yesterday and celebrate it quietly.',
    theme: 'Positive Thinking',
  },
  {
    id: 'chl-06',
    prompt: 'Speak to yourself today with the kindness you offer a close friend.',
    theme: 'Self-Reflection',
  },
  {
    id: 'chl-07',
    prompt: 'Take one small step toward a task you have been postponing.',
    theme: 'Personal Growth',
  },
  {
    id: 'chl-08',
    prompt: 'Pause for three slow, mindful breaths before starting your next task.',
    theme: 'Self-Reflection',
  },
  {
    id: 'chl-09',
    prompt: 'Send a sincere message of appreciation to someone you value.',
    theme: 'Positive Thinking',
  },
  {
    id: 'chl-10',
    prompt: 'Identify one distraction you can set aside for an hour today.',
    theme: 'Personal Growth',
  },
  {
    id: 'chl-11',
    prompt: 'Write down a lesson a recent challenge taught you.',
    theme: 'Self-Reflection',
  },
  {
    id: 'chl-12',
    prompt: 'Replace one self-critical thought with a curious, encouraging question.',
    theme: 'Positive Thinking',
  },
  {
    id: 'chl-13',
    prompt: 'Spend ten minutes reading or learning something solely out of curiosity.',
    theme: 'Personal Growth',
  },
  {
    id: 'chl-14',
    prompt: 'Step outside or look out a window and notice three details around you.',
    theme: 'Self-Reflection',
  },
  {
    id: 'chl-15',
    prompt: 'Pick one priority that truly matters today and give it your focus.',
    theme: 'Personal Growth',
  },
  {
    id: 'chl-16',
    prompt: 'Let go of one small worry that is outside your control right now.',
    theme: 'Self-Reflection',
  },
  {
    id: 'chl-17',
    prompt: 'Compliment someone genuinely on their effort or character today.',
    theme: 'Positive Thinking',
  },
  {
    id: 'chl-18',
    prompt: 'Revisit a favorite quote you saved and reflect on why it resonated.',
    theme: 'Self-Reflection',
  },
  {
    id: 'chl-19',
    prompt: 'Do one kind gesture anonymously or without expecting anything in return.',
    theme: 'Positive Thinking',
  },
  {
    id: 'chl-20',
    prompt: 'Write down one habit you want to strengthen over the next week.',
    theme: 'Personal Growth',
  },
  {
    id: 'chl-21',
    prompt: 'Ask yourself what energized you most this week and make room for more of it.',
    theme: 'Self-Reflection',
  },
  {
    id: 'chl-22',
    prompt: 'Offer patience first in a moment that normally tests your calm.',
    theme: 'Personal Growth',
  },
  {
    id: 'chl-23',
    prompt: 'Look back at how far you have come compared to a year ago.',
    theme: 'Self-Reflection',
  },
  {
    id: 'chl-24',
    prompt: 'Start your next conversation by listening with full attention.',
    theme: 'Personal Growth',
  },
  {
    id: 'chl-25',
    prompt: 'Name three strengths you rely on when things feel uncertain.',
    theme: 'Positive Thinking',
  },
  {
    id: 'chl-26',
    prompt: 'Tidy one small corner of your workspace to invite clearer focus.',
    theme: 'Personal Growth',
  },
  {
    id: 'chl-27',
    prompt: 'Write a short encouraging note to your future self for next month.',
    theme: 'Self-Reflection',
  },
  {
    id: 'chl-28',
    prompt: 'End the day by naming one moment that made you smile.',
    theme: 'Positive Thinking',
  },
];

export function getDailyChallenge(date: Date = new Date()): DailyChallenge {
  const utcDays = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
  );
  const index = ((utcDays % DAILY_CHALLENGES.length) + DAILY_CHALLENGES.length) % DAILY_CHALLENGES.length;
  return DAILY_CHALLENGES[index];
}
