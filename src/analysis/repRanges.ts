import { workingSets } from '@/domain/sets';
import type { Workout } from '@/domain/types';

/** Grenzen nach Lopez et al. 2021, dort als Wiederholungsmaximum. */
const RANGES = [
  { label: '1 bis 8', max: 8 },
  { label: '9 bis 15', max: 15 },
  { label: 'über 15', max: Infinity },
];

export interface RepRange {
  label: string;
  sets: number;
  /** 0 bis 1 */
  share: number;
}

/** Ohne Übung für alle. Leer, wenn es keine Arbeitssätze gibt. */
export function repRanges(workouts: Workout[], exercise?: string): RepRange[] {
  const counts = RANGES.map(() => 0);
  for (const block of workouts.flatMap((workout) => workout.blocks)) {
    if (exercise !== undefined && block.name !== exercise) continue;
    for (const { reps } of workingSets(block)) {
      const index = RANGES.findIndex(({ max }) => (reps ?? 0) <= max);
      counts[index] = (counts[index] ?? 0) + 1;
    }
  }
  const total = counts.reduce((sum, count) => sum + count, 0);
  return total === 0 ? [] : RANGES.map(({ label }, i) => ({ label, sets: counts[i] ?? 0, share: (counts[i] ?? 0) / total }));
}
