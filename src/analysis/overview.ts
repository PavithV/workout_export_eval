import { workingSets } from '@/domain/sets';
import type { Workout } from '@/domain/types';
import { comparePeriods, listWeeks, weekStart } from './weeks';

export interface WeekTotals {
  week: string;
  workouts: number;
  sets: number;
}

export interface PeriodSummary {
  weeks: number;
  workoutsPerWeek: number;
  setsPerWeek: number;
  /** Median, weil eine vergessene laufende Einheit den Durchschnitt verfälschen würde. */
  medianMinutes: number | null;
}

export function countSets(workout: Workout): number {
  return workout.blocks.reduce((sum, block) => sum + workingSets(block).length, 0);
}

export function median(values: number[]): number | null {
  const sorted = [...values].sort((a, b) => a - b);
  const upper = sorted[Math.floor(sorted.length / 2)];
  const lower = sorted[Math.ceil(sorted.length / 2) - 1];
  return upper === undefined || lower === undefined ? null : (lower + upper) / 2;
}

export function weeklyTotals(workouts: Workout[]): WeekTotals[] {
  const totals = new Map(listWeeks(workouts).map((week) => [week, { week, workouts: 0, sets: 0 }]));
  for (const workout of workouts) {
    const total = totals.get(weekStart(workout.start));
    if (!total) continue;
    total.workouts += 1;
    total.sets += countSets(workout);
  }
  return [...totals.values()];
}

function summarize(workouts: Workout[], weeks: string[]): PeriodSummary | null {
  if (weeks.length === 0) return null;
  const inPeriod = workouts.filter((workout) => weeks.includes(weekStart(workout.start)));
  return {
    weeks: weeks.length,
    workoutsPerWeek: inPeriod.length / weeks.length,
    setsPerWeek: inPeriod.reduce((sum, workout) => sum + countSets(workout), 0) / weeks.length,
    medianMinutes: median(inPeriod.flatMap((workout) => workout.durationMin ?? [])),
  };
}

export function overview(workouts: Workout[]): { recent: PeriodSummary | null; previous: PeriodSummary | null } {
  const { recent, previous } = comparePeriods(workouts);
  return { recent: summarize(workouts, recent), previous: summarize(workouts, previous) };
}
