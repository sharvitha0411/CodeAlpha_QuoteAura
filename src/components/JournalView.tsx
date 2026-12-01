import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  CloudRain,
  Coffee,
  Compass,
  Feather,
  NotebookPen,
  Pencil,
  Quote as QuoteIcon,
  Search,
  ShieldCheck,
  Smile,
  Sparkles,
  Trash2,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { MOODS } from '../data/quotes';
import { JournalEntry, JournalQuoteSnapshot, MoodType, Quote } from '../types/quote';

interface JournalViewProps {
  entries: JournalEntry[];
  allQuotes: Quote[];
  currentHomeQuote: Quote;
  dailyQuote: Quote;
  draftQuote: Quote | null;
  draftMood: MoodType | null;
  composerTrigger: number;
  onConsumeDraft: () => void;
  onSaveEntry: (payload: {
    id?: string;
    reflection: string;
    mood: MoodType;
    quote: JournalQuoteSnapshot | null;
    entryDate: string;
  }) => void;
  onDeleteEntry: (id: string) => void;
  onOpenQuoteInHome: (quote: Quote) => void;
}

const MOOD_ICONS: Record<MoodType, React.ComponentType<{ className?: string }>> = {
  Happy: Smile,
  Sad: CloudRain,
  Stressed: Wind,
  Confused: Compass,
  Confident: ShieldCheck,
  Tired: Coffee,
  Motivated: Zap,
  Peaceful: Feather,
};

function toLocalDateTimeInputValue(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const year = safeDate.getFullYear();
  const month = String(safeDate.getMonth() + 1).padStart(2, '0');
  const day = String(safeDate.getDate()).padStart(2, '0');
  const hours = String(safeDate.getHours()).padStart(2, '0');
  const minutes = String(safeDate.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function fromLocalDateTimeInputValue(value: string): string {
  if (!value) return new Date().toISOString();
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString();
  }
  return parsed.toISOString();
}

function formatEntryDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Today';
  }
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function toQuoteSnapshot(quote: Quote): JournalQuoteSnapshot {
  return {
    id: quote.id,
    text: quote.text,
    author: quote.author,
    category: quote.category,
  };
}

