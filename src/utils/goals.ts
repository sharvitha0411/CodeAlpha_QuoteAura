import { GoalCategory, PersonalGoal } from '../types/quote';
import { getLocalDateKey } from './storage';

export const GOAL_CATEGORIES: GoalCategory[] = [
  'Education',
  'Career',
  'Fitness',
  'Personal Growth',
  'Creativity',
  'Habits',
  'Other',
];

export function parseLocalDateKey(dateKey: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(year, month - 1, day);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day
  ) {
    return null;
  }
  return dt;
}

export function formatGoalDate(dateKey: string): string {
  const dt = parseLocalDateKey(dateKey);
  if (!dt) return dateKey;
  return dt.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDaysUntilTarget(
  targetDate: string,
  todayKey: string = getLocalDateKey()
): number | null {
  const target = parseLocalDateKey(targetDate);
  const today = parseLocalDateKey(todayKey);
  if (!target || !today) return null;
  const targetUtc = Date.UTC(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  );
  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  return Math.round((targetUtc - todayUtc) / 86_400_000);
}

export function formatDueStatus(
  targetDate: string,
  isCompleted: boolean,
  todayKey: string = getLocalDateKey()
): { label: string; tone: 'normal' | 'soon' | 'overdue' | 'done' } {
  if (isCompleted) {
    return { label: 'Completed', tone: 'done' };
  }
  if (!targetDate) {
    return { label: 'No target date', tone: 'normal' };
  }
  const diff = getDaysUntilTarget(targetDate, todayKey);
  if (diff === null) {
    return { label: targetDate, tone: 'normal' };
  }
  if (diff < 0) {
    const overdueDays = Math.abs(diff);
    return {
      label:
        overdueDays === 1 ? '1 day past target' : `${overdueDays} days past target`,
      tone: 'overdue',
    };
  }
  if (diff === 0) {
    return { label: 'Target is today', tone: 'soon' };
  }
  if (diff <= 7) {
    return {
      label: diff === 1 ? 'Due tomorrow' : `In ${diff} days`,
      tone: 'soon',
    };
  }
  return { label: `In ${diff} days`, tone: 'normal' };
}

export function computeGoalProgress(goal: PersonalGoal): number {
  if (goal.isCompleted) return 100;
  if (goal.milestones.length > 0) {
    const completedCount = goal.milestones.filter((m) => m.completed).length;
    return Math.round((completedCount / goal.milestones.length) * 100);
  }
  return Math.max(0, Math.min(100, Math.round(goal.manualProgress)));
}

export interface UpcomingTargetGoal {
  goal: PersonalGoal;
  progress: number;
  dueLabel: string;
  tone: 'normal' | 'soon' | 'overdue' | 'done';
}

export interface GoalDashboardStats {
  totalGoals: number;
  activeGoals: number;
  completedGoals: number;
  overallProgress: number;
  upcomingGoals: UpcomingTargetGoal[];
}

export function computeGoalDashboardStats(
  goals: PersonalGoal[],
  todayKey: string = getLocalDateKey()
): GoalDashboardStats {
  const totalGoals = goals.length;
  const active = goals.filter((g) => !g.isCompleted);
  const completedGoals = totalGoals - active.length;

  const overallProgress =
    totalGoals === 0
      ? 0
      : Math.round(
          goals.reduce((sum, goal) => sum + computeGoalProgress(goal), 0) /
            totalGoals
        );

  const upcomingGoals: UpcomingTargetGoal[] = active
    .filter((g) => Boolean(g.targetDate) && parseLocalDateKey(g.targetDate) !== null)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate))
    .slice(0, 4)
    .map((goal) => {
      const due = formatDueStatus(goal.targetDate, false, todayKey);
      return {
        goal,
        progress: computeGoalProgress(goal),
        dueLabel: due.label,
        tone: due.tone,
      };
    });

  return {
    totalGoals,
    activeGoals: active.length,
    completedGoals,
    overallProgress,
    upcomingGoals,
  };
}
