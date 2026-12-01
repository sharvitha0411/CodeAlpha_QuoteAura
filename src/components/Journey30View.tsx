import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Lock,
  Sparkles,
} from 'lucide-react';
import { JOURNEY_30_DAYS } from '../data/experiencesData';
import { Journey30State, Quote } from '../types/quote';

interface Journey30ViewProps {
  allQuotes: Quote[];
  journeyState: Journey30State;
  onCompleteDay: (day: number, note: string) => void;
  onSaveDayNote: (day: number, note: string) => void;
}

export const Journey30View: React.FC<Journey30ViewProps> = ({
  allQuotes,
  journeyState,
  onCompleteDay,
  onSaveDayNote,
}) => {
  const completedSet = useMemo(
    () => new Set(journeyState.completedDays),
    [journeyState.completedDays]
  );

  const highestUnlockedDay = useMemo(() => {
    if (journeyState.completedDays.length === 0) return 1;
    const maxDone = Math.max(...journeyState.completedDays);
    return Math.min(30, maxDone + 1);
  }, [journeyState.completedDays]);

  const [selectedDay, setSelectedDay] = useState<number>(highestUnlockedDay);
  const [draftNote, setDraftNote] = useState<string>(
    () => journeyState.notesByDay[highestUnlockedDay] ?? ''
  );

  const daySpec =
    JOURNEY_30_DAYS.find((d) => d.day === selectedDay) ?? JOURNEY_30_DAYS[0];

  const dayQuote = useMemo(() => {
    const pool = allQuotes.filter((q) => q.category === daySpec.category);
    const list = pool.length > 0 ? pool : allQuotes;
    return list[(daySpec.day * 7) % list.length] ?? allQuotes[0];
  }, [allQuotes, daySpec]);

  const handleSelectDay = (day: number) => {
    if (day > highestUnlockedDay && !completedSet.has(day)) return;
    setSelectedDay(day);
    setDraftNote(journeyState.notesByDay[day] ?? '');
  };

  const progressPct = Math.round(
    (journeyState.completedDays.length / JOURNEY_30_DAYS.length) * 100
  );

  const isSelectedCompleted = completedSet.has(daySpec.day);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          30-Day Inspiration Journey
        </h1>
        <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          One quote, one reflection question, and one practical challenge each
          day—unlocking sequentially as you progress.
        </p>
      </div>

      {/* Journey Progress Header */}
      <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#6c6876] dark:text-[#9c98a8]">
            Overall Progress
          </p>
          <p className="font-serif text-2xl font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
            {journeyState.completedDays.length} / 30 Days ({progressPct}%)
          </p>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#eee6da] dark:bg-[#2a2835]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#6d5bd0] to-[#e98b6b] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-center md:justify-end gap-2 text-xs font-medium text-[#c25c3e] dark:text-[#f4a98e]">
          <Flame className="h-4 w-4" aria-hidden="true" />
          <span className="tabular-nums">
            Journey Streak: {journeyState.streakDays}{' '}
            {journeyState.streakDays === 1 ? 'day' : 'days'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 30-Day Grid Map */}
        <div className="lg:col-span-5 rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
              30-Day Path
            </h2>
            <span className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
              Next unlocked: Day {highestUnlockedDay}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {JOURNEY_30_DAYS.map((d) => {
              const done = completedSet.has(d.day);
              const unlocked = d.day <= highestUnlockedDay || done;
              const active = d.day === daySpec.day;
              return (
                <button
                  key={d.day}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => handleSelectDay(d.day)}
                  title={`Day ${d.day}: ${d.title}`}
                  className={`relative flex h-12 flex-col items-center justify-center rounded-xl border text-xs font-semibold tabular-nums transition-all ${
                    active
                      ? 'border-[#6d5bd0] bg-[#6d5bd0] text-white shadow-sm cursor-pointer'
                      : done
                        ? 'border-[#bde3cd] bg-[#eaf7ef] text-[#266e49] dark:border-[#2c5e44] dark:bg-[#1b3326] dark:text-[#7ad1a3] cursor-pointer'
                        : unlocked
                          ? 'border-[#e5ddd2] bg-[#faf6f0] text-[#1f2024] hover:border-[#6d5bd0]/60 dark:border-[#2d2b36] dark:bg-[#22202b] dark:text-[#f6f4f0] cursor-pointer'
                          : 'border-[#eee6da] bg-[#faf6f0]/50 text-[#a5a0ae] dark:border-[#262430] dark:bg-[#18171f] dark:text-[#5b5769] cursor-not-allowed'
                  }`}
                >
                  <span>D{d.day}</span>
                  {!unlocked && (
                    <Lock className="h-2.5 w-2.5 mt-0.5 opacity-60" aria-hidden="true" />
                  )}
                  {done && !active && (
                    <CheckCircle2
                      className="h-2.5 w-2.5 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Focus Card */}
        <div className="lg:col-span-7 rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#efeafd] dark:bg-[#2a2444] px-2.5 py-1 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Day {daySpec.day} · {daySpec.category}
              </span>
            </span>

            {isSelectedCompleted && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#e8f5ee] dark:bg-[#1e3328] px-2.5 py-1 text-xs font-semibold text-[#2b7a52] dark:text-[#7ad1a3]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Completed</span>
              </span>
            )}
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            {daySpec.title}
          </h2>

          {dayQuote && (
            <div className="rounded-2xl border border-[#ece3d5] dark:border-[#2f2d3b] bg-[#faf6f0] dark:bg-[#22202b] p-5 space-y-2">
              <blockquote className="font-serif text-lg sm:text-xl leading-relaxed text-[#1f2024] dark:text-[#f6f4f0]">
                “{dayQuote.text}”
              </blockquote>
              <p className="text-xs font-medium text-[#6c6876] dark:text-[#9c98a8]">
                — {dayQuote.author}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#ece4d8] dark:border-[#2c2a36] p-4 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5b49be] dark:text-[#b9acff]">
                Reflection Prompt
              </p>
              <p className="text-xs leading-relaxed text-[#2c2b30] dark:text-[#e6e3ec]">
                {daySpec.reflectionQuestion}
              </p>
            </div>
            <div className="rounded-2xl border border-[#ece4d8] dark:border-[#2c2a36] p-4 space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#2b7a52] dark:text-[#7ad1a3]">
                Daily Action Challenge
              </p>
              <p className="text-xs leading-relaxed text-[#2c2b30] dark:text-[#e6e3ec]">
                {daySpec.challenge}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="journey-day-note"
              className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]"
            >
              Day {daySpec.day} Reflection Note
            </label>
            <textarea
              id="journey-day-note"
              rows={3}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="Jot down your thoughts or how you practiced today’s challenge..."
              className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3.5 py-2.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                onCompleteDay(daySpec.day, draftNote.trim());
                if (daySpec.day < 30) {
                  const next = daySpec.day + 1;
                  setSelectedDay(next);
                  setDraftNote(journeyState.notesByDay[next] ?? '');
                }
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-5 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {isSelectedCompleted
                  ? `Update Day ${daySpec.day}`
                  : `Complete Day ${daySpec.day}`}
              </span>
            </button>

            {draftNote.trim() !== (journeyState.notesByDay[daySpec.day] ?? '') && (
              <button
                type="button"
                onClick={() => onSaveDayNote(daySpec.day, draftNote.trim())}
                className="rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] px-4 py-2.5 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#262430] cursor-pointer"
              >
                Save Note Only
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