export const JournalView: React.FC<JournalViewProps> = ({
  entries,
  allQuotes,
  currentHomeQuote,
  dailyQuote,
  draftQuote,
  draftMood,
  composerTrigger,
  onConsumeDraft,
  onSaveEntry,
  onDeleteEntry,
  onOpenQuoteInHome,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reflection, setReflection] = useState('');
  const [mood, setMood] = useState<MoodType>('Peaceful');
  const [attachedQuote, setAttachedQuote] = useState<JournalQuoteSnapshot | null>(
    null
  );
  const [entryDateInput, setEntryDateInput] = useState(() =>
    toLocalDateTimeInputValue(new Date())
  );
  const [formError, setFormError] = useState<string | null>(null);

  // Quote picker state inside composer
  const [showQuotePicker, setShowQuotePicker] = useState(false);
  const [quoteSearch, setQuoteSearch] = useState('');

  // List filter & delete confirmation state
  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<'All' | MoodType>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Open composer automatically when user clicks "Journal" on any quote card
  useEffect(() => {
    if (composerTrigger === 0) return;
    setEditingId(null);
    setReflection('');
    setMood(draftMood ?? 'Peaceful');
    setAttachedQuote(draftQuote ? toQuoteSnapshot(draftQuote) : null);
    setEntryDateInput(toLocalDateTimeInputValue(new Date()));
    setFormError(null);
    setShowQuotePicker(false);
    setQuoteSearch('');
    setIsComposerOpen(true);
    onConsumeDraft();
  }, [composerTrigger, draftQuote, draftMood, onConsumeDraft]);

  const openNewComposer = (preselectQuote: Quote | null = null) => {
    setEditingId(null);
    setReflection('');
    setMood('Peaceful');
    setAttachedQuote(preselectQuote ? toQuoteSnapshot(preselectQuote) : null);
    setEntryDateInput(toLocalDateTimeInputValue(new Date()));
    setFormError(null);
    setShowQuotePicker(false);
    setQuoteSearch('');
    setIsComposerOpen(true);
  };

  const openEditComposer = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setReflection(entry.reflection);
    setMood(entry.mood);
    setAttachedQuote(entry.quote);
    setEntryDateInput(toLocalDateTimeInputValue(entry.entryDate));
    setFormError(null);
    setShowQuotePicker(false);
    setQuoteSearch('');
    setIsComposerOpen(true);
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  };

  const closeComposer = () => {
    setIsComposerOpen(false);
    setEditingId(null);
    setFormError(null);
    setShowQuotePicker(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reflection.trim();
    if (!trimmed) {
      setFormError('Please write a personal reflection or memory before saving.');
      return;
    }

    onSaveEntry({
      id: editingId ?? undefined,
      reflection: trimmed,
      mood,
      quote: attachedQuote,
      entryDate: fromLocalDateTimeInputValue(entryDateInput),
    });

    closeComposer();
  };

  const pickerQuotes = useMemo(() => {
    const q = quoteSearch.trim().toLowerCase();
    const filtered = !q
      ? allQuotes
      : allQuotes.filter(
          (item) =>
            item.text.toLowerCase().includes(q) ||
            item.author.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q)
        );
    return filtered.slice(0, 18);
  }, [allQuotes, quoteSearch]);

  const sortedAndFilteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...entries]
      .sort(
        (a, b) =>
          new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime()
      )
      .filter((entry) => {
        const matchesMood = moodFilter === 'All' || entry.mood === moodFilter;
        if (!matchesMood) return false;
        if (!query) return true;
        return (
          entry.reflection.toLowerCase().includes(query) ||
          entry.mood.toLowerCase().includes(query) ||
          (entry.quote?.text.toLowerCase().includes(query) ?? false) ||
          (entry.quote?.author.toLowerCase().includes(query) ?? false) ||
          (entry.quote?.category.toLowerCase().includes(query) ?? false)
        );
      });
  }, [entries, searchQuery, moodFilter]);

  const quoteByIdMap = useMemo(() => {
    const map = new Map<string, Quote>();
    for (const q of allQuotes) {
      map.set(q.id, q);
    }
    return map;
  }, [allQuotes]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            Quote Journal
          </h1>
          <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf] tabular-nums">
            Your personal diary for thoughts, memories, and meaningful quotes ·{' '}
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            isComposerOpen && !editingId ? closeComposer() : openNewComposer(null)
          }
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:shadow-sm hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf6f0] dark:focus-visible:ring-offset-[#141318]"
        >
          <NotebookPen className="h-4 w-4" aria-hidden="true" />
          <span>
            {isComposerOpen && !editingId ? 'Close Entry Form' : 'New Entry'}
          </span>
        </button>
      </div>

      {/* Digital Diary Composer */}
      <AnimatePresence initial={false}>
        {isComposerOpen && (
          <motion.section
            aria-label={editingId ? 'Edit journal entry' : 'Write a journal entry'}
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }
            }
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl border border-[#e3d9cc] dark:border-[#322f3d] bg-[#fffdf9]/98 dark:bg-[#1c1b23]/95 p-5 sm:p-8 shadow-[0_20px_50px_-26px_rgba(31,32,36,0.16)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#eae3d9] dark:border-[#2d2b36] pb-4">
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#5b49be] dark:text-[#b9acff]">
                  {editingId ? 'Editing Diary Entry' : 'New Diary Entry'}
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                  {editingId
                    ? 'Update your reflection'
                    : 'Capture a moment or reflection'}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeComposer}
                aria-label="Close journal entry form"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] text-[#5a5861] hover:text-[#1f2024] dark:text-[#b5b2bf] dark:hover:text-[#f6f4f0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-6">
              {/* Date & Time + Quick Info */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <label
                  htmlFor="journal-entry-datetime"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#4f4d57] dark:text-[#c7c4d1]"
                >
                  <Calendar className="h-4 w-4 text-[#6d5bd0] dark:text-[#b9acff]" aria-hidden="true" />
                  <span>Date &amp; Time</span>
                </label>
                <input
                  id="journal-entry-datetime"
                  type="datetime-local"
                  value={entryDateInput}
                  onChange={(e) => setEntryDateInput(e.target.value)}
                  className="min-h-[40px] rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-1.5 text-xs sm:text-sm text-[#1f2024] dark:text-[#f6f4f0] tabular-nums focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20"
                />
              </div>

              {/* Linked Quote Section (Optional) */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#4f4d57] dark:text-[#c7c4d1]">
                    Linked Quote{' '}
                    <span className="font-normal text-[#8a8691]">
                      (Optional)
                    </span>
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    {!attachedQuote && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setAttachedQuote(toQuoteSnapshot(currentHomeQuote));
                            setShowQuotePicker(false);
                          }}
                          className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-2.5 py-1 text-xs font-medium text-[#5b49be] dark:text-[#b9acff] hover:bg-[#efeafd] dark:hover:bg-[#2e2845] transition-colors cursor-pointer"
                        >
                          Use Current Quote
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAttachedQuote(toQuoteSnapshot(dailyQuote));
                            setShowQuotePicker(false);
                          }}
                          className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-2.5 py-1 text-xs font-medium text-[#a5482e] dark:text-[#f4a98e] hover:bg-[#fdf0ea] dark:hover:bg-[#32221e] transition-colors cursor-pointer"
                        >
                          Use Daily Quote
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowQuotePicker((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-2.5 py-1 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f4eee5] dark:hover:bg-[#2a2835] transition-colors cursor-pointer"
                    >
                      <QuoteIcon className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {attachedQuote
                          ? showQuotePicker
                            ? 'Hide Picker'
                            : 'Change Quote'
                          : showQuotePicker
                          ? 'Hide Picker'
                          : 'Browse Quotes'}
                      </span>
                    </button>
                  </div>
                </div>

                {attachedQuote ? (
                  <div className="relative rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] border-l-4 border-l-[#6d5bd0] dark:border-l-[#a798f5] bg-[#faf6f0]/85 dark:bg-[#17161e] p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-semibold text-[#5b49be] dark:text-[#b9acff]">
                          {attachedQuote.category}
                        </span>
                        <p className="font-serif text-base sm:text-lg leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                          “{attachedQuote.text}”
                        </p>
                        <p className="text-xs font-medium text-[#5a5861] dark:text-[#a6a3b0]">
                          — {attachedQuote.author}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setAttachedQuote(null)}
                        aria-label="Detach quote from entry"
                        title="Write without a quote"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#a5482e] hover:bg-[#fdf0ea] dark:text-[#f6b8a2] dark:hover:bg-[#32221e] transition-colors cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-[#ded5c8] dark:border-[#2d2b36] bg-[#faf6f0]/50 dark:bg-[#17161e]/50 px-4 py-3 text-xs text-[#6b6873] dark:text-[#9c98a8]">
                    No quote attached — this entry will be saved as a pure
                    personal diary note, or pick a quote above to link one.
                  </p>
                )}

                {showQuotePicker && (
                  <div className="rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#16151c] p-3.5 space-y-3">
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8a8691]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={quoteSearch}
                        onChange={(e) => setQuoteSearch(e.target.value)}
                        placeholder="Search any quote, author, or category..."
                        aria-label="Search quotes to attach"
                        className="min-h-[38px] w-full rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] pl-9 pr-3 text-xs sm:text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:border-[#6d5bd0] focus:outline-none"
                      />
                    </div>

                    <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                      {pickerQuotes.length === 0 ? (
                        <p className="py-4 text-center text-xs text-[#6b6873] dark:text-[#9c98a8]">
                          No quotes match your search.
                        </p>
                      ) : (
                        pickerQuotes.map((item) => {
                          const isSelected = attachedQuote?.id === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setAttachedQuote(toQuoteSnapshot(item));
                                setShowQuotePicker(false);
                              }}
                              className={`w-full rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? 'border-[#6d5bd0] bg-[#efeafd] dark:border-[#8f7ee8] dark:bg-[#2a2444]'
                                  : 'border-[#e8e1d7] bg-[#fffdf9] hover:border-[#cfc4b6] hover:bg-[#f7f2ea] dark:border-[#2d2b36] dark:bg-[#1c1b23] dark:hover:bg-[#25232e]'
                              }`}
                            >
                              <p className="font-serif text-sm text-[#1f2024] dark:text-[#f6f4f0] line-clamp-2">
                                “{item.text}”
                              </p>
                              <div className="mt-1 flex items-center justify-between text-[11px] text-[#6b6873] dark:text-[#a6a3b0]">
                                <span>— {item.author}</span>
                                <span className="font-medium text-[#5b49be] dark:text-[#b9acff]">
                                  {item.category}
                                </span>
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Mood Selector */}
              <div className="space-y-2.5">
                <span className="block text-xs font-semibold text-[#4f4d57] dark:text-[#c7c4d1]">
                  How were you feeling?
                </span>
                <div
                  role="group"
                  aria-label="Choose mood for journal entry"
                  className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  {MOODS.map((item) => {
                    const Icon = MOOD_ICONS[item.id];
                    const selected = mood === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setMood(item.id)}
                        className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.98] ${
                          selected
                            ? 'border-[#6d5bd0] bg-[#efeafd] text-[#3a2d88] dark:border-[#8f7ee8] dark:bg-[#2a2444] dark:text-[#efeafd]'
                            : 'border-[#e6dfd4] bg-[#faf6f0]/80 text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#d5d2de] dark:hover:bg-[#2d2a38]'
                        }`}
                      >
                        <Icon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            selected
                              ? 'text-[#5b49be] dark:text-[#b9acff]'
                              : 'text-[#8a8691]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reflection Textarea */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="journal-reflection-input"
                    className="text-xs font-semibold text-[#4f4d57] dark:text-[#c7c4d1]"
                  >
                    Personal Reflection &amp; Memories
                  </label>
                  <span className="text-[11px] tabular-nums text-[#8a8691]">
                    {reflection.length} chars
                  </span>
                </div>
                <textarea
                  id="journal-reflection-input"
                  rows={5}
                  value={reflection}
                  onChange={(e) => {
                    setReflection(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Write your thoughts, what this quote reminds you of, or a memory from today..."
                  className="w-full rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0]/75 dark:bg-[#17161e] px-4 py-3.5 text-sm sm:text-[15px] leading-relaxed text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] transition-colors focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20 dark:focus:border-[#a798f5]"
                />
                {formError && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[#b45338] dark:text-[#f4a98e]"
                  >
                    {formError}
                  </p>
                )}
              </div>

              {/* Submit / Cancel Footer */}
              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#eae3d9] dark:border-[#2d2b36] pt-4">
                <button
                  type="button"
                  onClick={closeComposer}
                  className="inline-flex min-h-[42px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-4 py-2 text-xs sm:text-sm font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:shadow-sm hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{editingId ? 'Save Changes' : 'Save Journal Entry'}</span>
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Search & Mood Filter Bar */}
      {entries.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8691]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reflections, quotes, authors, or moods..."
              aria-label="Search journal entries"
              className="min-h-[42px] w-full rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] pl-10 pr-4 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] transition-colors focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20 dark:focus:border-[#a798f5]"
            />
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="journal-mood-filter"
              className="text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0] whitespace-nowrap"
            >
              Mood
            </label>
            <select
              id="journal-mood-filter"
              value={moodFilter}
              onChange={(e) => setMoodFilter(e.target.value as 'All' | MoodType)}
              className="min-h-[42px] rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] transition-colors focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20 cursor-pointer"
            >
              <option value="All">All Moods</option>
              {MOODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Empty States or Diary Entries Feed */}
      {entries.length === 0 ? (
        !isComposerOpen && (
          <motion.div
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }
            }
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 px-6 py-12 sm:p-14 text-center shadow-[0_12px_32px_-20px_rgba(31,32,36,0.12)]"
          >
            <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#efeafd] to-[#fdf0ea] dark:from-[#292440] dark:to-[#32221e] text-[#5b49be] dark:text-[#b9acff] ring-1 ring-[#e8e1d7]/80 dark:ring-[#3a3647] shadow-xs">
              <BookOpen className="h-7 w-7" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#fffdf9] dark:bg-[#1c1b23] text-[#b45338] dark:text-[#f4a98e] ring-1 ring-[#e8e1d7] dark:ring-[#2d2b36] shadow-xs"
              >
                <Sparkles className="h-3.5 w-3.5" />
              </span>
            </div>

            <h2 className="mt-5 font-serif text-xl sm:text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
              Begin your quote diary
            </h2>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#5a5861] dark:text-[#a6a3b0]">
              Save inspirational quotes alongside your personal thoughts, moods,
              and memories—or write freely whenever reflection strikes.
            </p>
            <button
              type="button"
              onClick={() => openNewComposer(null)}
              className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:shadow-sm hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffdf9] dark:focus-visible:ring-offset-[#1c1b23]"
            >
              <span>Write First Entry</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        )
      ) : sortedAndFilteredEntries.length === 0 ? (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 px-6 py-10 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#efeafd] dark:bg-[#292440] text-[#5b49be] dark:text-[#b9acff]">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            No matching journal entries
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-[#5a5861] dark:text-[#a6a3b0]">
            Try adjusting your search keywords or switching back to all moods.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setMoodFilter('All');
            }}
            className="mt-5 inline-flex min-h-[40px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-4 py-2 text-xs font-semibold text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
          >
            Reset Filters
          </button>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {sortedAndFilteredEntries.map((entry) => {
            const MoodIcon = MOOD_ICONS[entry.mood];
            const isConfirmingDelete = confirmDeleteId === entry.id;
            const liveQuote = entry.quote?.id
              ? quoteByIdMap.get(entry.quote.id)
              : undefined;

            return (
              <motion.article
                key={entry.id}
                layout={!shouldReduceMotion}
                initial={
                  shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }
                }
                animate={
                  shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                }
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="group relative overflow-hidden rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-5 sm:p-7 shadow-xs transition-all duration-150 hover:border-[#d5cabd] hover:shadow-md hover:-translate-y-[1px] dark:hover:border-[#3e3b4b]"
              >
                {/* Top Diary Metadata Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#efe8de] dark:border-[#2a2833] pb-3.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6b6873] dark:text-[#a6a3b0] tabular-nums">
                    <Calendar
                      className="h-3.5 w-3.5 text-[#b45338] dark:text-[#f4a98e]"
                      aria-hidden="true"
                    />
                    <time dateTime={entry.entryDate} className="font-medium text-[#3a3840] dark:text-[#d5d2de]">
                      {formatEntryDateTime(entry.entryDate)}
                    </time>
                    {entry.updatedAt && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="italic text-[#8a8691]">Edited</span>
                      </>
                    )}
                  </div>

                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#efeafd]/75 dark:bg-[#292440] px-2.5 py-1 text-xs font-medium text-[#5b49be] dark:text-[#b9acff]">
                    <MoodIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{entry.mood}</span>
                  </div>
                </div>

                {/* Optional Linked Quote Block */}
                {entry.quote && (
                  <div className="mt-4 rounded-r-2xl border-l-3 border-[#6d5bd0] dark:border-[#a798f5] bg-[#faf6f0]/90 dark:bg-[#16151c] px-4 py-3.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#6b6873] dark:text-[#a6a3b0]">
                      <span className="font-semibold text-[#5b49be] dark:text-[#b9acff]">
                        {entry.quote.category}
                      </span>
                      {liveQuote && (
                        <button
                          type="button"
                          onClick={() => onOpenQuoteInHome(liveQuote)}
                          className="font-medium text-[#6b6873] hover:text-[#5b49be] dark:text-[#a6a3b0] dark:hover:text-[#b9acff] transition-colors cursor-pointer"
                        >
                          Open Quote
                        </button>
                      )}
                    </div>
                    <blockquote className="mt-1.5 font-serif text-base sm:text-lg leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                      “{entry.quote.text}”
                    </blockquote>
                    <p className="mt-1.5 text-xs font-medium text-[#5a5861] dark:text-[#a6a3b0]">
                      — {entry.quote.author}
                    </p>
                  </div>
                )}

                {/* Personal Reflection Body */}
                <p className="mt-4 whitespace-pre-wrap text-sm sm:text-[15px] leading-[1.7] text-[#26252b] dark:text-[#ece9e2]">
                  {entry.reflection}
                </p>

                {/* Diary Entry Footer Actions */}
                <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-[#efe8de] dark:border-[#2a2833] pt-3.5">
                  <button
                    type="button"
                    onClick={() => openEditComposer(entry)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-1.5 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>

                  {isConfirmingDelete ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteEntry(entry.id);
                          setConfirmDeleteId(null);
                        }}
                        className="inline-flex min-h-[38px] items-center rounded-xl bg-[#b45338] hover:bg-[#9c442b] px-3 py-1.5 text-xs font-semibold text-white hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b45338]"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="inline-flex min-h-[38px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3 py-1.5 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f4eee5] dark:hover:bg-[#24222d] transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(entry.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#a5482e] hover:bg-[#fdf0ea] dark:text-[#f6b8a2] dark:hover:bg-[#32221e] hover:-translate-y-[0.5px] active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b45338]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
};
