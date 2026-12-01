import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  MailOpen,
  Quote as QuoteIcon,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  JournalQuoteSnapshot,
  Quote,
  TimeCapsule,
} from '../types/quote';
import { getCalendarDayDiff, getLocalDateKey } from '../utils/storage';

interface TimeCapsuleViewProps {
  capsules: TimeCapsule[];
  allQuotes: Quote[];
  currentHomeQuote: Quote;
  dailyQuote: Quote;
  onCreateCapsule: (payload: {
    message: string;
    quote: JournalQuoteSnapshot | null;
    unlockDate: string;
  }) => void;
  onOpenCapsule: (id: string) => void;
  onToggleReadCapsule: (id: string) => void;
  onDeleteCapsule: (id: string) => void;
}

function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, (d || 1) + days);
  return getLocalDateKey(date);
}

function formatDateKeyReadable(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  if (Number.isNaN(date.getTime())) return dateKey;
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function formatIsoDateReadable(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function formatCountdown(daysLeft: number | null): string {
  if (daysLeft === null) return 'Upcoming';
  if (daysLeft <= 0) return 'Unlocks today';
  if (daysLeft === 1) return 'Opens tomorrow';
  if (daysLeft < 30) return `Opens in ${daysLeft} days`;
  const months = Math.round(daysLeft / 30);
  if (months < 12) {
    return `Opens in ~${months} ${months === 1 ? 'month' : 'months'}`;
  }
  const years = (daysLeft / 365).toFixed(1).replace(/\.0$/, '');
  return `Opens in ~${years} ${years === '1' ? 'year' : 'years'}`;
}

function toQuoteSnapshot(quote: Quote): JournalQuoteSnapshot {
  return {
    id: quote.id,
    text: quote.text,
    author: quote.author,
    category: quote.category,
  };
}

const SealedCapsuleArt: React.FC<{ unlocked?: boolean }> = ({
  unlocked = false,
}) => (
  <svg
    viewBox="0 0 88 64"
    fill="none"
    aria-hidden="true"
    className="h-12 w-16 shrink-0"
  >
    <defs>
      <linearGradient id="capsule-env-grad" x1="0" y1="0" x2="88" y2="64" gradientUnits="userSpaceOnUse">
        <stop stopColor={unlocked ? '#efeafd' : '#f7efe6'} />
        <stop offset="1" stopColor={unlocked ? '#fdf0ea' : '#e8dff7'} />
      </linearGradient>
    </defs>
    <rect
      x="6"
      y="10"
      width="76"
      height="46"
      rx="10"
      fill="url(#capsule-env-grad)"
      stroke={unlocked ? '#7c6be6' : '#c9bddb'}
      strokeWidth="2"
    />
    <path
      d="M8 14L44 37L80 14"
      stroke={unlocked ? '#7c6be6' : '#b7a9cf'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="44"
      cy="35"
      r="8.5"
      fill={unlocked ? '#6d5bd0' : '#f4a98e'}
      stroke="#fffdf9"
      strokeWidth="2"
    />
    <path
      d={unlocked ? 'M41 35.5L43.2 37.7L47.5 33' : 'M44 32V38M41 35H47'}
      stroke="#fffdf9"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="15" cy="7" r="2" fill="#8b7cf6" opacity="0.65" />
    <circle cx="76" cy="59" r="2" fill="#f4a98e" opacity="0.75" />
  </svg>
);

export const TimeCapsuleView: React.FC<TimeCapsuleViewProps> = ({
  capsules,
  allQuotes,
  currentHomeQuote,
  dailyQuote,
  onCreateCapsule,
  onOpenCapsule,
  onToggleReadCapsule,
  onDeleteCapsule,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const todayKey = useMemo(() => getLocalDateKey(), []);
  const tomorrowKey = useMemo(() => addDaysToDateKey(todayKey, 1), [todayKey]);

  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [unlockDate, setUnlockDate] = useState(() =>
    addDaysToDateKey(todayKey, 7)
  );
  const [attachedQuote, setAttachedQuote] =
    useState<JournalQuoteSnapshot | null>(null);
  const [showQuotePicker, setShowQuotePicker] = useState(false);
  const [quoteSearch, setQuoteSearch] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [openingCapsule, setOpeningCapsule] = useState<TimeCapsule | null>(null);
  const [revealPhase, setRevealPhase] = useState<'unsealing' | 'revealed'>(
    'revealed'
  );

  // Trigger dreamy unsealing choreography whenever opening modal launches
  useEffect(() => {
    if (!openingCapsule) return;
    if (shouldReduceMotion) {
      setRevealPhase('revealed');
      return;
    }
    setRevealPhase('unsealing');
    const timer = window.setTimeout(() => {
      setRevealPhase('revealed');
    }, 620);
    return () => window.clearTimeout(timer);
  }, [openingCapsule?.id, shouldReduceMotion]);

  const { unlockedCapsules, upcomingCapsules } = useMemo(() => {
    const unlocked: TimeCapsule[] = [];
    const upcoming: TimeCapsule[] = [];

    for (const c of capsules) {
      if (c.unlockDate <= todayKey) {
        unlocked.push(c);
      } else {
        upcoming.push(c);
      }
    }

    unlocked.sort((a, b) => {
      if (a.isOpened !== b.isOpened) return a.isOpened ? 1 : -1;
      if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
      return b.unlockDate.localeCompare(a.unlockDate);
    });

    upcoming.sort((a, b) => a.unlockDate.localeCompare(b.unlockDate));

    return { unlockedCapsules: unlocked, upcomingCapsules: upcoming };
  }, [capsules, todayKey]);

  const pickerQuotes = useMemo(() => {
    const q = quoteSearch.trim().toLowerCase();
    const list = !q
      ? allQuotes
      : allQuotes.filter(
          (item) =>
            item.text.toLowerCase().includes(q) ||
            item.author.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q)
        );
    return list.slice(0, 18);
  }, [allQuotes, quoteSearch]);

  const resetComposer = () => {
    setMessage('');
    setUnlockDate(addDaysToDateKey(todayKey, 7));
    setAttachedQuote(null);
    setShowQuotePicker(false);
    setQuoteSearch('');
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setFormError('Write a personal message for your future self.');
      return;
    }
    if (!unlockDate || unlockDate <= todayKey) {
      setFormError('Please select a future opening date (tomorrow or later).');
      return;
    }

    onCreateCapsule({
      message: trimmed,
      quote: attachedQuote,
      unlockDate,
    });
    resetComposer();
    setIsComposerOpen(false);
  };

  const handleTriggerOpen = (capsule: TimeCapsule) => {
    setOpeningCapsule(capsule);
    if (!capsule.isOpened) {
      onOpenCapsule(capsule.id);
    }
  };

  const selectedDaysAhead = useMemo(
    () => getCalendarDayDiff(todayKey, unlockDate),
    [todayKey, unlockDate]
  );

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Letters to Tomorrow</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            Future Me Quote Capsule
          </h1>
          <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
            Seal an encouraging note and optional quote for a future date. It
            stays locked until that morning arrives.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (isComposerOpen) {
              setIsComposerOpen(false);
            } else {
              resetComposer();
              setIsComposerOpen(true);
            }
          }}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:shadow-sm hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          <span>{isComposerOpen ? 'Close Capsule Form' : 'Seal New Capsule'}</span>
        </button>
      </div>

      {/* Dreamy Capsule Composer */}
      <AnimatePresence initial={false}>
        {isComposerOpen && (
          <motion.section
            aria-label="Create a future time capsule"
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
            }
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-3xl border border-[#dfd4f6] dark:border-[#3c345c] bg-gradient-to-br from-[#fffdf9] via-[#faf6f0] to-[#efeafd]/45 dark:from-[#1d1b26] dark:via-[#1a1922] dark:to-[#27203d]/60 p-5 sm:p-8 shadow-[0_20px_50px_-26px_rgba(91,73,190,0.22)]"
          >
            {/* Subtle starry dots */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-5 flex items-center gap-2 text-[#8b7cf6]/35 dark:text-[#b9acff]/25"
            >
              <Star className="h-3.5 w-3.5 fill-current" />
              <Sparkles className="h-4 w-4" />
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-[#eae3d9] dark:border-[#2d2b36] pb-4">
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#5b49be] dark:text-[#b9acff]">
                  New Time Capsule
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                  Write a letter to your future self
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                aria-label="Close capsule form"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] text-[#5a5861] hover:text-[#1f2024] dark:text-[#b5b2bf] dark:hover:text-[#f6f4f0] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-6">
              {/* Future Opening Date */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="capsule-unlock-date"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#4f4d57] dark:text-[#c7c4d1]"
                  >
                    <Calendar
                      className="h-4 w-4 text-[#6d5bd0] dark:text-[#b9acff]"
                      aria-hidden="true"
                    />
                    <span>Future Opening Date</span>
                  </label>
                  {selectedDaysAhead !== null && selectedDaysAhead > 0 && (
                    <span className="text-xs font-medium text-[#5b49be] dark:text-[#b9acff] tabular-nums">
                      {formatCountdown(selectedDaysAhead)} ·{' '}
                      {formatDateKeyReadable(unlockDate)}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id="capsule-unlock-date"
                    type="date"
                    min={tomorrowKey}
                    value={unlockDate}
                    onChange={(e) => {
                      setUnlockDate(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    className="min-h-[42px] rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3.5 py-2 text-sm text-[#1f2024] dark:text-[#f6f4f0] tabular-nums focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20"
                  />

                  {[
                    { label: '1 Week', days: 7 },
                    { label: '1 Month', days: 30 },
                    { label: '3 Months', days: 90 },
                    { label: '1 Year', days: 365 },
                  ].map((preset) => {
                    const presetKey = addDaysToDateKey(todayKey, preset.days);
                    const active = unlockDate === presetKey;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setUnlockDate(presetKey);
                          if (formError) setFormError(null);
                        }}
                        className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#6d5bd0] bg-[#efeafd] text-[#5b49be] dark:border-[#8f7ee8] dark:bg-[#292440] dark:text-[#b9acff]'
                            : 'border-[#e6dfd4] bg-[#fffdf9] text-[#4f4d57] hover:bg-[#f4eee5] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#c7c4d1] dark:hover:bg-[#2d2a38]'
                        }`}
                      >
                        In {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Quote Attachment */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#4f4d57] dark:text-[#c7c4d1]">
                    Inspirational Quote{' '}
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
                          className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#24222d] px-2.5 py-1 text-xs font-medium text-[#5b49be] dark:text-[#b9acff] hover:bg-[#efeafd] dark:hover:bg-[#292440] transition-colors cursor-pointer"
                        >
                          Use Current Quote
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAttachedQuote(toQuoteSnapshot(dailyQuote));
                            setShowQuotePicker(false);
                          }}
                          className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#24222d] px-2.5 py-1 text-xs font-medium text-[#a5482e] dark:text-[#f4a98e] hover:bg-[#fdf0ea] dark:hover:bg-[#32221e] transition-colors cursor-pointer"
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
                  <div className="rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] border-l-4 border-l-[#6d5bd0] dark:border-l-[#a798f5] bg-[#fffdf9]/90 dark:bg-[#17161e] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold text-[#5b49be] dark:text-[#b9acff]">
                          {attachedQuote.category}
                        </span>
                        <p className="font-serif text-base leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                          “{attachedQuote.text}”
                        </p>
                        <p className="text-xs font-medium text-[#5a5861] dark:text-[#a6a3b0]">
                          — {attachedQuote.author}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAttachedQuote(null)}
                        aria-label="Remove quote from capsule"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#a5482e] hover:bg-[#fdf0ea] dark:text-[#f6b8a2] dark:hover:bg-[#32221e] transition-colors cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-[#ded5c8] dark:border-[#2d2b36] bg-[#fffdf9]/55 dark:bg-[#17161e]/55 px-4 py-3 text-xs text-[#6b6873] dark:text-[#9c98a8]">
                    No quote attached — your capsule will be sealed as a pure
                    personal letter to your future self.
                  </p>
                )}

                {showQuotePicker && (
                  <div className="rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#16151c] p-3.5 space-y-3">
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8a8691]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={quoteSearch}
                        onChange={(e) => setQuoteSearch(e.target.value)}
                        placeholder="Search quotes or authors..."
                        aria-label="Search quotes for time capsule"
                        className="min-h-[38px] w-full rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#1c1b23] pl-9 pr-3 text-xs sm:text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:border-[#6d5bd0] focus:outline-none"
                      />
                    </div>

                    <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                      {pickerQuotes.length === 0 ? (
                        <p className="py-4 text-center text-xs text-[#6b6873] dark:text-[#9c98a8]">
                          No quotes match your search.
                        </p>
                      ) : (
                        pickerQuotes.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setAttachedQuote(toQuoteSnapshot(item));
                              setShowQuotePicker(false);
                            }}
                            className="w-full rounded-xl border border-[#e8e1d7] bg-[#faf6f0]/75 hover:border-[#cfc4b6] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#1c1b23] dark:hover:bg-[#25232e] px-3 py-2 text-left transition-colors cursor-pointer"
                          >
                            <p className="font-serif text-sm text-[#1f2024] dark:text-[#f6f4f0] line-clamp-2">
                              “{item.text}”
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#6b6873] dark:text-[#a6a3b0]">
                              — {item.author} · {item.category}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Personal Message */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="capsule-message-input"
                    className="text-xs font-semibold text-[#4f4d57] dark:text-[#c7c4d1]"
                  >
                    Personal Message to Future Me
                  </label>
                  <span className="text-[11px] tabular-nums text-[#8a8691]">
                    {message.length} chars
                  </span>
                </div>
                <textarea
                  id="capsule-message-input"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Dear future me, I hope when you read this..."
                  className="w-full rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9]/90 dark:bg-[#17161e] px-4 py-3.5 text-sm sm:text-[15px] leading-relaxed text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] transition-colors focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20 dark:focus:border-[#a798f5]"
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

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#eae3d9] dark:border-[#2d2b36] pt-4">
                <button
                  type="button"
                  onClick={() => setIsComposerOpen(false)}
                  className="inline-flex min-h-[42px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#24222d] px-4 py-2 text-xs sm:text-sm font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:shadow-sm hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Seal Time Capsule</span>
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {capsules.length === 0 ? (
        !isComposerOpen && (
          <motion.div
            initial={
              shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }
            }
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-gradient-to-br from-[#fffdf9] via-[#faf6f0] to-[#efeafd]/50 dark:from-[#1c1b23] dark:via-[#181720] dark:to-[#251f38]/60 px-6 py-12 sm:p-14 text-center shadow-[0_14px_40px_-24px_rgba(31,32,36,0.12)]"
          >
            <div className="mx-auto flex justify-center">
              <SealedCapsuleArt />
            </div>
            <h2 className="mt-5 font-serif text-xl sm:text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
              Send encouragement across time
            </h2>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#5a5861] dark:text-[#a6a3b0]">
              Create a time capsule with a personal letter and optional quote.
              It stays sealed until your chosen future date arrives.
            </p>
            <button
              type="button"
              onClick={() => {
                resetComposer();
                setIsComposerOpen(true);
              }}
              className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:shadow-sm hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Write First Capsule</span>
            </button>
          </motion.div>
        )
      ) : (
        <div className="space-y-8">
          {/* 1. Unlocked Capsules Section */}
          <section aria-labelledby="unlocked-capsules-heading" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MailOpen
                  className="h-4 w-4 text-[#5b49be] dark:text-[#b9acff]"
                  aria-hidden="true"
                />
                <h2
                  id="unlocked-capsules-heading"
                  className="font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]"
                >
                  Unlocked Capsules
                </h2>
              </div>
              <span className="text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0] tabular-nums">
                {unlockedCapsules.length}{' '}
                {unlockedCapsules.length === 1 ? 'capsule' : 'capsules'}
              </span>
            </div>

            {unlockedCapsules.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#ded5c8] dark:border-[#2d2b36] bg-[#fffdf9]/60 dark:bg-[#1c1b23]/55 px-6 py-8 text-center">
                <p className="text-sm text-[#5a5861] dark:text-[#a6a3b0]">
                  No capsules have reached their opening date yet. Your upcoming
                  letters are waiting patiently below.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {unlockedCapsules.map((capsule) => {
                  const isConfirmingDelete = confirmDeleteId === capsule.id;
                  return (
                    <article
                      key={capsule.id}
                      className={`rounded-3xl border p-5 sm:p-7 transition-all duration-150 ${
                        !capsule.isOpened
                          ? 'border-[#c8b9f2] dark:border-[#5b4ca3] bg-gradient-to-br from-[#fffdf9] via-[#f6f1fe] to-[#fdf0ea]/70 dark:from-[#211d32] dark:via-[#1c1b26] dark:to-[#2c2123] shadow-[0_16px_42px_-22px_rgba(91,73,190,0.28)]'
                          : 'border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 shadow-xs hover:shadow-md'
                      }`}
                    >
                      {!capsule.isOpened ? (
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-start gap-4">
                            <SealedCapsuleArt unlocked={true} />
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Ready to Open!</span>
                              </div>
                              <h3 className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                                A letter from {formatIsoDateReadable(capsule.createdAt)}
                              </h3>
                              <p className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                                Unlocked on {formatDateKeyReadable(capsule.unlockDate)}
                                {capsule.quote ? ' · Includes an inspirational quote' : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleTriggerOpen(capsule)}
                              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:shadow-md hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                            >
                              <MailOpen className="h-4 w-4" aria-hidden="true" />
                              <span>Open Capsule</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#efe8de] dark:border-[#2a2833] pb-3.5 text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                            <div className="flex flex-wrap items-center gap-2 tabular-nums">
                              <span className="font-semibold text-[#5b49be] dark:text-[#b9acff]">
                                Unlocked {formatDateKeyReadable(capsule.unlockDate)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                Sealed {formatIsoDateReadable(capsule.createdAt)}
                              </span>
                            </div>

                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                capsule.isRead
                                  ? 'text-[#2d6a4f] dark:text-[#8fd4ac]'
                                  : 'text-[#b45338] dark:text-[#f4a98e]'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{capsule.isRead ? 'Read' : 'Unread'}</span>
                            </span>
                          </div>

                          {capsule.quote && (
                            <div className="mt-4 rounded-r-2xl border-l-3 border-[#6d5bd0] dark:border-[#a798f5] bg-[#faf6f0]/90 dark:bg-[#16151c] px-4 py-3.5">
                              <span className="text-[11px] font-semibold text-[#5b49be] dark:text-[#b9acff]">
                                {capsule.quote.category}
                              </span>
                              <blockquote className="mt-1 font-serif text-base sm:text-lg leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                                “{capsule.quote.text}”
                              </blockquote>
                              <p className="mt-1 text-xs font-medium text-[#5a5861] dark:text-[#a6a3b0]">
                                — {capsule.quote.author}
                              </p>
                            </div>
                          )}

                          <p className="mt-4 whitespace-pre-wrap text-sm sm:text-[15px] leading-[1.7] text-[#26252b] dark:text-[#ece9e2]">
                            {capsule.message}
                          </p>

                          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#efe8de] dark:border-[#2a2833] pt-3.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleTriggerOpen(capsule)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-1.5 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#efeafd] hover:text-[#5b49be] dark:hover:bg-[#292440] dark:hover:text-[#b9acff] transition-colors cursor-pointer"
                              >
                                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>View Reveal</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onToggleReadCapsule(capsule.id)}
                                aria-pressed={capsule.isRead}
                                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                  capsule.isRead
                                    ? 'border-[#bfe2cd] bg-[#e7f4ec] text-[#245c3d] dark:border-[#2c4f3b] dark:bg-[#192d22] dark:text-[#96dab2]'
                                    : 'border-[#e6dfd4] bg-[#faf6f0] text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#e3e0ea]'
                                }`}
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {capsule.isRead ? 'Marked as Read' : 'Mark as Read'}
                                </span>
                              </button>
                            </div>

                            {isConfirmingDelete ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteCapsule(capsule.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="inline-flex min-h-[38px] items-center rounded-xl bg-[#b45338] hover:bg-[#9c442b] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="inline-flex min-h-[38px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3 py-1.5 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(capsule.id)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#a5482e] hover:bg-[#fdf0ea] dark:text-[#f6b8a2] dark:hover:bg-[#32221e] transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Upcoming Locked Capsules Section */}
          <section aria-labelledby="upcoming-capsules-heading" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock
                  className="h-4 w-4 text-[#b45338] dark:text-[#f4a98e]"
                  aria-hidden="true"
                />
                <h2
                  id="upcoming-capsules-heading"
                  className="font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]"
                >
                  Upcoming Capsules
                </h2>
              </div>
              <span className="text-xs font-medium text-[#6b6873] dark:text-[#a6a3b0] tabular-nums">
                {upcomingCapsules.length}{' '}
                {upcomingCapsules.length === 1 ? 'sealed' : 'sealed'}
              </span>
            </div>

            {upcomingCapsules.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#ded5c8] dark:border-[#2d2b36] bg-[#fffdf9]/60 dark:bg-[#1c1b23]/55 px-6 py-8 text-center">
                <p className="text-sm text-[#5a5861] dark:text-[#a6a3b0]">
                  No upcoming capsules sealed right now. Seal a new message for
                  a future milestone!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {upcomingCapsules.map((capsule) => {
                  const daysLeft = getCalendarDayDiff(
                    todayKey,
                    capsule.unlockDate
                  );
                  const isConfirmingDelete = confirmDeleteId === capsule.id;

                  return (
                    <article
                      key={capsule.id}
                      className="relative overflow-hidden flex flex-col justify-between rounded-3xl border border-[#e6dcd0] dark:border-[#322e42] bg-gradient-to-br from-[#fffdf9] via-[#faf6f0] to-[#efeafd]/45 dark:from-[#1d1b25] dark:via-[#191820] dark:to-[#241f35] p-5 sm:p-6 shadow-xs transition-all duration-150 hover:shadow-md hover:-translate-y-[1px]"
                    >
                      <div className="flex items-start gap-4">
                        <SealedCapsuleArt unlocked={false} />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#b45338] dark:text-[#f4a98e]">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{formatCountdown(daysLeft)}</span>
                          </div>
                          <h3 className="font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                            Opens {formatDateKeyReadable(capsule.unlockDate)}
                          </h3>
                          <p className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                            Sealed on {formatIsoDateReadable(capsule.createdAt)}
                            {' · '}
                            {capsule.quote
                              ? 'Includes saved quote'
                              : 'Personal letter'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[#ece3d7] dark:border-[#2d2b36] bg-[#fffdf9]/75 dark:bg-[#15141b]/75 px-3.5 py-2.5 text-xs text-[#6b6873] dark:text-[#9c98a8]">
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Message sealed until opening day</span>
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-end gap-2">
                        {isConfirmingDelete ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCapsule(capsule.id);
                                setConfirmDeleteId(null);
                              }}
                              className="inline-flex min-h-[36px] items-center rounded-xl bg-[#b45338] hover:bg-[#9c442b] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="inline-flex min-h-[36px] items-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3 py-1.5 text-xs font-medium text-[#3a3840] dark:text-[#e3e0ea] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(capsule.id)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-[#a5482e] hover:bg-[#fdf0ea] dark:text-[#f6b8a2] dark:hover:bg-[#32221e] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Dreamy Capsule Opening Animation Modal */}
      <AnimatePresence>
        {openingCapsule && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="capsule-reveal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpeningCapsule(null)}
              className="fixed inset-0 bg-[#141318]/65 backdrop-blur-xs"
            />

            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.92, y: 16 }
              }
              animate={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1, y: 0 }
              }
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: 10 }
              }
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-[#dfd4f6] dark:border-[#4b4078] bg-gradient-to-br from-[#fffdf9] via-[#faf6f0] to-[#efeafd]/70 dark:from-[#1f1c2b] dark:via-[#1a1922] dark:to-[#292140] p-6 sm:p-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setOpeningCapsule(null)}
                aria-label="Close capsule letter"
                className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9]/90 dark:bg-[#1c1b23]/90 text-[#5a5861] hover:text-[#1f2024] dark:text-[#b5b2bf] dark:hover:text-[#f6f4f0] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              {revealPhase === 'unsealing' ? (
                <div className="py-14 text-center space-y-4">
                  <motion.div
                    initial={{ scale: 0.85, rotate: -6 }}
                    animate={{ scale: [0.9, 1.12, 1], rotate: [0, 6, 0] }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="mx-auto flex justify-center"
                  >
                    <SealedCapsuleArt unlocked={true} />
                  </motion.div>
                  <p className="font-serif text-xl font-semibold text-[#5b49be] dark:text-[#b9acff]">
                    Unsealing your capsule…
                  </p>
                </div>
              ) : (
                <motion.div
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  <div className="space-y-1 pr-8">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>A Letter From Your Past Self</span>
                    </div>
                    <h2
                      id="capsule-reveal-title"
                      className="font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]"
                    >
                      Unlocked {formatDateKeyReadable(openingCapsule.unlockDate)}
                    </h2>
                    <p className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                      Sealed on {formatIsoDateReadable(openingCapsule.createdAt)}
                    </p>
                  </div>

                  {openingCapsule.quote && (
                    <div className="rounded-r-2xl border-l-3 border-[#6d5bd0] dark:border-[#a798f5] bg-[#fffdf9]/90 dark:bg-[#15141b] px-4 py-3.5">
                      <span className="text-[11px] font-semibold text-[#5b49be] dark:text-[#b9acff]">
                        {openingCapsule.quote.category}
                      </span>
                      <blockquote className="mt-1 font-serif text-base sm:text-lg leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                        “{openingCapsule.quote.text}”
                      </blockquote>
                      <p className="mt-1 text-xs font-medium text-[#5a5861] dark:text-[#a6a3b0]">
                        — {openingCapsule.quote.author}
                      </p>
                    </div>
                  )}

                  <div className="max-h-60 overflow-y-auto rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#fffdf9]/90 dark:bg-[#17161e] p-4 sm:p-5">
                    <p className="whitespace-pre-wrap text-sm sm:text-base leading-[1.7] text-[#242329] dark:text-[#ece9e2]">
                      {openingCapsule.message}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                    {!openingCapsule.isRead && (
                      <button
                        type="button"
                        onClick={() => {
                          onToggleReadCapsule(openingCapsule.id);
                          setOpeningCapsule((prev) =>
                            prev ? { ...prev, isRead: true } : null
                          );
                        }}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#bfe2cd] bg-[#e7f4ec] text-[#245c3d] hover:bg-[#d8ecdf] dark:border-[#2c4f3b] dark:bg-[#192d22] dark:text-[#96dab2] px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Mark as Read</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setOpeningCapsule(null)}
                      className="inline-flex min-h-[42px] items-center rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
