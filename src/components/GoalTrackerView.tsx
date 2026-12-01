import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Award,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Edit3,
  Flag,
  Minus,
  Plus,
  Quote as QuoteIcon,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import {
  CategoryFilter,
  GoalCategory,
  GoalMilestone,
  JournalQuoteSnapshot,
  PersonalGoal,
  Quote,
} from '../types/quote';
import { CATEGORY_FILTERS } from '../data/quotes';
import {
  GOAL_CATEGORIES,
  computeGoalDashboardStats,
  computeGoalProgress,
  formatDueStatus,
  formatGoalDate,
} from '../utils/goals';
import { getLocalDateKey } from '../utils/storage';

interface GoalTrackerViewProps {
  goals: PersonalGoal[];
  allQuotes: Quote[];
  favoriteQuotes: Quote[];
  currentHomeQuote: Quote;
  dailyQuote: Quote;
  onCreateGoal: (
    goalData: Omit<
      PersonalGoal,
      'id' | 'createdAt' | 'updatedAt' | 'isCompleted' | 'completedAt'
    >
  ) => void;
  onUpdateGoal: (goal: PersonalGoal, toastMessage?: string) => void;
  onCompleteGoal: (goalId: string) => PersonalGoal | null;
  onReopenGoal: (goalId: string) => void;
  onDeleteGoal: (goalId: string) => void;
}

type StatusFilter = 'all' | 'active' | 'completed';

interface GoalDraftState {
  id?: string;
  title: string;
  description: string;
  category: GoalCategory;
  startDate: string;
  targetDate: string;
  quote: JournalQuoteSnapshot | null;
  milestones: GoalMilestone[];
  manualProgress: number;
}

