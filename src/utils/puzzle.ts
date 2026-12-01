import { QUOTE_CATEGORIES } from '../data/quotes';
import {
  PuzzleDifficulty,
  PuzzleMode,
  Quote,
  QuoteCategory,
} from '../types/quote';

export const ROUNDS_PER_GAME = 5;

export const MAX_HINTS_BY_DIFFICULTY: Record<PuzzleDifficulty, number> = {
  easy: 3,
  medium: 2,
  hard: 1,
};

export const POINTS_BY_DIFFICULTY: Record<PuzzleDifficulty, number> = {
  easy: 10,
  medium: 15,
  hard: 20,
};

export const PUZZLE_MODE_META: {
  id: PuzzleMode;
  title: string;
  shortTitle: string;
  description: string;
}[] = [
  {
    id: 'fill-blanks',
    title: 'Fill in the Missing Words',
    shortTitle: 'Fill the Blanks',
    description:
      'Complete inspirational quotes by typing the missing key words from memory or context.',
  },
  {
    id: 'guess-author',
    title: 'Guess the Author',
    shortTitle: 'Guess Author',
    description:
      'Read a thoughtful quote and identify the thinker, writer, or leader who said it.',
  },
  {
    id: 'arrange-words',
    title: 'Arrange the Words',
    shortTitle: 'Arrange Words',
    description:
      'Tap scrambled word tiles into their original order to reconstruct the full quote.',
  },
  {
    id: 'quiz',
    title: 'Multiple Choice Quote Quiz',
    shortTitle: 'Quote Quiz',
    description:
      'Test your memory across authors, themes, and missing phrases in a 5-question round.',
  },
];

export interface FillBlankToken {
  id: string;
  prefix: string;
  core: string;
  suffix: string;
  isBlank: boolean;
  blankIndex: number | null;
}

export interface FillBlanksPuzzle {
  mode: 'fill-blanks';
  quote: Quote;
  tokens: FillBlankToken[];
  answers: string[];
  hints: string[];
}

export interface GuessAuthorPuzzle {
  mode: 'guess-author';
  quote: Quote;
  options: string[];
  correctIndex: number;
  clueText: string;
}

export interface ArrangeWordTile {
  id: string;
  word: string;
}

export interface ArrangeWordsPuzzle {
  mode: 'arrange-words';
  quote: Quote;
  expectedWords: string[];
  scrambledTiles: ArrangeWordTile[];
  clueText: string;
}

export type QuizQuestionKind = 'author' | 'category' | 'complete' | 'match-quote';

export interface QuoteQuizPuzzle {
  mode: 'quiz';
  kind: QuizQuestionKind;
  quote: Quote;
  prompt: string;
  excerpt?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  clueText: string;
}

export type AnyPuzzleItem =
  | FillBlanksPuzzle
  | GuessAuthorPuzzle
  | ArrangeWordsPuzzle
  | QuoteQuizPuzzle;

const STOP_WORDS = new Set([
  'that',
  'this',
  'with',
  'from',
  'have',
  'your',
  'they',
  'what',
  'when',
  'just',
  'will',
  'were',
  'been',
  'very',
  'into',
  'only',
  'more',
  'than',
  'some',
  'them',
  'then',
  'there',
  'their',
  'about',
  'which',
  'would',
  'could',
  'should',
  'does',
  'being',
  'where',
  'those',
  'these',
  'most',
  'much',
  'make',
  'made',
  'every',
]);

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function normalizeWordForCompare(value: string): string {
  return value
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '')
    .trim();
}

function getWordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function splitWordPunctuation(rawToken: string): {
  prefix: string;
  core: string;
  suffix: string;
} {
  const match = /^([^A-Za-z0-9]*)([A-Za-z0-9'’—-]+?)([^A-Za-z0-9]*)$/.exec(
    rawToken
  );
  if (!match) {
    return { prefix: '', core: rawToken, suffix: '' };
  }
  return {
    prefix: match[1] ?? '',
    core: match[2] ?? rawToken,
    suffix: match[3] ?? '',
  };
}

function pickQuotesForDifficulty(
  allQuotes: Quote[],
  difficulty: PuzzleDifficulty,
  count: number,
  excludeIds: Set<string>,
  minWords = 4,
  maxWords = 40
): Quote[] {
  const eligible = allQuotes.filter((q) => {
    const wc = getWordCount(q.text);
    return wc >= minWords && wc <= maxWords;
  });

  const pool = eligible.length >= count ? eligible : allQuotes;

  const matchesDifficulty = (q: Quote): boolean => {
    const wc = getWordCount(q.text);
    if (difficulty === 'easy') return wc <= 12;
    if (difficulty === 'medium') return wc >= 8 && wc <= 18;
    return wc >= 11;
  };

  const preferredFresh = shuffleArray(
    pool.filter((q) => matchesDifficulty(q) && !excludeIds.has(q.id))
  );
  const anyFresh = shuffleArray(pool.filter((q) => !excludeIds.has(q.id)));
  const fallbackPool = shuffleArray(pool);

  const selected: Quote[] = [];
  const used = new Set<string>();

  for (const bucket of [preferredFresh, anyFresh, fallbackPool]) {
    for (const q of bucket) {
      if (selected.length >= count) break;
      if (!used.has(q.id)) {
        used.add(q.id);
        selected.push(q);
      }
    }
  }

  return selected;
}

function maskWordHint(word: string): string {
  if (word.length <= 2) return `${word[0] ?? ''}_`;
  return `${word[0]} ${'_ '.repeat(Math.max(1, word.length - 2)).trim()} ${word[word.length - 1]} (${word.length} letters)`;
}

function buildFillBlanksPuzzle(
  quote: Quote,
  difficulty: PuzzleDifficulty
): FillBlanksPuzzle {
  const rawTokens = quote.text.trim().split(/\s+/).filter(Boolean);
  const parsed = rawTokens.map((token, idx) => {
    const parts = splitWordPunctuation(token);
    return {
      idx,
      ...parts,
      norm: normalizeWordForCompare(parts.core),
    };
  });

  const targetBlanks =
    difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 3;

  // Prefer meaningful words >= 4 chars not in STOP_WORDS and without hyphens
  let candidates = parsed.filter(
    (t) =>
      /^[a-z]{4,}$/i.test(t.core) && !STOP_WORDS.has(t.norm)
  );

  if (candidates.length < targetBlanks) {
    candidates = parsed.filter((t) => /^[a-z]{3,}$/i.test(t.core));
  }

  const chosenIndices = new Set<number>();
  const shuffledCandidates = shuffleArray(candidates);
  for (const cand of shuffledCandidates) {
    if (chosenIndices.size >= Math.min(targetBlanks, candidates.length)) break;
    // Avoid picking two adjacent blanks on easy/medium if avoidable
    if (
      difficulty !== 'hard' &&
      (chosenIndices.has(cand.idx - 1) || chosenIndices.has(cand.idx + 1)) &&
      candidates.length > targetBlanks + 1
    ) {
      continue;
    }
    chosenIndices.add(cand.idx);
  }

  // Top up if spacing rule skipped too many
  for (const cand of shuffledCandidates) {
    if (chosenIndices.size >= Math.min(targetBlanks, candidates.length)) break;
    chosenIndices.add(cand.idx);
  }

  if (chosenIndices.size === 0 && parsed.length > 0) {
    chosenIndices.add(parsed.length - 1);
  }

  const sortedChosen = Array.from(chosenIndices).sort((a, b) => a - b);
  const blankIndexByToken = new Map<number, number>();
  sortedChosen.forEach((tokenIdx, blankIdx) => {
    blankIndexByToken.set(tokenIdx, blankIdx);
  });

  const tokens: FillBlankToken[] = parsed.map((t) => {
    const bIdx = blankIndexByToken.get(t.idx);
    return {
      id: `${quote.id}-tok-${t.idx}`,
      prefix: t.prefix,
      core: t.core,
      suffix: t.suffix,
      isBlank: bIdx !== undefined,
      blankIndex: bIdx ?? null,
    };
  });

  const answers = sortedChosen.map((idx) => parsed[idx].core);
  const hints = answers.map((ans) => maskWordHint(ans));

  return {
    mode: 'fill-blanks',
    quote,
    tokens,
    answers,
    hints,
  };
}

function buildGuessAuthorPuzzle(
  quote: Quote,
  allQuotes: Quote[]
): GuessAuthorPuzzle {
  const uniqueAuthors = Array.from(
    new Set(
      allQuotes
        .map((q) => q.author.trim())
        .filter((a) => a.length > 0 && a !== quote.author.trim())
    )
  );

  // Prefer some distractors from the same category for a fairer challenge
  const sameCategoryAuthors = Array.from(
    new Set(
      allQuotes
        .filter(
          (q) =>
            q.category === quote.category &&
            q.author.trim() !== quote.author.trim()
        )
        .map((q) => q.author.trim())
    )
  );

  const distractorPool = [
    ...shuffleArray(sameCategoryAuthors).slice(0, 2),
    ...shuffleArray(uniqueAuthors),
  ];

  const distractors: string[] = [];
  for (const author of distractorPool) {
    if (distractors.length >= 3) break;
    if (!distractors.includes(author) && author !== quote.author.trim()) {
      distractors.push(author);
    }
  }

  const options = shuffleArray([quote.author.trim(), ...distractors]);
  const correctIndex = options.indexOf(quote.author.trim());

  return {
    mode: 'guess-author',
    quote,
    options,
    correctIndex,
    clueText: `This quote appears in the "${quote.category}" collection.`,
  };
}

function buildArrangeWordsPuzzle(quote: Quote): ArrangeWordsPuzzle {
  const rawWords = quote.text.trim().split(/\s+/).filter(Boolean);
  // Strip trailing sentence-ending punctuation from tiles so last word isn't an instant giveaway,
  // while keeping internal apostrophes intact.
  const expectedWords = rawWords.map((w) =>
    w.replace(/^[“"'(\[]+|[”"'),.!?;:\]]+$/g, '') || w
  );

  const baseTiles: ArrangeWordTile[] = expectedWords.map((word, index) => ({
    id: `${quote.id}-tile-${index}`,
    word,
  }));

  let scrambled = shuffleArray(baseTiles);
  // Ensure scrambled order is never identical to expected order
  if (
    scrambled.length > 1 &&
    scrambled.every((t, i) => t.word === expectedWords[i])
  ) {
    scrambled = [...scrambled.slice(1), scrambled[0]];
  }

  return {
    mode: 'arrange-words',
    quote,
    expectedWords,
    scrambledTiles: scrambled,
    clueText: `Attributed to ${quote.author} · Begins with "${expectedWords[0]}"`,
  };
}

function buildQuizQuestion(
  quote: Quote,
  questionIdx: number,
  allQuotes: Quote[],
  difficulty: PuzzleDifficulty
): QuoteQuizPuzzle {
  const kinds: QuizQuestionKind[] = ['author', 'complete', 'category', 'match-quote'];
  const kind = kinds[questionIdx % kinds.length];

  if (kind === 'category') {
    const distractors = shuffleArray(
      QUOTE_CATEGORIES.filter((c) => c !== quote.category)
    ).slice(0, 3);
    const options = shuffleArray<QuoteCategory>([quote.category, ...distractors]);
    const correctIndex = options.indexOf(quote.category);
    return {
      mode: 'quiz',
      kind: 'category',
      quote,
      prompt: `Which theme best fits this quote by ${quote.author}?`,
      excerpt: `“${quote.text}”`,
      options,
      correctIndex,
      explanation: `In QuoteAura, this reflection is curated under ${quote.category}.`,
      clueText: `Think about the primary feeling or mindset ${quote.author} highlights here.`,
    };
  }

  if (kind === 'complete') {
    const fillPuzzle = buildFillBlanksPuzzle(quote, 'easy');
    const blankToken = fillPuzzle.tokens.find((t) => t.isBlank);
    const targetWord = blankToken?.core ?? fillPuzzle.answers[0] ?? 'courage';
    const maskedText = fillPuzzle.tokens
      .map((t) => (t.isBlank ? `${t.prefix}_____${t.suffix}` : `${t.prefix}${t.core}${t.suffix}`))
      .join(' ');

    // Gather plausible distractor words from other quotes
    const distractorWords = new Set<string>();
    const targetLower = targetWord.toLowerCase();
    const otherQuotes = shuffleArray(
      allQuotes.filter((q) => q.id !== quote.id)
    );

    for (const q of otherQuotes) {
      if (distractorWords.size >= 3) break;
      const words = q.text
        .split(/\s+/)
        .map((w) => splitWordPunctuation(w).core)
        .filter(
          (w) =>
            /^[a-z]{4,}$/i.test(w) &&
            !STOP_WORDS.has(w.toLowerCase()) &&
            w.toLowerCase() !== targetLower
        );
      if (words.length > 0) {
        const picked = words[Math.floor(Math.random() * words.length)];
        // Match capitalization style roughly
        const formatted =
          targetWord[0] === targetWord[0].toUpperCase()
            ? picked[0].toUpperCase() + picked.slice(1).toLowerCase()
            : picked.toLowerCase();
        distractorWords.add(formatted);
      }
    }

    const fallbackExtras = ['courage', 'patience', 'clarity', 'action'];
    for (const extra of fallbackExtras) {
      if (distractorWords.size >= 3) break;
      if (extra !== targetLower) distractorWords.add(extra);
    }

    const options = shuffleArray([targetWord, ...Array.from(distractorWords).slice(0, 3)]);
    const correctIndex = options.indexOf(targetWord);

    return {
      mode: 'quiz',
      kind: 'complete',
      quote,
      prompt: `Choose the missing word that completes this quote by ${quote.author}:`,
      excerpt: `“${maskedText}”`,
      options,
      correctIndex,
      explanation: `Complete quote: “${quote.text}” — ${quote.author}`,
      clueText: `Hint: The missing word starts with "${targetWord[0]}" and has ${targetWord.length} letters.`,
    };
  }

  if (kind === 'match-quote') {
    const otherQuotes = shuffleArray(
      allQuotes.filter(
        (q) =>
          q.id !== quote.id &&
          q.author.trim() !== quote.author.trim() &&
          getWordCount(q.text) <= (difficulty === 'easy' ? 14 : 22)
      )
    ).slice(0, 3);

    const candidateQuotes = shuffleArray([quote, ...otherQuotes]);
    const options = candidateQuotes.map((q) => `“${q.text}”`);
    const correctIndex = candidateQuotes.findIndex((q) => q.id === quote.id);

    return {
      mode: 'quiz',
      kind: 'match-quote',
      quote,
      prompt: `Which of these quotes is attributed to ${quote.author}?`,
      options,
      correctIndex,
      explanation: `“${quote.text}” was written by ${quote.author} (${quote.category}).`,
      clueText: `Look for the quote rooted in the "${quote.category}" theme.`,
    };
  }

  // Default: author question
  const authorPuzzle = buildGuessAuthorPuzzle(quote, allQuotes);
  return {
    mode: 'quiz',
    kind: 'author',
    quote,
    prompt: 'Who is the author of this inspirational quote?',
    excerpt: `“${quote.text}”`,
    options: authorPuzzle.options,
    correctIndex: authorPuzzle.correctIndex,
    explanation: `“${quote.text}” — ${quote.author} (${quote.category})`,
    clueText: authorPuzzle.clueText,
  };
}

export function generatePuzzleDeck(params: {
  mode: PuzzleMode;
  difficulty: PuzzleDifficulty;
  allQuotes: Quote[];
  recentQuoteIds?: string[];
}): AnyPuzzleItem[] {
  const { mode, difficulty, allQuotes, recentQuoteIds = [] } = params;
  const excludeSet = new Set(recentQuoteIds);

  let minWords = 4;
  let maxWords = 40;

  if (mode === 'arrange-words') {
    if (difficulty === 'easy') {
      minWords = 4;
      maxWords = 8;
    } else if (difficulty === 'medium') {
      minWords = 9;
      maxWords = 13;
    } else {
      minWords = 14;
      maxWords = 24;
    }
  } else if (mode === 'fill-blanks') {
    minWords = difficulty === 'hard' ? 9 : 6;
    maxWords = 32;
  }

  const chosenQuotes = pickQuotesForDifficulty(
    allQuotes,
    difficulty,
    ROUNDS_PER_GAME,
    excludeSet,
    minWords,
    maxWords
  );

  return chosenQuotes.map((quote, idx) => {
    switch (mode) {
      case 'fill-blanks':
        return buildFillBlanksPuzzle(quote, difficulty);
      case 'guess-author':
        return buildGuessAuthorPuzzle(quote, allQuotes);
      case 'arrange-words':
        return buildArrangeWordsPuzzle(quote);
      case 'quiz':
        return buildQuizQuestion(quote, idx, allQuotes, difficulty);
    }
  });
}

export function validateFillBlanks(
  puzzle: FillBlanksPuzzle,
  userInputs: string[]
): { allCorrect: boolean; perBlankCorrect: boolean[] } {
  const perBlankCorrect = puzzle.answers.map((expected, idx) => {
    const rawUser = userInputs[idx] ?? '';
    return (
      normalizeWordForCompare(rawUser) === normalizeWordForCompare(expected)
    );
  });
  return {
    allCorrect: perBlankCorrect.length > 0 && perBlankCorrect.every(Boolean),
    perBlankCorrect,
  };
}

export function validateArrangedWords(
  puzzle: ArrangeWordsPuzzle,
  placedTiles: ArrangeWordTile[]
): boolean {
  if (placedTiles.length !== puzzle.expectedWords.length) return false;
  return puzzle.expectedWords.every(
    (expectedWord, idx) =>
      normalizeWordForCompare(placedTiles[idx].word) ===
      normalizeWordForCompare(expectedWord)
  );
}
