import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Clock,
  Eye,
  Mail,
  Smile,
  Target,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import { getQuoteById } from '../data/quotes';
import {
  AchievementState,
  HistoryEntry,
  JournalEntry,
  MoodCalendarEntry,
  PersonalGoal,
  Quote,
  TimeCapsule,
  ViewMode,
} from '../types/quote';
import { getLocalDateKey } from '../utils/storage';

interface TimelineMoment {
  id: string;
  dateKey: string;
  timestamp: string;
  kind:
    | 'quote'
    | 'journal'
    | 'mood'
    | 'achievement'
    | 'capsule'
    | 'goal';
  title: string;
  detail: string;
  sublabel?: string;
}

interface TimeTravelViewProps {
  historyEntries: HistoryEntry[];
  customQuotes: Quote[];
  journalEntries: JournalEntry[];
  moodCalendarEntries: Record<string, MoodCalendarEntry>;
  achievementState: AchievementState;
  capsules: TimeCapsule[];
  goals: PersonalGoal[];
  onOpenQuoteInHome: (quote: Quote) => void;
  onNavigate: (view: ViewMode) => void;
}

function toLocalKeyFromIso(isoOrDate: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoOrDate)) return isoOrDate;
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return getLocalDateKey();
  return getLocalDateKey(d);
}

