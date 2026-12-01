import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { CalendarMoodType, MoodCalendarEntry } from '../types/quote';
import { getLocalDateKey } from '../utils/storage';

interface MoodCalendarViewProps {
  entries: Record<string, MoodCalendarEntry>;
  onSaveEntry: (entry: {
    dateKey: string;
    mood: CalendarMoodType;
    note: string;
  }) => void;
  onDeleteEntry: (dateKey: string) => void;
}

interface MoodVisualConfig {
  id: CalendarMoodType;
  label: string;
  emoji: string;
  cellClasses: string;
  selectedButtonClasses: string;
  badgeClasses: string;
  barClasses: string;
}

const CALENDAR_MOODS: MoodVisualConfig[] = [
  {
    id: 'Happy',
    label: 'Happy',
    emoji: '😊',
    cellClasses:
      'bg-[#fef5d8] border-[#f2dc9b] text-[#6d4f0a] dark:bg-[#332a15] dark:border-[#5b4a1e] dark:text-[#f8dc88]',
    selectedButtonClasses:
      'bg-[#fef5d8] border-[#e4c15a] text-[#6d4f0a] dark:bg-[#382d15] dark:border-[#c8a241] dark:text-[#f8dc88]',
    badgeClasses:
      'bg-[#fef5d8] text-[#75550c] dark:bg-[#332a15] dark:text-[#f8dc88]',
    barClasses: 'bg-[#f1cb66] dark:bg-[#d8af44]',
  },
  {
    id: 'Peaceful',
    label: 'Peaceful',
    emoji: '🌿',
    cellClasses:
      'bg-[#e7f4ec] border-[#bfe2cd] text-[#245c3d] dark:bg-[#192d22] dark:border-[#2c4f3b] dark:text-[#96dab2]',
    selectedButtonClasses:
      'bg-[#e7f4ec] border-[#7ec29b] text-[#245c3d] dark:bg-[#192d22] dark:border-[#4e8f69] dark:text-[#96dab2]',
    badgeClasses:
      'bg-[#e7f4ec] text-[#245c3d] dark:bg-[#192d22] dark:text-[#96dab2]',
    barClasses: 'bg-[#80c79f] dark:bg-[#4e9970]',
  },
  {
    id: 'Motivated',
    label: 'Motivated',
    emoji: '⚡',
    cellClasses:
      'bg-[#fdf0ea] border-[#f2c8b6] text-[#9b4229] dark:bg-[#32211d] dark:border-[#5f3b32] dark:text-[#f5b49b]',
    selectedButtonClasses:
      'bg-[#fdf0ea] border-[#e39c80] text-[#9b4229] dark:bg-[#32211d] dark:border-[#b96b52] dark:text-[#f5b49b]',
    badgeClasses:
      'bg-[#fdf0ea] text-[#9b4229] dark:bg-[#32211d] dark:text-[#f5b49b]',
    barClasses: 'bg-[#ee9c7c] dark:bg-[#cf7555]',
  },
  {
    id: 'Confident',
    label: 'Confident',
    emoji: '✨',
    cellClasses:
      'bg-[#efeafd] border-[#d3c5f7] text-[#5342b3] dark:bg-[#28223e] dark:border-[#473d6e] dark:text-[#c2b5ff]',
    selectedButtonClasses:
      'bg-[#efeafd] border-[#8b78e6] text-[#4c3aa8] dark:bg-[#2a2444] dark:border-[#8f7ee8] dark:text-[#efeafd]',
    badgeClasses:
      'bg-[#efeafd] text-[#5342b3] dark:bg-[#28223e] dark:text-[#c2b5ff]',
    barClasses: 'bg-[#9b8ae8] dark:bg-[#7f6dd8]',
  },
  {
    id: 'Grateful',
    label: 'Grateful',
    emoji: '💛',
    cellClasses:
      'bg-[#fceee3] border-[#f0cbb0] text-[#844521] dark:bg-[#302219] dark:border-[#593c2b] dark:text-[#f5c09b]',
    selectedButtonClasses:
      'bg-[#fceee3] border-[#dfa074] text-[#844521] dark:bg-[#302219] dark:border-[#b27147] dark:text-[#f5c09b]',
    badgeClasses:
      'bg-[#fceee3] text-[#844521] dark:bg-[#302219] dark:text-[#f5c09b]',
    barClasses: 'bg-[#eba676] dark:bg-[#c77d4d]',
  },
  {
    id: 'Sad',
    label: 'Sad',
    emoji: '🌧️',
    cellClasses:
      'bg-[#e8effc] border-[#c2d4f5] text-[#314e82] dark:bg-[#1c2436] dark:border-[#314163] dark:text-[#a2bff3]',
    selectedButtonClasses:
      'bg-[#e8effc] border-[#88a9e6] text-[#314e82] dark:bg-[#1c2436] dark:border-[#5b7cc0] dark:text-[#a2bff3]',
    badgeClasses:
      'bg-[#e8effc] text-[#314e82] dark:bg-[#1c2436] dark:text-[#a2bff3]',
    barClasses: 'bg-[#8aaae6] dark:bg-[#5b7cc0]',
  },
  {
    id: 'Stressed',
    label: 'Stressed',
    emoji: '🌬️',
    cellClasses:
      'bg-[#fbe9ec] border-[#f0c2ca] text-[#8f3648] dark:bg-[#331c22] dark:border-[#5c313b] dark:text-[#f0a7b5]',
    selectedButtonClasses:
      'bg-[#fbe9ec] border-[#de8a9a] text-[#8f3648] dark:bg-[#331c22] dark:border-[#ad5668] dark:text-[#f0a7b5]',
    badgeClasses:
      'bg-[#fbe9ec] text-[#8f3648] dark:bg-[#331c22] dark:text-[#f0a7b5]',
    barClasses: 'bg-[#e58c9d] dark:bg-[#bc5f71]',
  },
  {
    id: 'Tired',
    label: 'Tired',
    emoji: '☕',
    cellClasses:
      'bg-[#f1ece4] border-[#dad0c2] text-[#595045] dark:bg-[#26231f] dark:border-[#453f38] dark:text-[#cfc6b9]',
    selectedButtonClasses:
      'bg-[#f1ece4] border-[#b2a492] text-[#595045] dark:bg-[#26231f] dark:border-[#7b7063] dark:text-[#cfc6b9]',
    badgeClasses:
      'bg-[#f1ece4] text-[#595045] dark:bg-[#26231f] dark:text-[#cfc6b9]',
    barClasses: 'bg-[#b5a795] dark:bg-[#84786a]',
  },
];