function toSnapshot(q: Quote): JournalQuoteSnapshot {
  return {
    id: q.id,
    text: q.text,
    author: q.author,
    category: q.category,
  };
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const GoalCelebrationModal: React.FC<{
  goal: PersonalGoal | null;
  onClose: () => void;
}> = ({ goal, onClose }) => {
  const prefersReducedMotion = useReducedMotion();

  const particlePositions = [
    { x: -78, y: -56, color: '#6d5bd0', delay: 0.04 },
    { x: 82, y: -52, color: '#e4a68e', delay: 0.08 },
    { x: -96, y: 12, color: '#62b38c', delay: 0.1 },
    { x: 96, y: 18, color: '#6d5bd0', delay: 0.06 },
    { x: -58, y: 68, color: '#e4a68e', delay: 0.12 },
    { x: 64, y: 64, color: '#62b38c', delay: 0.09 },
    { x: 0, y: -84, color: '#eab308', delay: 0.05 },
  ];

  return (
    <AnimatePresence>
      {goal && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="goal-celebration-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.9, y: 16 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 10 }
            }
            transition={{
              type: 'spring',
              stiffness: 340,
              damping: 26,
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#dfd4f6] dark:border-[#493e78] bg-[#fffdf9] dark:bg-[#1d1c26] p-7 text-center shadow-2xl"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#6d5bd0] via-[#e4a68e] to-[#4fa87e]"
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close celebration"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#75717e] hover:bg-[#f4eee5] hover:text-[#1f2024] dark:text-[#a6a3b0] dark:hover:bg-[#2a2736] dark:hover:text-[#f6f4f0] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative mx-auto mb-4 flex h-20 w-20 items-center justify-center">
              {!prefersReducedMotion &&
                particlePositions.map((p, idx) => (
                  <motion.span
                    key={idx}
                    aria-hidden="true"
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                    animate={{
                      opacity: [0, 1, 0],
                      x: p.x,
                      y: p.y,
                      scale: [0.4, 1.2, 0.7],
                    }}
                    transition={{
                      duration: 1.1,
                      delay: p.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{ backgroundColor: p.color }}
                    className="pointer-events-none absolute h-2.5 w-2.5 rounded-full"
                  />
                ))}

              <motion.div
                initial={
                  prefersReducedMotion ? undefined : { scale: 0.6, rotate: -12 }
                }
                animate={
                  prefersReducedMotion ? undefined : { scale: 1, rotate: 0 }
                }
                transition={{
                  type: 'spring',
                  stiffness: 380,
                  damping: 18,
                }}
                className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#efeafd] text-[#5b49be] dark:bg-[#2d264a] dark:text-[#c4b8ff]"
              >
                <Award className="h-8 w-8" aria-hidden="true" />
              </motion.div>
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5b49be] dark:text-[#b9acff]">
              Goal Completed
            </p>
            <h2
              id="goal-celebration-title"
              className="mt-1.5 font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0] text-balance"
            >
              {goal.title}
            </h2>
            <p className="mt-1 text-xs text-[#6e6a77] dark:text-[#a6a3b0]">
              {goal.category} · 100% achieved
            </p>

            {goal.quote && (
              <div className="mt-5 rounded-xl bg-[#f7f2ea] dark:bg-[#252330] p-4 text-left">
                <p className="font-serif text-sm italic leading-relaxed text-[#2b2931] dark:text-[#ece8e1]">
                  “{goal.quote.text}”
                </p>
                <p className="mt-1.5 text-xs font-medium text-[#6c6876] dark:text-[#9f9bae]">
                  — {goal.quote.author}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="mt-6 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5c4ac0] dark:bg-[#7c6be6] dark:hover:bg-[#6e5cd8] px-5 py-2.5 text-sm font-medium text-white shadow-xs active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Keep Moving Forward</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const QuotePickerModal: React.FC<{
  open: boolean;
  allQuotes: Quote[];
  favoriteQuotes: Quote[];
  currentHomeQuote: Quote;
  dailyQuote: Quote;
  selectedQuote: JournalQuoteSnapshot | null;
  onSelect: (quote: Quote) => void;
  onClose: () => void;
}> = ({
  open,
  allQuotes,
  favoriteQuotes,
  currentHomeQuote,
  dailyQuote,
  selectedQuote,
  onSelect,
  onClose,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [tab, setTab] = useState<'all' | 'favorites'>('all');

  const filteredQuotes = useMemo(() => {
    const base = tab === 'favorites' ? favoriteQuotes : allQuotes;
    const qLower = search.trim().toLowerCase();
    return base.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!qLower) return true;
      return (
        item.text.toLowerCase().includes(qLower) ||
        item.author.toLowerCase().includes(qLower)
      );
    });
  }, [tab, favoriteQuotes, allQuotes, category, search]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-picker-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.1 : 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.98 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.98 }
            }
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#e7dfd3] dark:border-[#2d2b38] bg-[#fffdf9] dark:bg-[#1c1b23] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#ece5da] dark:border-[#2c2936] px-6 py-4">
              <div>
                <h2
                  id="quote-picker-title"
                  className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]"
                >
                  Choose a Motivational Quote
                </h2>
                <p className="text-xs text-[#6c6876] dark:text-[#9c98a8]">
                  Attach an anchor quote to keep this goal grounded
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quote selector"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#6c6876] hover:bg-[#f4eee5] hover:text-[#1f2024] dark:text-[#a6a3b0] dark:hover:bg-[#282633] dark:hover:text-[#f6f4f0] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 border-b border-[#ece5da] dark:border-[#2c2936] px-6 py-4">
              {/* Quick shortcuts */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelect(dailyQuote)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5ddd2] dark:border-[#2f2d3a] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-1.5 text-xs font-medium text-[#3b3942] dark:text-[#dcd8e4] hover:bg-[#f2ebe0] dark:hover:bg-[#2c2938] cursor-pointer"
                >
                  <Sparkles className="h-3 w-3 text-[#6d5bd0] dark:text-[#b9acff]" aria-hidden="true" />
                  <span>Use Today’s Daily Quote</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelect(currentHomeQuote)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5ddd2] dark:border-[#2f2d3a] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-1.5 text-xs font-medium text-[#3b3942] dark:text-[#dcd8e4] hover:bg-[#f2ebe0] dark:hover:bg-[#2c2938] cursor-pointer"
                >
                  <QuoteIcon className="h-3 w-3 text-[#6d5bd0] dark:text-[#b9acff]" aria-hidden="true" />
                  <span>Use Current Home Quote</span>
                </button>
              </div>

              {/* Search & tabs */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8691]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search quotes or authors..."
                    aria-label="Search quotes or authors"
                    className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2f2d3a] bg-[#faf6f0] dark:bg-[#24222d] py-2 pl-9 pr-3 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
                  />
                </div>

                <div className="flex items-center rounded-xl border border-[#e5ddd2] dark:border-[#2f2d3a] bg-[#faf6f0] dark:bg-[#24222d] p-1">
                  <button
                    type="button"
                    onClick={() => setTab('all')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      tab === 'all'
                        ? 'bg-[#6d5bd0] text-white dark:bg-[#7c6be6]'
                        : 'text-[#5a5861] dark:text-[#a6a3b0]'
                    }`}
                  >
                    All ({allQuotes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('favorites')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      tab === 'favorites'
                        ? 'bg-[#6d5bd0] text-white dark:bg-[#7c6be6]'
                        : 'text-[#5a5861] dark:text-[#a6a3b0]'
                    }`}
                  >
                    Favorites ({favoriteQuotes.length})
                  </button>
                </div>
              </div>

              {/* Category filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {CATEGORY_FILTERS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      category === cat
                        ? 'bg-[#efeafd] text-[#5b49be] dark:bg-[#2e274b] dark:text-[#c7bcff]'
                        : 'text-[#6c6876] hover:bg-[#f4eee5] dark:text-[#9c98a8] dark:hover:bg-[#282633]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-2.5">
              {filteredQuotes.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#6c6876] dark:text-[#9c98a8]">
                  No quotes match your current filter.
                </p>
              ) : (
                filteredQuotes.slice(0, 80).map((quote) => {
                  const isCurrent =
                    selectedQuote?.text === quote.text &&
                    selectedQuote?.author === quote.author;
                  return (
                    <button
                      key={quote.id}
                      type="button"
                      onClick={() => onSelect(quote)}
                      className={`w-full rounded-xl border p-4 text-left transition-all cursor-pointer ${
                        isCurrent
                          ? 'border-[#6d5bd0] bg-[#f5f1fe] dark:border-[#8f7ef0] dark:bg-[#2a2442]'
                          : 'border-[#ece5da] dark:border-[#2c2936] bg-[#faf6f0]/70 dark:bg-[#22202b] hover:border-[#cfc6de] dark:hover:border-[#403b54]'
                      }`}
                    >
                      <p className="font-serif text-sm sm:text-base text-[#1f2024] dark:text-[#f6f4f0] leading-relaxed">
                        “{quote.text}”
                      </p>
                      <div className="mt-2 flex items-center justify-between text-xs text-[#6c6876] dark:text-[#9c98a8]">
                        <span>— {quote.author}</span>
                        <span>{quote.category}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const GoalTrackerView: React.FC<GoalTrackerViewProps> = ({
  goals,
  allQuotes,
  favoriteQuotes,
  currentHomeQuote,
  dailyQuote,
  onCreateGoal,
  onUpdateGoal,
  onCompleteGoal,
  onReopenGoal,
  onDeleteGoal,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const todayKey = useMemo(() => getLocalDateKey(), []);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | GoalCategory>(
    'All'
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state for creating / editing a goal
  const [draftModal, setDraftModal] = useState<GoalDraftState | null>(null);
  const [draftMilestoneText, setDraftMilestoneText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Quote picker modal target: either 'draft' or a specific goalId
  const [quotePickerTarget, setQuotePickerTarget] = useState<
    null | { mode: 'draft' } | { mode: 'goal'; goalId: string }
  >(null);

  // Per-card inline interactive states
  const [newMilestoneInputByGoal, setNewMilestoneInputByGoal] = useState<
    Record<string, string>
  >({});
  const [editingMilestone, setEditingMilestone] = useState<{
    goalId: string;
    milestoneId: string;
    text: string;
  } | null>(null);
  const [confirmDeleteGoalId, setConfirmDeleteGoalId] = useState<string | null>(
    null
  );

  // Celebration state when marking a goal complete
  const [celebratingGoal, setCelebratingGoal] = useState<PersonalGoal | null>(
    null
  );

  const dashboard = useMemo(
    () => computeGoalDashboardStats(goals, todayKey),
    [goals, todayKey]
  );

  const filteredGoals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return goals.filter((goal) => {
      if (statusFilter === 'active' && goal.isCompleted) return false;
      if (statusFilter === 'completed' && !goal.isCompleted) return false;
      if (categoryFilter !== 'All' && goal.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        goal.title.toLowerCase().includes(q) ||
        goal.description.toLowerCase().includes(q) ||
        (goal.quote?.text.toLowerCase().includes(q) ?? false) ||
        (goal.quote?.author.toLowerCase().includes(q) ?? false)
      );
    });
  }, [goals, statusFilter, categoryFilter, searchQuery]);

  const activeList = useMemo(
    () => filteredGoals.filter((g) => !g.isCompleted),
    [filteredGoals]
  );
  const completedList = useMemo(
    () => filteredGoals.filter((g) => g.isCompleted),
    [filteredGoals]
  );

  const openCreateModal = () => {
    setFormError(null);
    setDraftMilestoneText('');
    setDraftModal({
      title: '',
      description: '',
      category: 'Personal Growth',
      startDate: todayKey,
      targetDate: '',
      quote: toSnapshot(currentHomeQuote),
      milestones: [],
      manualProgress: 0,
    });
  };

  const openEditModal = (goal: PersonalGoal) => {
    setFormError(null);
    setDraftMilestoneText('');
    setDraftModal({
      id: goal.id,
      title: goal.title,
      description: goal.description,
      category: goal.category,
      startDate: goal.startDate,
      targetDate: goal.targetDate,
      quote: goal.quote,
      milestones: goal.milestones.map((m) => ({ ...m })),
      manualProgress: goal.manualProgress,
    });
  };

  const handleAddDraftMilestone = () => {
    const trimmed = draftMilestoneText.trim();
    if (!trimmed || !draftModal) return;
    setDraftModal({
      ...draftModal,
      milestones: [
        ...draftModal.milestones,
        {
          id: createId('ms'),
          title: trimmed,
          completed: false,
          createdAt: new Date().toISOString(),
        },
      ],
    });
    setDraftMilestoneText('');
  };

  const handleRemoveDraftMilestone = (msId: string) => {
    if (!draftModal) return;
    setDraftModal({
      ...draftModal,
      milestones: draftModal.milestones.filter((m) => m.id !== msId),
    });
  };

  const handleSubmitDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftModal) return;
    const title = draftModal.title.trim();
    if (!title) {
      setFormError('Please enter a goal title.');
      return;
    }
    if (
      draftModal.startDate &&
      draftModal.targetDate &&
      draftModal.targetDate < draftModal.startDate
    ) {
      setFormError('Target date cannot be earlier than the start date.');
      return;
    }

    if (draftModal.id) {
      const existing = goals.find((g) => g.id === draftModal.id);
      if (existing) {
        onUpdateGoal(
          {
            ...existing,
            title,
            description: draftModal.description.trim(),
            category: draftModal.category,
            startDate: draftModal.startDate || todayKey,
            targetDate: draftModal.targetDate,
            quote: draftModal.quote,
            milestones: draftModal.milestones,
            manualProgress: draftModal.manualProgress,
            updatedAt: new Date().toISOString(),
          },
          'Goal updated.'
        );
      }
    } else {
      onCreateGoal({
        title,
        description: draftModal.description.trim(),
        category: draftModal.category,
        startDate: draftModal.startDate || todayKey,
        targetDate: draftModal.targetDate,
        quote: draftModal.quote,
        milestones: draftModal.milestones,
        manualProgress: draftModal.manualProgress,
      });
    }

    setDraftModal(null);
    setFormError(null);
  };

  const handleQuoteSelected = (quote: Quote) => {
    const snap = toSnapshot(quote);
    if (quotePickerTarget?.mode === 'draft' && draftModal) {
      setDraftModal({ ...draftModal, quote: snap });
    } else if (quotePickerTarget?.mode === 'goal') {
      const targetGoal = goals.find((g) => g.id === quotePickerTarget.goalId);
      if (targetGoal) {
        onUpdateGoal(
          {
            ...targetGoal,
            quote: snap,
            updatedAt: new Date().toISOString(),
          },
          'Motivational quote updated.'
        );
      }
    }
    setQuotePickerTarget(null);
  };

  const handleToggleMilestone = (goal: PersonalGoal, milestoneId: string) => {
    const updatedMilestones = goal.milestones.map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    const toggledTarget = updatedMilestones.find((m) => m.id === milestoneId);
    const shouldReopen = Boolean(
      goal.isCompleted && toggledTarget && !toggledTarget.completed
    );

    onUpdateGoal({
      ...goal,
      milestones: updatedMilestones,
      isCompleted: shouldReopen ? false : goal.isCompleted,
      completedAt: shouldReopen ? undefined : goal.completedAt,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddInlineMilestone = (e: React.FormEvent, goal: PersonalGoal) => {
    e.preventDefault();
    const text = (newMilestoneInputByGoal[goal.id] ?? '').trim();
    if (!text) return;
    const newMs: GoalMilestone = {
      id: createId('ms'),
      title: text,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    onUpdateGoal(
      {
        ...goal,
        milestones: [...goal.milestones, newMs],
        updatedAt: new Date().toISOString(),
      },
      'Milestone added.'
    );
    setNewMilestoneInputByGoal((prev) => ({ ...prev, [goal.id]: '' }));
  };

  const handleSaveMilestoneEdit = (goal: PersonalGoal) => {
    if (!editingMilestone || editingMilestone.goalId !== goal.id) return;
    const trimmed = editingMilestone.text.trim();
    if (!trimmed) return;
    onUpdateGoal(
      {
        ...goal,
        milestones: goal.milestones.map((m) =>
          m.id === editingMilestone.milestoneId ? { ...m, title: trimmed } : m
        ),
        updatedAt: new Date().toISOString(),
      },
      'Milestone updated.'
    );
    setEditingMilestone(null);
  };

  const handleDeleteMilestone = (goal: PersonalGoal, milestoneId: string) => {
    onUpdateGoal(
      {
        ...goal,
        milestones: goal.milestones.filter((m) => m.id !== milestoneId),
        updatedAt: new Date().toISOString(),
      },
      'Milestone removed.'
    );
  };

  const handleUpdateManualProgress = (goal: PersonalGoal, value: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    onUpdateGoal({
      ...goal,
      manualProgress: clamped,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleTriggerCompleteGoal = (goalId: string) => {
    const completed = onCompleteGoal(goalId);
    if (completed) {
      setCelebratingGoal(completed);
    }
  };

  const renderGoalCard = (goal: PersonalGoal) => {
    const progress = computeGoalProgress(goal);
    const completedMilestones = goal.milestones.filter((m) => m.completed).length;
    const due = formatDueStatus(goal.targetDate, goal.isCompleted, todayKey);
    const allMilestonesDone =
      !goal.isCompleted &&
      goal.milestones.length > 0 &&
      completedMilestones === goal.milestones.length;
    const isConfirmingDelete = confirmDeleteGoalId === goal.id;

    return (
      <motion.article
        key={goal.id}
        layout={!prefersReducedMotion}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.12 : 0.22 }}
        className={`flex flex-col justify-between rounded-2xl border p-6 transition-all duration-200 ${
          goal.isCompleted
            ? 'border-[#d7e8dc] bg-[#fafcf9]/95 dark:border-[#2a3b32] dark:bg-[#19201d]/90'
            : 'border-[#e7dfd3] bg-[#fffdf9]/95 shadow-xs hover:shadow-md dark:border-[#2a2834] dark:bg-[#1c1b23]/95'
        }`}
      >
        <div className="space-y-5">
          {/* Unboxed Metadata + Actions Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6a6674] dark:text-[#a29eae]">
                <span className="font-semibold text-[#5b49be] dark:text-[#b9acff]">
                  {goal.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Started {formatGoalDate(goal.startDate)}
                </span>
                {goal.targetDate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`tabular-nums font-medium ${
                        due.tone === 'overdue'
                          ? 'text-[#c2413b] dark:text-[#f28b86]'
                          : due.tone === 'soon'
                            ? 'text-[#b45309] dark:text-[#f5b96b]'
                            : due.tone === 'done'
                              ? 'text-[#257a50] dark:text-[#74cfa0]'
                              : ''
                      }`}
                    >
                      Target {formatGoalDate(goal.targetDate)} ({due.label})
                    </span>
                  </>
                )}
              </div>

              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0] text-balance">
                {goal.title}
              </h3>

              {goal.description && (
                <p className="text-sm text-[#56535e] dark:text-[#b5b2bf] leading-relaxed">
                  {goal.description}
                </p>
              )}
            </div>

            {/* Edit / Delete controls */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => openEditModal(goal)}
                aria-label={`Edit goal ${goal.title}`}
                title="Edit Goal"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#6c6876] hover:bg-[#f4eee5] hover:text-[#1f2024] dark:text-[#9c98a8] dark:hover:bg-[#262430] dark:hover:text-[#f6f4f0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
              </button>

              {isConfirmingDelete ? (
                <div className="flex items-center gap-1 rounded-xl border border-[#f2c8c5] bg-[#fdf2f1] px-2 py-1 dark:border-[#5b2a2d] dark:bg-[#321d20]">
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteGoal(goal.id);
                      setConfirmDeleteGoalId(null);
                    }}
                    className="text-xs font-semibold text-[#b93832] dark:text-[#f48f8b] px-1.5 py-0.5 cursor-pointer"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteGoalId(null)}
                    className="text-xs text-[#6c6876] dark:text-[#a6a3b0] px-1 py-0.5 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteGoalId(goal.id)}
                  aria-label={`Delete goal ${goal.title}`}
                  title="Delete Goal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#6c6876] hover:bg-[#fdeceb] hover:text-[#c2413b] dark:text-[#9c98a8] dark:hover:bg-[#362024] dark:hover:text-[#f48b91] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Attached Motivational Quote */}
          <div className="rounded-xl bg-[#f7f2ea] dark:bg-[#24222d] px-4 py-3.5">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#6d5bd0] dark:text-[#b9acff]">
                <QuoteIcon className="h-3 w-3" aria-hidden="true" />
                <span>Guiding Quote</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuotePickerTarget({ mode: 'goal', goalId: goal.id })
                }
                className="text-xs font-medium text-[#5b49be] hover:text-[#4433a3] dark:text-[#b9acff] dark:hover:text-[#dcd4ff] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] rounded"
              >
                {goal.quote ? 'Change Quote' : 'Attach Quote'}
              </button>
            </div>
            {goal.quote ? (
              <div>
                <p className="font-serif text-sm sm:text-base italic text-[#25232b] dark:text-[#f0ece4] leading-relaxed">
                  “{goal.quote.text}”
                </p>
                <p className="mt-1 text-xs text-[#6a6674] dark:text-[#a29eae]">
                  — {goal.quote.author}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#726e7a] dark:text-[#9c98a8]">
                No motivational quote attached yet.
              </p>
            )}
          </div>

          {/* Progress Bar & Direct Progress Control */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[#4e4b56] dark:text-[#c7c3d1]">
                {goal.milestones.length > 0
                  ? `${completedMilestones} of ${goal.milestones.length} milestones completed`
                  : 'Goal progress'}
              </span>
              <span className="font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
                {progress}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progress for ${goal.title}`}
              className="h-2.5 w-full overflow-hidden rounded-full bg-[#ece5da] dark:bg-[#2b2936]"
            >
              <motion.div
                initial={false}
                animate={{ width: `${progress}%` }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.35,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`h-full rounded-full ${
                  goal.isCompleted || progress === 100
                    ? 'bg-[#3b9b6d] dark:bg-[#5ec290]'
                    : 'bg-[#6d5bd0] dark:bg-[#8c7bf2]'
                }`}
              />
            </div>

            {/* Direct progress update when no milestones exist */}
            {!goal.isCompleted && goal.milestones.length === 0 && (
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateManualProgress(goal, goal.manualProgress - 10)
                  }
                  aria-label="Decrease progress by 10%"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#e5ddd2] dark:border-[#312f3d] text-[#4e4b56] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#292735] cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={goal.manualProgress}
                  onChange={(e) =>
                    handleUpdateManualProgress(goal, Number(e.target.value))
                  }
                  aria-label={`Update progress percentage for ${goal.title}`}
                  className="flex-1 accent-[#6d5bd0] cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateManualProgress(goal, goal.manualProgress + 10)
                  }
                  aria-label="Increase progress by 10%"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#e5ddd2] dark:border-[#312f3d] text-[#4e4b56] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#292735] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Milestones List */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#6a6674] dark:text-[#a29eae]">
                Milestones ({goal.milestones.length})
              </h4>
            </div>

            {goal.milestones.length > 0 && (
              <ul className="space-y-1.5">
                {goal.milestones.map((ms) => {
                  const isEditingThis =
                    editingMilestone?.goalId === goal.id &&
                    editingMilestone?.milestoneId === ms.id;

                  return (
                    <li
                      key={ms.id}
                      className="group/ms flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-[#f7f2ea]/80 dark:hover:bg-[#252330]/80 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleMilestone(goal, ms.id)}
                        aria-label={
                          ms.completed
                            ? `Mark "${ms.title}" incomplete`
                            : `Complete "${ms.title}"`
                        }
                        className="shrink-0 text-[#6d5bd0] dark:text-[#a798f5] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] rounded-full"
                      >
                        {ms.completed ? (
                          <CheckCircle2
                            className="h-4.5 w-4.5 text-[#3b9b6d] dark:text-[#5ec290]"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="h-4.5 w-4.5 text-[#9a95a6] dark:text-[#6f6b7d]"
                            aria-hidden="true"
                          />
                        )}
                      </button>

                      {isEditingThis ? (
                        <div className="flex flex-1 items-center gap-1.5">
                          <input
                            type="text"
                            value={editingMilestone.text}
                            onChange={(e) =>
                              setEditingMilestone({
                                ...editingMilestone,
                                text: e.target.value,
                              })
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleSaveMilestoneEdit(goal);
                              } else if (e.key === 'Escape') {
                                setEditingMilestone(null);
                              }
                            }}
                            aria-label="Edit milestone title"
                            autoFocus
                            className="flex-1 rounded-lg border border-[#cfc6de] dark:border-[#423d57] bg-[#fffdf9] dark:bg-[#1a1922] px-2.5 py-1 text-sm text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveMilestoneEdit(goal)}
                            aria-label="Save milestone edit"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#6d5bd0] text-white cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMilestone(null)}
                            aria-label="Cancel milestone edit"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#6c6876] hover:bg-[#ece5da] dark:hover:bg-[#2f2d3a] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span
                            className={`flex-1 text-sm ${
                              ms.completed
                                ? 'line-through text-[#8c8896] dark:text-[#757183]'
                                : 'text-[#292730] dark:text-[#ece9e2]'
                            }`}
                          >
                            {ms.title}
                          </span>
                          <div className="flex items-center gap-0.5 opacity-80 sm:opacity-0 sm:group-hover/ms:opacity-100 focus-within:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingMilestone({
                                  goalId: goal.id,
                                  milestoneId: ms.id,
                                  text: ms.title,
                                })
                              }
                              aria-label={`Edit milestone ${ms.title}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#75717e] hover:bg-[#ece5da] hover:text-[#1f2024] dark:text-[#9c98a8] dark:hover:bg-[#2e2c3a] dark:hover:text-[#f6f4f0] cursor-pointer"
                            >
                              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteMilestone(goal, ms.id)
                              }
                              aria-label={`Delete milestone ${ms.title}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#75717e] hover:bg-[#fdeceb] hover:text-[#c2413b] dark:text-[#9c98a8] dark:hover:bg-[#362024] dark:hover:text-[#f48b91] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Add milestone inline */}
            {!goal.isCompleted && (
              <form
                onSubmit={(e) => handleAddInlineMilestone(e, goal)}
                className="flex items-center gap-2 pt-1"
              >
                <input
                  type="text"
                  value={newMilestoneInputByGoal[goal.id] ?? ''}
                  onChange={(e) =>
                    setNewMilestoneInputByGoal((prev) => ({
                      ...prev,
                      [goal.id]: e.target.value,
                    }))
                  }
                  placeholder="Add a milestone or step..."
                  aria-label={`Add milestone for ${goal.title}`}
                  className="flex-1 rounded-xl border border-[#e5ddd2] dark:border-[#2f2d3a] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-1.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
                />
                <button
                  type="submit"
                  disabled={!(newMilestoneInputByGoal[goal.id] ?? '').trim()}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[#e0d7ca] dark:border-[#343140] bg-[#fffdf9] dark:bg-[#252330] px-3 py-1.5 text-xs font-medium text-[#3b3942] dark:text-[#e6e2ee] hover:bg-[#f4eee5] dark:hover:bg-[#2e2c3a] disabled:opacity-45 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Completion Action */}
        <div className="mt-6 pt-4 border-t border-[#efe8dc] dark:border-[#282633] flex flex-wrap items-center justify-between gap-3">
          {goal.isCompleted ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#257a50] dark:text-[#74cfa0]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  Completed{' '}
                  {goal.completedAt
                    ? new Date(goal.completedAt).toLocaleDateString()
                    : ''}
                </span>
              </span>
              <button
                type="button"
                onClick={() => onReopenGoal(goal.id)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#e5ddd2] dark:border-[#302e3c] px-3.5 py-1.5 text-xs font-medium text-[#4e4b56] dark:text-[#c7c3d1] hover:bg-[#f4eee5] dark:hover:bg-[#282633] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reopen Goal</span>
              </button>
            </>
          ) : (
            <>
              <span className="text-xs text-[#6e6a77] dark:text-[#9c98a8]">
                {allMilestonesDone
                  ? 'All milestones complete — ready to celebrate!'
                  : 'Keep building momentum step by step'}
              </span>
              <button
                type="button"
                onClick={() => handleTriggerCompleteGoal(goal.id)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-medium transition-all active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0] ${
                  allMilestonesDone || progress === 100
                    ? 'bg-[#2f8f61] text-white hover:bg-[#267a51] dark:bg-[#3da372] dark:hover:bg-[#338e62] shadow-xs'
                    : 'border border-[#d8cfe8] bg-[#f4effd] text-[#4e3db2] hover:bg-[#eae2fb] dark:border-[#3e3663] dark:bg-[#27223e] dark:text-[#c6baff] dark:hover:bg-[#312b4d]'
                }`}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark Completed</span>
              </button>
            </>
          )}
        </div>
      </motion.article>
    );
  };

  return (
    <section className="mx-auto max-w-6xl space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#6d5bd0] dark:text-[#b9acff]">
            <Target className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quote-to-Goal Tracker</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f2024] dark:text-[#f6f4f0] text-balance">
            Turn inspiration into measurable action.
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-[#5a5861] dark:text-[#b5b2bf]">
            Pair each personal goal with a guiding quote, break it into
            milestones, and track your steady progress over time.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5c4ac0] dark:bg-[#7c6be6] dark:hover:bg-[#6e5cd8] px-5 py-2.5 text-sm font-medium text-white shadow-xs active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d5bd0]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Goal</span>
        </button>
      </div>

      {/* Dashboard KPI Strip + Upcoming Target Dates */}
      <div className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-4 sm:p-5">
            <p className="text-xs font-medium text-[#6c6876] dark:text-[#9c98a8]">
              Total Goals
            </p>
            <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold tabular-nums text-[#1f2024] dark:text-[#f6f4f0]">
              {dashboard.totalGoals}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-4 sm:p-5">
            <p className="text-xs font-medium text-[#6c6876] dark:text-[#9c98a8]">
              Active Goals
            </p>
            <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold tabular-nums text-[#5b49be] dark:text-[#b9acff]">
              {dashboard.activeGoals}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-4 sm:p-5">
            <p className="text-xs font-medium text-[#6c6876] dark:text-[#9c98a8]">
              Completed Goals
            </p>
            <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold tabular-nums text-[#2b8a5b] dark:text-[#6fd19c]">
              {dashboard.completedGoals}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#6c6876] dark:text-[#9c98a8]">
                Overall Progress
              </p>
              <span className="text-xs font-semibold tabular-nums text-[#5b49be] dark:text-[#b9acff]">
                {dashboard.overallProgress}%
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#ece5da] dark:bg-[#2b2936]">
              <motion.div
                initial={false}
                animate={{ width: `${dashboard.overallProgress}%` }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}
                className="h-full rounded-full bg-[#6d5bd0] dark:bg-[#8c7bf2]"
              />
            </div>
            <p className="mt-2 text-[11px] text-[#75717e] dark:text-[#9c98a8]">
              Average across all goals
            </p>
          </div>
        </div>

        {/* Upcoming Target Dates Panel */}
        <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/95 dark:bg-[#1c1b23]/95 p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Calendar
                className="h-4 w-4 text-[#6d5bd0] dark:text-[#b9acff]"
                aria-hidden="true"
              />
              <h2 className="text-sm font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                Upcoming Target Dates
              </h2>
            </div>
            <span className="text-xs text-[#6c6876] dark:text-[#9c98a8] tabular-nums">
              {dashboard.upcomingGoals.length} scheduled
            </span>
          </div>

          {dashboard.upcomingGoals.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#6c6876] dark:text-[#9c98a8]">
              No active target dates scheduled yet. Add a target date to any
              active goal to keep upcoming milestones in view.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {dashboard.upcomingGoals.map((item) => (
                <div
                  key={item.goal.id}
                  className="flex flex-col justify-between rounded-xl bg-[#faf6f0] dark:bg-[#24222d] px-3.5 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-[#1f2024] dark:text-[#f6f4f0] line-clamp-1">
                      {item.goal.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6c6876] dark:text-[#9c98a8] tabular-nums">
                      {formatGoalDate(item.goal.targetDate)} ·{' '}
                      <span
                        className={
                          item.tone === 'overdue'
                            ? 'text-[#c2413b] dark:text-[#f28b86] font-medium'
                            : item.tone === 'soon'
                              ? 'text-[#b45309] dark:text-[#f5b96b] font-medium'
                              : ''
                        }
                      >
                        {item.dueLabel}
                      </span>
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium tabular-nums text-[#5b49be] dark:text-[#b9acff]">
                    <span>{item.goal.category}</span>
                    <span>{item.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filters Toolbar */}
      {goals.length > 0 && (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] p-1">
              {(
                [
                  { id: 'all', label: `All (${goals.length})` },
                  { id: 'active', label: `Active (${dashboard.activeGoals})` },
                  {
                    id: 'completed',
                    label: `Completed (${dashboard.completedGoals})`,
                  },
                ] as { id: StatusFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-[#6d5bd0] text-white dark:bg-[#7c6be6]'
                      : 'text-[#5a5861] hover:text-[#1f2024] dark:text-[#a6a3b0] dark:hover:text-[#f6f4f0]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'All' | GoalCategory)
              }
              aria-label="Filter goals by category"
              className="min-h-[38px] rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] px-3 py-1.5 text-xs font-medium text-[#323039] dark:text-[#ece9e2] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
            >
              <option value="All">All Categories</option>
              {GOAL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full lg:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8691]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search goals or quotes..."
              aria-label="Search goals or quotes"
              className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2d2b36] bg-[#fffdf9] dark:bg-[#1c1b23] py-2 pl-9 pr-3 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
            />
          </div>
        </div>
      )}

      {/* Goals Empty State or Active / Completed Lists */}
      {goals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#ded5c8] dark:border-[#322f3e] bg-[#fffdf9]/80 dark:bg-[#1c1b23]/80 px-6 py-14 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#efeafd] text-[#6d5bd0] dark:bg-[#2a2442] dark:text-[#b9acff]">
            <Flag className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-serif text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
              Set your first quote-inspired goal
            </h2>
            <p className="mx-auto max-w-md text-sm text-[#5a5861] dark:text-[#b5b2bf]">
              Choose a meaningful milestone, attach a favorite quote that keeps
              you moving, and track every step forward.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5c4ac0] dark:bg-[#7c6be6] dark:hover:bg-[#6e5cd8] px-5 py-2.5 text-sm font-medium text-white shadow-xs active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create Your First Goal</span>
          </button>
        </div>
      ) : filteredGoals.length === 0 ? (
        <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#2a2834] bg-[#fffdf9]/90 dark:bg-[#1c1b23]/90 px-6 py-12 text-center space-y-2">
          <p className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
            No matching goals found
          </p>
          <p className="text-sm text-[#6c6876] dark:text-[#9c98a8]">
            Try clearing your search or switching category filters.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {/* Active Goals Section */}
          {(statusFilter === 'all' || statusFilter === 'active') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                  Active Goals{' '}
                  <span className="text-base font-normal tabular-nums text-[#726e7a] dark:text-[#9c98a8]">
                    ({activeList.length})
                  </span>
                </h2>
              </div>

              {activeList.length === 0 ? (
                <p className="rounded-2xl border border-[#ece5da] dark:border-[#2a2834] bg-[#fffdf9]/70 dark:bg-[#1c1b23]/70 p-6 text-sm text-[#6c6876] dark:text-[#9c98a8]">
                  No active goals in this view. Create a new goal to start your
                  next chapter!
                </p>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {activeList.map(renderGoalCard)}
                </div>
              )}
            </div>
          )}

          {/* Completed Goals Section */}
          {(statusFilter === 'all' || statusFilter === 'completed') &&
            (completedList.length > 0 || statusFilter === 'completed') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]">
                    Completed Goals{' '}
                    <span className="text-base font-normal tabular-nums text-[#726e7a] dark:text-[#9c98a8]">
                      ({completedList.length})
                    </span>
                  </h2>
                </div>

                {completedList.length === 0 ? (
                  <p className="rounded-2xl border border-[#ece5da] dark:border-[#2a2834] bg-[#fffdf9]/70 dark:bg-[#1c1b23]/70 p-6 text-sm text-[#6c6876] dark:text-[#9c98a8]">
                    Completed goals will appear here once you finish them.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {completedList.map(renderGoalCard)}
                  </div>
                )}
              </div>
            )}
        </div>
      )}

      {/* Create / Edit Goal Modal */}
      <AnimatePresence>
        {draftModal && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="goal-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.1 : 0.18 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
            onClick={() => setDraftModal(null)}
          >
            <motion.form
              onSubmit={handleSubmitDraft}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 12, scale: 0.98 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, y: 0, scale: 1 }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 8, scale: 0.98 }
              }
              transition={{ duration: prefersReducedMotion ? 0.1 : 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#e7dfd3] dark:border-[#2d2b38] bg-[#fffdf9] dark:bg-[#1c1b23] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#ece5da] dark:border-[#2c2936] px-6 py-4">
                <h2
                  id="goal-modal-title"
                  className="font-serif text-xl font-semibold text-[#1f2024] dark:text-[#f6f4f0]"
                >
                  {draftModal.id ? 'Edit Goal' : 'Create New Goal'}
                </h2>
                <button
                  type="button"
                  onClick={() => setDraftModal(null)}
                  aria-label="Close goal modal"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#6c6876] hover:bg-[#f4eee5] hover:text-[#1f2024] dark:text-[#a6a3b0] dark:hover:bg-[#282633] dark:hover:text-[#f6f4f0] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                {formError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#f2c8c5] bg-[#fdf2f1] px-4 py-2.5 text-xs font-medium text-[#b93832] dark:border-[#5b2a2d] dark:bg-[#321d20] dark:text-[#f48f8b]"
                  >
                    {formError}
                  </p>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="goal-title-input"
                    className="block text-xs font-semibold text-[#323039] dark:text-[#e6e2ee]"
                  >
                    Goal Title *
                  </label>
                  <input
                    id="goal-title-input"
                    type="text"
                    required
                    value={draftModal.title}
                    onChange={(e) => {
                      setFormError(null);
                      setDraftModal({ ...draftModal, title: e.target.value });
                    }}
                    placeholder="e.g., Complete 30 days of focused morning study"
                    className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2f2d3a] bg-[#faf6f0] dark:bg-[#24222d] px-3.5 py-2.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="goal-desc-input"
                    className="block text-xs font-semibold text-[#323039] dark:text-[#e6e2ee]"
                  >
                    Description
                  </label>
                  <textarea
                    id="goal-desc-input"
                    rows={2}
                    value={draftModal.description}
                    onChange={(e) =>
                      setDraftModal({
                        ...draftModal,
                        description: e.target.value,
                      })
                    }
                    placeholder="Why does this goal matter to you right now?"
                    className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2f2d3a] bg-[#faf6f0] dark:bg-[#24222d] px-3.5 py-2 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="goal-category-select"
                      className="block text-xs font-semibold text-[#323039] dark:text-[#e6e2ee]"
                    >
                      Category
                    </label>
                    <select
                      id="goal-category-select"
                      value={draftModal.category}
                      onChange={(e) =>
                        setDraftModal({
                          ...draftModal,
                          category: e.target.value as GoalCategory,
                        })
                      }
                      className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2f2d3a] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-2.5 text-sm text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
                    >
                      {GOAL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="goal-start-date"
                      className="block text-xs font-semibold text-[#323039] dark:text-[#e6e2ee]"
                    >
                      Start Date
                    </label>
                    <input
                      id="goal-start-date"
                      type="date"
                      value={draftModal.startDate}
                      onChange={(e) => {
                        setFormError(null);
                        setDraftModal({
                          ...draftModal,
                          startDate: e.target.value,
                        });
                      }}
                      className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2f2d3a] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-2 text-sm text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="goal-target-date"
                      className="block text-xs font-semibold text-[#323039] dark:text-[#e6e2ee]"
                    >
                      Target Date
                    </label>
                    <input
                      id="goal-target-date"
                      type="date"
                      value={draftModal.targetDate}
                      min={draftModal.startDate || undefined}
                      onChange={(e) => {
                        setFormError(null);
                        setDraftModal({
                          ...draftModal,
                          targetDate: e.target.value,
                        });
                      }}
                      className="w-full rounded-xl border border-[#e5ddd2] dark:border-[#2f2d3a] bg-[#faf6f0] dark:bg-[#24222d] px-3 py-2 text-sm text-[#1f2024] dark:text-[#f6f4f0] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
                    />
                  </div>
                </div>

                {/* Motivational Quote Attachment */}
                <div className="rounded-xl bg-[#f7f2ea] dark:bg-[#24222d] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#323039] dark:text-[#e6e2ee]">
                      Motivational Quote
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQuotePickerTarget({ mode: 'draft' })}
                        className="text-xs font-medium text-[#5b49be] hover:text-[#4433a3] dark:text-[#b9acff] dark:hover:text-[#dcd4ff] cursor-pointer"
                      >
                        {draftModal.quote ? 'Change Quote' : 'Select Quote'}
                      </button>
                      {draftModal.quote && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftModal({ ...draftModal, quote: null })
                          }
                          className="text-xs text-[#75717e] hover:text-[#c2413b] dark:text-[#9c98a8] cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                  {draftModal.quote ? (
                    <div>
                      <p className="font-serif text-sm italic text-[#1f2024] dark:text-[#f6f4f0]">
                        “{draftModal.quote.text}”
                      </p>
                      <p className="mt-1 text-xs text-[#6a6674] dark:text-[#a29eae]">
                        — {draftModal.quote.author}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-[#726e7a] dark:text-[#9c98a8]">
                      Optional — attach a quote from QuoteAura to anchor this
                      goal.
                    </p>
                  )}
                </div>

                {/* Initial Milestones Builder */}
                <div className="space-y-2.5">
                  <label
                    htmlFor="draft-milestone-input"
                    className="block text-xs font-semibold text-[#323039] dark:text-[#e6e2ee]"
                  >
                    Milestones / Tasks
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="draft-milestone-input"
                      type="text"
                      value={draftMilestoneText}
                      onChange={(e) => setDraftMilestoneText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddDraftMilestone();
                        }
                      }}
                      placeholder="Add a step (press Enter or Add)..."
                      className="flex-1 rounded-xl border border-[#e5ddd2] dark:border-[#2f2d3a] bg-[#faf6f0] dark:bg-[#24222d] px-3.5 py-2 text-sm text-[#1f2024] dark:text-[#f6f4f0] placeholder:text-[#8a8691] focus:outline-none focus:ring-2 focus:ring-[#6d5bd0]"
                    />
                    <button
                      type="button"
                      onClick={handleAddDraftMilestone}
                      disabled={!draftMilestoneText.trim()}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#e0d7ca] dark:border-[#343140] bg-[#fffdf9] dark:bg-[#252330] px-3.5 py-2 text-xs font-medium text-[#3b3942] dark:text-[#e6e2ee] hover:bg-[#f4eee5] dark:hover:bg-[#2e2c3a] disabled:opacity-45 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add</span>
                    </button>
                  </div>

                  {draftModal.milestones.length > 0 && (
                    <ul className="space-y-1.5 pt-1">
                      {draftModal.milestones.map((ms) => (
                        <li
                          key={ms.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-[#faf6f0] dark:bg-[#24222d] px-3 py-2 text-sm"
                        >
                          <span className="text-[#292730] dark:text-[#ece9e2]">
                            {ms.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveDraftMilestone(ms.id)}
                            aria-label={`Remove milestone ${ms.title}`}
                            className="text-[#75717e] hover:text-[#c2413b] dark:text-[#9c98a8] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#ece5da] dark:border-[#2c2936] px-6 py-4">
                <button
                  type="button"
                  onClick={() => setDraftModal(null)}
                  className="min-h-[40px] rounded-xl px-4 py-2 text-sm font-medium text-[#64606d] hover:bg-[#f4eee5] dark:text-[#a6a3b0] dark:hover:bg-[#262430] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6d5bd0] hover:bg-[#5c4ac0] dark:bg-[#7c6be6] dark:hover:bg-[#6e5cd8] px-5 py-2 text-sm font-medium text-white shadow-xs active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{draftModal.id ? 'Save Changes' : 'Create Goal'}</span>
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quote Picker Modal */}
      <QuotePickerModal
        open={quotePickerTarget !== null}
        allQuotes={allQuotes}
        favoriteQuotes={favoriteQuotes}
        currentHomeQuote={currentHomeQuote}
        dailyQuote={dailyQuote}
        selectedQuote={
          quotePickerTarget?.mode === 'draft'
            ? draftModal?.quote ?? null
            : quotePickerTarget?.mode === 'goal'
              ? goals.find((g) => g.id === quotePickerTarget.goalId)?.quote ??
                null
              : null
        }
        onSelect={handleQuoteSelected}
        onClose={() => setQuotePickerTarget(null)}
      />

      {/* Goal Celebration Overlay */}
      <GoalCelebrationModal
        goal={celebratingGoal}
        onClose={() => setCelebratingGoal(null)}
      />
    </section>
  );
};
