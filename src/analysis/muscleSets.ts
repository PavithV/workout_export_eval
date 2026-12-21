import type { Muscle, MuscleTargets } from '@/domain/exercises';
import { MUSCLES } from '@/domain/exercises';
import { countedSets } from '@/domain/sets';
import type { Workout } from '@/domain/types';
import { comparePeriods, listWeeks, weekStart } from './weeks';

/** Zielmuskel 1, Hilfsmuskel 0,5: diese Zählweise passte bei Pelland et al. 2026 am besten. */
const PRIMARY = 1;
const SECONDARY = 0.5;

export interface MuscleSets {
  muscle: Muscle;
  /** Schnitt der letzten bis zu vier abgeschlossenen Wochen, null ohne abgeschlossene Woche. */
  perWeek: number | null;
  weeks: { week: string; value: number }[];
}

export interface MuscleSetReport {
  /** Meiste Sätze zuerst. */
  muscles: MuscleSets[];
  averagedWeeks: number;
  /** Übungen, die der Rechnung fehlen, mit ihrer Satzzahl in der ganzen Datei. */
  unassigned: { exercise: string; sets: number }[];
}

export function muscleSets(
  workouts: Workout[],
  targetsOf: (exercise: string) => MuscleTargets | undefined,
  countSecondary = true,
): MuscleSetReport {
  const weeks = listWeeks(workouts);
  const { recent } = comparePeriods(workouts);
  const totals = new Map((Object.keys(MUSCLES) as Muscle[]).map((muscle) => [muscle, new Map<string, number>()]));
  const unassigned = new Map<string, number>();

  for (const workout of workouts) {
    const week = weekStart(workout.start);
    const add = (muscle: Muscle, sets: number) => {
      const perWeek = totals.get(muscle);
      perWeek?.set(week, (perWeek.get(week) ?? 0) + sets);
    };
    for (const block of workout.blocks) {
      const sets = countedSets(block).filter((set) => set.reps !== null || set.durationS !== null).length;
      if (sets === 0) continue;
      const targets = targetsOf(block.name);
      if (!targets) {
        unassigned.set(block.name, (unassigned.get(block.name) ?? 0) + sets);
        continue;
      }
      for (const muscle of targets.primary) add(muscle, sets * PRIMARY);
      if (countSecondary) for (const muscle of targets.secondary) add(muscle, sets * SECONDARY);
    }
  }

  const muscles = [...totals].map(([muscle, perWeek]) => ({
    muscle,
    perWeek: recent.length === 0 ? null : recent.reduce((sum, week) => sum + (perWeek.get(week) ?? 0), 0) / recent.length,
    weeks: weeks.map((week) => ({ week, value: perWeek.get(week) ?? 0 })),
  }));
  return {
    muscles: muscles.sort((a, b) => (b.perWeek ?? 0) - (a.perWeek ?? 0)),
    averagedWeeks: recent.length,
    unassigned: [...unassigned].map(([exercise, sets]) => ({ exercise, sets })).sort((a, b) => b.sets - a.sets),
  };
}