const MOOD_MAP = new Map<CalendarMoodType, MoodVisualConfig>(
  CALENDAR_MOODS.map((m) => [m.id, m])
);

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function makeDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatReadableDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export const MoodCalendarView: React.FC<MoodCalendarViewProps> = ({
  entries,
  onSaveEntry,
  onDeleteEntry,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const todayKey = useMemo(() => getLocalDateKey(), []);

  const initialDate = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth()); // 0-indexed
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const existingForSelected = entries[selectedDateKey];

  const [draftMood, setDraftMood] = useState<CalendarMoodType>(
    existingForSelected?.mood ?? 'Happy'
  );
  const [draftNote, setDraftNote] = useState<string>(
    existingForSelected?.note ?? ''
  );
  const [summaryScope, setSummaryScope] = useState<'month' | 'all'>('month');

  // Sync editor fields whenever user selects another date or entries update externally
  useEffect(() => {
    const current = entries[selectedDateKey];
    setDraftMood(current?.mood ?? 'Happy');
    setDraftNote(current?.note ?? '');
  }, [selectedDateKey, entries]);

  const monthLabel = useMemo(() => {
    const date = new Date(viewYear, viewMonth, 1);
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
    }).format(date);
  }, [viewYear, viewMonth]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun..6=Sat
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: ({ day: number; dateKey: string } | null)[] = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        day,
        dateKey: makeDateKey(viewYear, viewMonth, day),
      });
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(todayKey);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveEntry({
      dateKey: selectedDateKey,
      mood: draftMood,
      note: draftNote.trim(),
    });
  };

  const isViewingCurrentMonth =
    viewYear === initialDate.getFullYear() &&
    viewMonth === initialDate.getMonth();

  const currentMonthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;

  const scopedEntries = useMemo(() => {
    const all = Object.values(entries);
    if (summaryScope === 'all') return all;
    return all.filter((entry) => entry.dateKey.startsWith(currentMonthPrefix));
  }, [entries, summaryScope, currentMonthPrefix]);

  const distributionStats = useMemo(() => {
    const counts = new Map<CalendarMoodType, number>();
    for (const m of CALENDAR_MOODS) {
      counts.set(m.id, 0);
    }
    let notesCount = 0;
    for (const entry of scopedEntries) {
      counts.set(entry.mood, (counts.get(entry.mood) ?? 0) + 1);
      if (entry.note.trim().length > 0) {
        notesCount += 1;
      }
    }

    const total = scopedEntries.length;
    const rows = CALENDAR_MOODS.map((config) => {
      const count = counts.get(config.id) ?? 0;
      const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
      return { config, count, percentage };
    }).sort((a, b) => b.count - a.count);

    const topCount = rows[0]?.count ?? 0;
    const topMoods =
      topCount > 0 ? rows.filter((r) => r.count === topCount) : [];

    return {
      total,
      notesCount,
      rows,
      topMoods,
    };
  }, [scopedEntries]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            Mood Calendar
          </h1>
          <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
            Track how you feel each day, leave a short memory, and reflect on
            your emotional rhythm.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#6b6873] dark:text-[#a6a3b0] tabular-nums">
          <CalendarIcon className="h-4 w-4 text-[#6d5bd0] dark:text-[#b9acff]" aria-hidden="true" />
          <span>
            {Object.keys(entries).length}{' '}
            {Object.keys(entries).length === 1 ? 'day' : 'days'} logged overall
          </span>
        </div>
      </div>

      {/* Main Two-Column Calendar & Day Editor */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.3fr_0.95fr] lg:items-start">
        {/* Interactive Monthly Calendar Card */}
        <section
          aria-label="Monthly mood calendar"
          className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-4 sm:p-6 shadow-[0_14px_40px_-24px_rgba(31,32,36,0.12)]"
        >
          {/* Month Navigation Header */}
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#efe8de] dark:border-[#2a2833]">
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                {monthLabel}
              </h2>
              {(!isViewingCurrentMonth || selectedDateKey !== todayKey) && (
                <button
                  type="button"
                  onClick={handleJumpToday}
                  className="rounded-lg border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] px-2.5 py-1 text-xs font-medium text-[#5b49be] dark:text-[#b9acff] hover:bg-[#efeafd] dark:hover:bg-[#292440] transition-colors cursor-pointer"
                >
                  Today
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] active:scale-[0.96] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#24222d] text-[#3a3840] dark:text-[#e3e0ea] hover:bg-[#f2ebe0] dark:hover:bg-[#2e2c39] active:scale-[0.96] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2 text-center">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-1 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#7a7682] dark:text-[#9692a2]"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="mt-1.5 grid grid-cols-7 gap-1.5 sm:gap-2">
            {calendarCells.map((cell, index) => {
              if (!cell) {
                return (
                  <div
                    key={`empty-${index}`}
                    aria-hidden="true"
                    className="min-h-[54px] sm:min-h-[66px] rounded-2xl bg-[#faf6f0]/35 dark:bg-[#16151c]/35"
                  />
                );
              }

              const entry = entries[cell.dateKey];
              const moodCfg = entry ? MOOD_MAP.get(entry.mood) : undefined;
              const isSelected = selectedDateKey === cell.dateKey;
              const isToday = todayKey === cell.dateKey;
              const hasNote = Boolean(entry && entry.note.trim().length > 0);

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDateKey(cell.dateKey)}
                  aria-label={`${formatReadableDateKey(cell.dateKey)}${
                    entry ? `, Mood: ${entry.mood}` : ', No mood recorded'
                  }`}
                  aria-pressed={isSelected}
                  className={`relative flex min-h-[54px] sm:min-h-[66px] flex-col items-center justify-between rounded-2xl border p-1.5 sm:p-2 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.97] ${
                    moodCfg
                      ? moodCfg.cellClasses
                      : 'border-[#ece5db] bg-[#faf6f0]/75 text-[#2c2b30] hover:bg-[#f2ebe0] dark:border-[#2a2833] dark:bg-[#22202b]/80 dark:text-[#e3e0ea] dark:hover:bg-[#2a2836]'
                  } ${
                    isSelected
                      ? 'ring-2 ring-[#6d5bd0] ring-offset-2 ring-offset-[#fffdf9] dark:ring-[#a798f5] dark:ring-offset-[#1c1b23] shadow-xs'
                      : ''
                  }`}
                >
                  <div className="flex w-full items-center justify-between px-0.5">
                    <span
                      className={`text-[11px] sm:text-xs font-semibold tabular-nums leading-none ${
                        isToday && !moodCfg
                          ? 'text-[#5b49be] dark:text-[#b9acff]'
                          : ''
                      }`}
                    >
                      {cell.day}
                    </span>

                    {isToday ? (
                      <span
                        title="Today"
                        className="h-1.5 w-1.5 rounded-full bg-[#6d5bd0] dark:bg-[#a798f5]"
                      />
                    ) : hasNote ? (
                      <span
                        title="Has personal note"
                        className="h-1.5 w-1.5 rounded-full bg-current opacity-55"
                      />
                    ) : null}
                  </div>

                  <div className="flex flex-1 items-center justify-center">
                    {moodCfg ? (
                      <span
                        className="text-base sm:text-xl leading-none select-none"
                        aria-hidden="true"
                      >
                        {moodCfg.emoji}
                      </span>
                    ) : (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#d8cfc2] dark:bg-[#3a3746] opacity-55"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Subtle Pastel Legend */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#efe8de] dark:border-[#2a2833] pt-3.5 text-[11px] text-[#6b6873] dark:text-[#a6a3b0]">
            <span>Tap any date to log or update its mood</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#6d5bd0] dark:bg-[#a798f5]" />
                <span>Today</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#6b6873] dark:bg-[#a6a3b0]" />
                <span>Has note</span>
              </span>
            </div>
          </div>
        </section>

        {/* Selected Date Mood & Note Editor */}
        <section
          aria-label="Selected day mood editor"
          className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-5 sm:p-6 shadow-[0_14px_40px_-24px_rgba(31,32,36,0.12)]"
        >
          <div className="space-y-1.5 border-b border-[#efe8de] dark:border-[#2a2833] pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5b49be] dark:text-[#b9acff]">
                {selectedDateKey === todayKey ? 'Today' : 'Selected Date'}
              </span>
              {existingForSelected ? (
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                    MOOD_MAP.get(existingForSelected.mood)?.badgeClasses ?? ''
                  }`}
                >
                  <span aria-hidden="true">
                    {MOOD_MAP.get(existingForSelected.mood)?.emoji}
                  </span>
                  <span>Logged: {existingForSelected.mood}</span>
                </span>
              ) : (
                <span className="text-[11px] text-[#8a8691]">
                  No mood logged yet
                </span>
              )}
            </div>
            <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
              {formatReadableDateKey(selectedDateKey)}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-5">
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#4f4d57] dark:text-[#c7c4d1]">
                Choose Primary Mood
              </span>
              <div
                role="group"
                aria-label="Select mood for this date"
                className="grid grid-cols-2 gap-2"
              >
                {CALENDAR_MOODS.map((item) => {
                  const isSelected = draftMood === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setDraftMood(item.id)}
                      className={`flex min-h-[42px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] active:scale-[0.98] ${
                        isSelected
                          ? `${item.selectedButtonClasses} shadow-xs`
                          : 'border-[#e6dfd4] bg-[#faf6f0]/80 text-[#3a3840] hover:bg-[#f2ebe0] dark:border-[#2d2b36] dark:bg-[#24222d] dark:text-[#d5d2de] dark:hover:bg-[#2d2a38]'
                      }`}
                    >
                      <span className="text-base leading-none" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="mood-calendar-note"
                  className="text-xs font-semibold text-[#4f4d57] dark:text-[#c7c4d1]"
                >
                  Short Personal Note{' '}
                  <span className="font-normal text-[#8a8691]">(Optional)</span>
                </label>
                <span className="text-[11px] tabular-nums text-[#8a8691]">
                  {draftNote.length} / 280
                </span>
              </div>
              <textarea
                id="mood-calendar-note"
                rows={3}
                maxLength={280}
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder="What shaped your mood on this day?"
                className="w-full rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0]/75 dark:bg-[#17161e] px-3.5 py-2.5 text-sm leading-relaxed text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] transition-colors focus:border-[#6d5bd0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]/20 dark:focus:border-[#a798f5]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {existingForSelected ? (
                <button
                  type="button"
                  onClick={() => onDeleteEntry(selectedDateKey)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-[#a5482e] hover:bg-[#fdf0ea] dark:text-[#f6b8a2] dark:hover:bg-[#32221e] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b45338]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              ) : (
                <span />
              )}

              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] dark:bg-[#7c6be6] dark:hover:bg-[#6d5bd0] px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs hover:shadow-sm hover:-translate-y-[1px] active:scale-[0.98] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>
                  {existingForSelected ? 'Update Entry' : 'Save Mood'}
                </span>
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Mood Summary & Distribution Chart */}
      <section
        aria-label="Mood summary and distribution"
        className="rounded-3xl border border-[#e8e1d7] dark:border-[#2d2b36] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/92 p-5 sm:p-7 shadow-[0_14px_40px_-24px_rgba(31,32,36,0.12)] space-y-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#efe8de] dark:border-[#2a2833] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#efeafd] dark:bg-[#292440] text-[#5b49be] dark:text-[#b9acff]">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                Mood Insights
              </h2>
              <p className="text-xs text-[#6b6873] dark:text-[#a6a3b0]">
                {summaryScope === 'month'
                  ? `Patterns across ${monthLabel}`
                  : 'Patterns across your entire calendar'}
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Summary timeframe"
            className="inline-flex rounded-xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#16151c] p-1 self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => setSummaryScope('month')}
              aria-pressed={summaryScope === 'month'}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                summaryScope === 'month'
                  ? 'bg-[#fffdf9] dark:bg-[#292734] text-[#5b49be] dark:text-[#b9acff] shadow-xs'
                  : 'text-[#6b6873] dark:text-[#9c98a8] hover:text-[#1f2024] dark:hover:text-[#f6f4f0]'
              }`}
            >
              This Month
            </button>
            <button
              type="button"
              onClick={() => setSummaryScope('all')}
              aria-pressed={summaryScope === 'all'}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                summaryScope === 'all'
                  ? 'bg-[#fffdf9] dark:bg-[#292734] text-[#5b49be] dark:text-[#b9acff] shadow-xs'
                  : 'text-[#6b6873] dark:text-[#9c98a8] hover:text-[#1f2024] dark:hover:text-[#f6f4f0]'
              }`}
            >
              All Time
            </button>
          </div>
        </div>

        {distributionStats.total === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#e2d8ca] dark:border-[#2d2b36] bg-[#faf6f0]/55 dark:bg-[#16151c]/55 px-6 py-8 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#efeafd] dark:bg-[#292440] text-[#5b49be] dark:text-[#b9acff]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 font-serif text-lg font-medium text-[#1f2024] dark:text-[#f6f4f0]">
              No moods logged{' '}
              {summaryScope === 'month' ? `for ${monthLabel}` : 'yet'}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#5a5861] dark:text-[#a6a3b0]">
              Select a date on the calendar and save a mood to see your summary
              and distribution chart.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.85fr_1.35fr] lg:items-start">
            {/* Most Frequent Mood Summary Cards */}
            <div className="space-y-3">
              <div className="rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-gradient-to-br from-[#faf6f0] to-[#fdf0ea]/50 dark:from-[#17161e] dark:to-[#241c1b] p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6b6873] dark:text-[#a6a3b0]">
                  Most Frequent Mood
                </span>

                {distributionStats.topMoods.length > 0 && (
                  <div className="mt-3 flex items-center gap-3.5">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border text-2xl ${distributionStats.topMoods[0].config.cellClasses}`}
                      aria-hidden="true"
                    >
                      {distributionStats.topMoods[0].config.emoji}
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0] truncate">
                        {distributionStats.topMoods
                          .map((item) => item.config.label)
                          .join(' & ')}
                      </p>
                      <p className="text-xs text-[#5a5861] dark:text-[#b5b2bf] tabular-nums mt-0.5">
                        {distributionStats.topMoods[0].count}{' '}
                        {distributionStats.topMoods[0].count === 1
                          ? 'day'
                          : 'days'}{' '}
                        ({distributionStats.topMoods[0].percentage}% of entries)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0]/75 dark:bg-[#17161e] p-4">
                  <span className="text-[11px] font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                    Days Logged
                  </span>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0] tabular-nums">
                    {distributionStats.total}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e6dfd4] dark:border-[#2d2b36] bg-[#faf6f0]/75 dark:bg-[#17161e] p-4">
                  <span className="text-[11px] font-medium text-[#6b6873] dark:text-[#a6a3b0]">
                    Notes Written
                  </span>
                  <p className="mt-1 font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0] tabular-nums">
                    {distributionStats.notesCount}
                  </p>
                </div>
              </div>
            </div>

            {/* Simple Mood Distribution Bar Chart */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6b6873] dark:text-[#a6a3b0]">
                Mood Distribution
              </h3>
              <div className="space-y-2.5">
                {distributionStats.rows.map(({ config, count, percentage }) => (
                  <div key={config.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 font-medium text-[#2c2b30] dark:text-[#e3e0ea]">
                        <span aria-hidden="true">{config.emoji}</span>
                        <span>{config.label}</span>
                      </div>
                      <span className="tabular-nums text-[#6b6873] dark:text-[#a6a3b0]">
                        {count} {count === 1 ? 'day' : 'days'} ({percentage}%)
                      </span>
                    </div>

                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#efe8de] dark:bg-[#262430]">
                      <motion.div
                        initial={
                          shouldReduceMotion
                            ? { width: `${percentage}%` }
                            : { width: 0 }
                        }
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className={`h-full rounded-full ${config.barClasses}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
