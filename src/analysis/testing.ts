import type { SetType, Workout, WorkoutSet } from '@/domain/types';

type SetInput = [weightKg: number | null, reps: number | null, type?: SetType];

export function makeSet([weightKg, reps, type = 'normal']: SetInput): WorkoutSet {
  return { type, weightKg, reps, distanceM: null, durationS: null, rpe: null };
}

/** Kurzschreibweise für Tests: workout('2026-01-05', { Bankdrücken: [[100, 5]] }) */
export function workout(day: string, exercises: Record<string, SetInput[]>, durationMin: number | null = 60): Workout {
  return {
    title: 'Test',
    start: `${day}T10:00`,
    durationMin,
    blocks: Object.entries(exercises).map(([name, sets]) => ({ name, supersetId: null, sets: sets.map(makeSet) })),
  };
}

export function repeat(count: number, set: SetInput): SetInput[] {
  return Array.from({ length: count }, () => set);
}
