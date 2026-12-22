import type { Muscle, MuscleTargets } from '@/domain/exercises';
import { MUSCLES } from '@/domain/exercises';
import { countedSets } from '@/domain/sets';
import type { Workout } from '@/domain/types';
import { comparePeriods, listWeeks, weekStart } from './weeks';

/** Zielmuskel 1, Hilfsmuskel 0,5: diese Zählweise passte bei Pelland et al. 2026 am besten. */
const PRIMARY = 1;
const SECONDARY = 0.5;

/** Orientierungsbereich in Sätzen pro Woche, Baz-Valle et al. 2022. */
export const SET_RANGE: [number, number] = [12, 20];

/** Farbstufe der Körperansicht: 0 ohne Sätze, 1 unter 6, 2 unter 12, 3 im Orientierungsbereich, 4 darüber. */
export function setLevel(perWeek: number): 0 | 1 | 2 | 3 | 4 {
  if (perWeek <= 0) return 0;
  if (perWeek < SET_RANGE[0] / 2) return 1;
  if (perWeek < SET_RANGE[0]) return 2;
  return perWeek <= SET_RANGE[1] ? 3 : 4;
}

export interface MuscleSets {
  muscle: Muscle;
  /** Schnitt der letzten bis zu vier abgeschlossenen Wochen, null ohne abgeschlossene Woche. */
  perWeek: number | null;
  /** Tage pro Woche mit mindestens einem Satz für den Muskel, gleicher Zeitraum. */
  daysPerWeek: number | null;
  /** Anteil an den Sätzen aller Muskeln von 0 bis 1, gleicher Zeitraum. */
  share: number | null;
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
  const totals = new Map((Object.keys(MUSCLES) as Muscle[]).map((muscle) => [muscle, new Map<string, { sets: number; days: Set<string> }>()]));
  const unassigned = new Map<string, number>();

  for (const workout of workouts) {
    const week = weekStart(workout.start);
    const day = workout.start.slice(0, 10);
    const add = (muscle: Muscle, sets: number) => {
      const total = totals.get(muscle)?.get(week);
      if (total) {
        total.sets += sets;
        total.days.add(day);
      } else totals.get(muscle)?.set(week, { sets, days: new Set([day]) });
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

  const average = (values: number[]) => (values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length);
  const averages = [...totals].map(([muscle, byWeek]) => ({
    muscle,
    perWeek: average(recent.map((week) => byWeek.get(week)?.sets ?? 0)),
    daysPerWeek: average(recent.map((week) => byWeek.get(week)?.days.size ?? 0)),
    weeks: weeks.map((week) => ({ week, value: byWeek.get(week)?.sets ?? 0 })),
  }));
  const allSets = averages.reduce((sum, { perWeek }) => sum + (perWeek ?? 0), 0);
  const muscles = averages.map((entry) => ({ ...entry, share: entry.perWeek === null ? null : allSets === 0 ? 0 : entry.perWeek / allSets }));
  return {
    muscles: muscles.sort((a, b) => (b.perWeek ?? 0) - (a.perWeek ?? 0)),
    averagedWeeks: recent.length,
    unassigned: [...unassigned].map(([exercise, sets]) => ({ exercise, sets })).sort((a, b) => b.sets - a.sets),
  };
}
