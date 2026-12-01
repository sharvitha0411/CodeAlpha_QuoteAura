import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, History, Sparkles, Trash2 } from 'lucide-react';
import {
  JournalEntry,
  MoodType,
  ThenVsNowComparison,
  ViewMode,
} from '../types/quote';

const MOOD_OPTIONS: MoodType[] = [
  'Happy',
  'Peaceful',
  'Motivated',
  'Confident',
  'Confused',
  'Tired',
  'Stressed',
  'Sad',
];

const MOOD_VALENCE: Record<MoodType, number> = {
  Happy: 5,
  Peaceful: 5,
  Confident: 5,
  Motivated: 4,
  Confused: 2,
  Tired: 2,
  Stressed: 1,
  Sad: 1,
};

interface ThenVsNowViewProps {
  journalEntries: JournalEntry[];
  comparisons: ThenVsNowComparison[];
  onSaveComparison: (item: Omit<ThenVsNowComparison, 'id' | 'updatedAt'>) => void;
  onDeleteComparison: (id: string) => void;
  onNavigate: (view: ViewMode) => void;
}

export const ThenVsNowView: React.FC<ThenVsNowViewProps> = ({
  journalEntries,
  comparisons,
  onSaveComparison,
  onDeleteComparison,
  onNavigate,
}) => {
  const sortedEntries = useMemo(
    () =>
      [...journalEntries].sort(
        (a, b) =>
          new Date(a.entryDate).getTime() - new Date(b.entryDate).getTime()
      ),
    [journalEntries]
  );

  const [selectedEntryId, setSelectedEntryId] = useState<string>(
    () => sortedEntries[0]?.id ?? ''
  );
  const [newReflection, setNewReflection] = useState('');
  const [newMood, setNewMood] = useState<MoodType>('Peaceful');

  const selectedEntry = useMemo(
    () =>
      sortedEntries.find((e) => e.id === selectedEntryId) ??
      sortedEntries[0] ??
      null,
    [sortedEntries, selectedEntryId]
  );

  const formatDate = (iso: string) => {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return iso;
    return parsed.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getShiftLabel = (oldMood: MoodType, currentMood: MoodType) => {
    if (oldMood === currentMood) {
      return `Steady in ${currentMood}`;
    }
    const diff = MOOD_VALENCE[currentMood] - MOOD_VALENCE[oldMood];
    if (diff > 0) {
      return `Brightened from ${oldMood} to ${currentMood}`;
    }
    if (diff < 0) {
      return `Shifted from ${oldMood} to ${currentMood}`;
    }
    return `Evolved from ${oldMood} to ${currentMood}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntry || !newReflection.trim()) return;
    onSaveComparison({
      sourceEntryId: selectedEntry.id,
      quoteText: selectedEntry.quote?.text ?? '',
      quoteAuthor: selectedEntry.quote?.author ?? '',
      oldReflection: selectedEntry.reflection,
      oldDate: selectedEntry.entryDate,
      oldMood: selectedEntry.mood,
      newReflection: newReflection.trim(),
      newMood,
    });
    setNewReflection('');
  };

  if (sortedEntries.length === 0) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            Then vs. Now Reflection
          </h1>
          <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
            Compare how an inspiring quote spoke to you in the past versus what it
            means to you today.
          </p>
        </div>

        <div className="rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-8 sm:p-12 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#efeafd] dark:bg-[#2a2444] text-[#5b49be] dark:text-[#b9acff]">
            <BookOpen className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            Start with your first journal entry
          </h2>
          <p className="mx-auto max-w-md text-sm text-[#5a5861] dark:text-[#b5b2bf]">
            Then vs. Now pulls directly from your real Quote Journal entries so you
            never compare against invented history. Save a reflection in your
            journal to revisit it here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('journal')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-5 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
          >
            <span>Open Quote Journal</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
          Then vs. Now Reflection
        </h1>
        <p className="text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
          Revisit a past journal reflection and capture how your outlook has grown
          since then.
        </p>
      </div>

      {/* Past Entry Picker */}
      <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-4 space-y-2">
        <label
          htmlFor="past-entry-select"
          className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]"
        >
          Choose a past reflection to revisit
        </label>
        <select
          id="past-entry-select"
          value={selectedEntry?.id ?? ''}
          onChange={(e) => setSelectedEntryId(e.target.value)}
          className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3.5 py-2.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
        >
          {sortedEntries.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {formatDate(entry.entryDate)} · {entry.mood} — “
              {entry.reflection.slice(0, 65)}
              {entry.reflection.length > 65 ? '...' : ''}”
            </option>
          ))}
        </select>
      </div>

      {/* Side-by-Side Comparison Workspace */}
      {selectedEntry && (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-2 gap-5"
        >
          {/* THEN Card */}
          <div className="rounded-3xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#faf6f0]/90 dark:bg-[#191821]/95 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#efe9df] dark:bg-[#282534] px-2.5 py-1 text-xs font-semibold text-[#5a5861] dark:text-[#c7c3d1]">
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Then · {formatDate(selectedEntry.entryDate)}</span>
              </span>
              <span className="rounded-lg bg-[#efeafd] dark:bg-[#2a2444] px-2.5 py-1 text-xs font-medium text-[#5b49be] dark:text-[#b9acff]">
                Mood: {selectedEntry.mood}
              </span>
            </div>

            {selectedEntry.quote && (
              <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2c2a36] bg-[#fffdf9] dark:bg-[#211f2b] p-4 space-y-1.5">
                <p className="font-serif text-base italic text-[#1f2024] dark:text-[#f6f4f0]">
                  “{selectedEntry.quote.text}”
                </p>
                <p className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
                  — {selectedEntry.quote.author}
                </p>
              </div>
            )}

            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]">
                Your Reflection Back Then
              </p>
              <p className="text-sm leading-relaxed text-[#2c2b30] dark:text-[#e6e3ec] whitespace-pre-wrap">
                {selectedEntry.reflection}
              </p>
            </div>
          </div>

          {/* NOW Card */}
          <div className="rounded-3xl border border-[#d9ccf4] dark:border-[#3d3461] bg-[#fffdf9] dark:bg-[#1c1b25] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#efeafd] dark:bg-[#2a2444] px-2.5 py-1 text-xs font-semibold text-[#5b49be] dark:text-[#b9acff]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Now · Today</span>
              </span>

              <span className="text-xs font-medium text-[#2b7a52] dark:text-[#7ad1a3]">
                {getShiftLabel(selectedEntry.mood, newMood)}
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]">
                How do you feel about this today?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {MOOD_OPTIONS.map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setNewMood(mood)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      newMood === mood
                        ? 'bg-[#6d5bd0] text-white'
                        : 'bg-[#f4eee5] text-[#4a4752] hover:bg-[#eae1d3] dark:bg-[#262430] dark:text-[#c7c3d1]'
                    }`}
                  >
                    {mood}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="now-reflection-input"
                className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6c6876] dark:text-[#9c98a8]"
              >
                Your Reflection Today
              </label>
              <textarea
                id="now-reflection-input"
                rows={4}
                value={newReflection}
                onChange={(e) => setNewReflection(e.target.value)}
                placeholder="Write what changed, what you learned since then, or what still holds true..."
                className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#faf6f0] dark:bg-[#22202b] px-3.5 py-2.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
              />
            </div>

            <button
              type="submit"
              disabled={!newReflection.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5b49be] px-4 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Save Then vs. Now Comparison</span>
            </button>
          </div>
        </form>
      )}

      {/* Saved Comparisons */}
      {comparisons.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            Saved Growth Comparisons ({comparisons.length})
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {comparisons.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#e8f5ee] dark:bg-[#1e3328] px-2.5 py-1 text-xs font-medium text-[#2b7a52] dark:text-[#7ad1a3]">
                    {getShiftLabel(item.oldMood, item.newMood)}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
                      Updated {formatDate(item.updatedAt)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteComparison(item.id)}
                      aria-label="Delete comparison"
                      className="rounded-lg p-1.5 text-[#8a8691] hover:bg-[#f4eee5] hover:text-[#c94a4a] dark:hover:bg-[#282633] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {item.quoteText && (
                  <p className="font-serif text-base italic text-[#484650] dark:text-[#c7c3d1]">
                    “{item.quoteText}”{' '}
                    <span className="not-italic text-xs">
                      — {item.quoteAuthor}
                    </span>
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#faf6f0] dark:bg-[#22202b] p-3.5 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7a7585]">
                      Then ({formatDate(item.oldDate)} · {item.oldMood})
                    </p>
                    <p className="text-xs leading-relaxed text-[#2c2b30] dark:text-[#e6e3ec]">
                      {item.oldReflection}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#efeafd]/55 dark:bg-[#2a2444]/60 p-3.5 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5b49be] dark:text-[#b9acff]">
                      Now ({formatDate(item.updatedAt)} · {item.newMood})
                    </p>
                    <p className="text-xs leading-relaxed text-[#2c2b30] dark:text-[#e6e3ec]">
                      {item.newReflection}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