export const TimeTravelView: React.FC<TimeTravelViewProps> = ({
  historyEntries,
  customQuotes,
  journalEntries,
  moodCalendarEntries,
  achievementState,
  capsules,
  goals,
  onOpenQuoteInHome,
  onNavigate,
}) => {
  const moments = useMemo(() => {
    const items: TimelineMoment[] = [];

    for (const h of historyEntries) {
      const q = getQuoteById(h.quoteId, customQuotes);
      if (!q) continue;
      items.push({
        id: `hist-${h.quoteId}-${h.viewedAt}`,
        dateKey: toLocalKeyFromIso(h.viewedAt),
        timestamp: h.viewedAt,
        kind: 'quote',
        title: `“${q.text}”`,
        detail: `— ${q.author} (${q.category})`,
        sublabel: 'Quote Explored',
      });
    }

    for (const j of journalEntries) {
      items.push({
        id: `jr-${j.id}`,
        dateKey: toLocalKeyFromIso(j.entryDate),
        timestamp: j.entryDate,
        kind: 'journal',
        title: `Journal Reflection (${j.mood})`,
        detail: j.reflection,
        sublabel: j.quote ? `Inspired by ${j.quote.author}` : undefined,
      });
    }

    for (const m of Object.values(moodCalendarEntries)) {
      items.push({
        id: `mood-${m.dateKey}`,
        dateKey: m.dateKey,
        timestamp: m.updatedAt,
        kind: 'mood',
        title: `Mood Logged: ${m.mood}`,
        detail: m.note || 'Recorded on your Mood Calendar.',
        sublabel: m.dateKey,
      });
    }

    for (const [achId, iso] of Object.entries(achievementState.unlockedAtById)) {
      const def = ACHIEVEMENTS.find((a) => a.id === achId);
      if (!def) continue;
      items.push({
        id: `ach-${achId}`,
        dateKey: toLocalKeyFromIso(iso),
        timestamp: iso,
        kind: 'achievement',
        title: `Achievement Unlocked: ${def.title}`,
        detail: def.description,
        sublabel: def.category,
      });
    }

    for (const c of capsules) {
      items.push({
        id: `cap-${c.id}`,
        dateKey: toLocalKeyFromIso(c.createdAt),
        timestamp: c.createdAt,
        kind: 'capsule',
        title: `Future Me Capsule Sealed (Opens ${c.unlockDate})`,
        detail:
          c.isOpened || c.unlockDate <= getLocalDateKey()
            ? c.message
            : 'Locked until opening date arrives.',
        sublabel: c.quote ? `With quote by ${c.quote.author}` : undefined,
      });
    }

    for (const g of goals) {
      items.push({
        id: `goal-${g.id}`,
        dateKey: g.startDate,
        timestamp: g.createdAt,
        kind: 'goal',
        title: `Goal Started: ${g.title}`,
        detail: g.description || `${g.category} goal`,
        sublabel: g.isCompleted ? 'Completed' : 'In Progress',
      });
    }

    return items.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [
    historyEntries,
    customQuotes,
    journalEntries,
    moodCalendarEntries,
    achievementState.unlockedAtById,
    capsules,
    goals,
  ]);

  const distinctDates = useMemo(
    () => Array.from(new Set(moments.map((m) => m.dateKey))).sort().reverse(),
    [moments]
  );

  const todayKey = getLocalDateKey();
  const [selectedDate, setSelectedDate] = useState<string>('ALL');

  const filteredMoments = useMemo(() => {
    if (selectedDate === 'ALL') return moments;
    return moments.filter((m) => m.dateKey === selectedDate);
  }, [moments, selectedDate]);

  const earliestDate =
    distinctDates.length > 0 ? distinctDates[distinctDates.length - 1] : todayKey;

  const iconForKind = (kind: TimelineMoment['kind']) => {
    switch (kind) {
      case 'quote':
        return Eye;
      case 'journal':
        return BookOpen;
      case 'mood':
        return Smile;
      case 'achievement':
        return Award;
      case 'capsule':
        return Mail;
      case 'goal':
        return Target;
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Time Travel Quotes
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Step back through your real QuoteAura history—quotes viewed, journal
          entries, moods, achievements, goals, and time capsules organized by
          date.
        </p>
      </div>

      {/* Time Portal Controls */}
      <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedDate('ALL')}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
              selectedDate === 'ALL'
                ? 'bg-[#6d5bd0] text-white'
                : 'bg-[#f4eee5] text-[#4a4752] dark:bg-[#262430] dark:text-[#c7c3d1]'
            }`}
          >
            Your Journey So Far ({moments.length})
          </button>

          <button
            type="button"
            onClick={() => setSelectedDate(todayKey)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
              selectedDate === todayKey
                ? 'bg-[#6d5bd0] text-white'
                : 'bg-[#f4eee5] text-[#4a4752] dark:bg-[#262430] dark:text-[#c7c3d1]'
            }`}
          >
            Today ({todayKey})
          </button>

          {earliestDate !== todayKey && (
            <button
              type="button"
              onClick={() => setSelectedDate(earliestDate)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
                selectedDate === earliestDate
                  ? 'bg-[#6d5bd0] text-white'
                  : 'bg-[#f4eee5] text-[#4a4752] dark:bg-[#262430] dark:text-[#c7c3d1]'
              }`}
            >
              First Recorded Moment ({earliestDate})
            </button>
          )}
        </div>

        <label className="flex items-center gap-2 text-xs text-[#6c6876] dark:text-[#9c98a8]">
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>Jump to date:</span>
          <input
            type="date"
            value={selectedDate === 'ALL' ? '' : selectedDate}
            max={todayKey}
            onChange={(e) =>
              setSelectedDate(e.target.value ? e.target.value : 'ALL')
            }
            className="rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3 py-1.5 text-xs text-[#1f2024] dark:text-[#f6f4f0]"
          />
        </label>
      </div>

      {/* Recorded Date Chips */}
      {distinctDates.length > 0 && (
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7a7585] mr-1">
            Dates with records:
          </span>
          {distinctDates.slice(0, 12).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDate(d)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium tabular-nums cursor-pointer ${
                selectedDate === d
                  ? 'bg-[#efeafd] text-[#4e3db2] dark:bg-[#2a2444] dark:text-[#cfc5ff]'
                  : 'bg-[#fffdf9] dark:bg-[#1c1b23] border border-[#e5ddd2] dark:border-[#2d2b36] text-[#5a5861] dark:text-[#b5b2bf]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      )}

      {/* Timeline Feed */}
      {filteredMoments.length === 0 ? (
        <div className="rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-10 text-center space-y-3">
          <Clock
            className="mx-auto h-9 w-9 text-[#6d5bd0] dark:text-[#b9acff]"
            aria-hidden="true"
          />
          <h2 className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            No moments recorded for {selectedDate}
          </h2>
          <p className="text-xs text-[#5a5861] dark:text-[#b5b2bf]">
            Choose another recorded date above or view your entire QuoteAura
            timeline so far.
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setSelectedDate('ALL')}
              className="rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-4 py-2 text-xs font-medium text-white cursor-pointer"
            >
              Show Full Journey
            </button>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] px-4 py-2 text-xs font-medium text-[#4a4752] dark:text-[#c7c3d1] cursor-pointer"
            >
              Write Today’s Journal
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMoments.map((moment) => {
            const Icon = iconForKind(moment.kind);
            const matchingHistoryQuote =
              moment.kind === 'quote'
                ? getQuoteById(
                    moment.id.replace(/^hist-/, '').split('-20')[0],
                    customQuotes
                  )
                : undefined;

            return (
              <div
                key={moment.id}
                className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#efeafd] dark:bg-[#2a2444] text-[#5b49be] dark:text-[#b9acff]">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7a7585] dark:text-[#9c98a8]">
                      <span className="tabular-nums font-semibold">
                        {moment.dateKey}
                      </span>
                      {moment.sublabel && (
                        <>
                          <span>·</span>
                          <span>{moment.sublabel}</span>
                        </>
                      )}
                    </div>
                    <p className="font-serif text-base sm:text-lg font-medium text-[#1f2024] dark:text-[#f6f4f0]">
                      {moment.title}
                    </p>
                    <p className="text-xs leading-relaxed text-[#5a5861] dark:text-[#b5b2bf]">
                      {moment.detail}
                    </p>
                  </div>
                </div>

                {matchingHistoryQuote && (
                  <button
                    type="button"
                    onClick={() => onOpenQuoteInHome(matchingHistoryQuote)}
                    className="shrink-0 rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] px-3 py-1.5 text-xs font-medium text-[#5b49be] dark:text-[#b9acff] hover:bg-[#efeafd]/50 cursor-pointer"
                  >
                    Open
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
