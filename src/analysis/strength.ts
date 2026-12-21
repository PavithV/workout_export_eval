import { describeExercise } from '@/domain/exercises';
import type { Workout, WorkoutSet } from '@/domain/types';

const MAX_REPS_FOR_ESTIMATE = 10;

/** Brzycki. Über 10 Wiederholungen ist die Formel nicht mehr verlässlich (Mayhew 1995, Reynolds 2006). */
export function estimateOneRepMax(weightKg: number, reps: number): number | null {
  if (reps < 1 || reps > MAX_REPS_FOR_ESTIMATE) return null;
  return (weightKg * 36) / (37 - reps);
}

export interface Session {
  start: string;
  /** Alle Sätze außer Warm-ups, auch Drop-Sets. */
  sets: WorkoutSet[];
}

/** Einheiten je Übung, aufsteigend. Kommt eine Übung in einer Einheit zweimal vor, wird zusammengefasst. */
export function sessionsByExercise(workouts: Workout[]): Map<string, Session[]> {
  const result = new Map<string, Session[]>();
  for (const workout of workouts) {
    const inWorkout = new Map<string, Session>();
    for (const block of workout.blocks) {
      const session = inWorkout.get(block.name) ?? { start: workout.start, sets: [] };
      session.sets.push(...block.sets.filter((set) => set.type !== 'warmup'));
      inWorkout.set(block.name, session);
    }
    for (const [name, session] of inWorkout) {
      if (session.sets.length === 0) continue;
      const sessions = result.get(name);
      if (sessions) sessions.push(session);
      else result.set(name, [session]);
    }
  }
  return result;
}

export interface LoadedSet {
  weightKg: number;
  reps: number;
}

export function loadedSets(session: Session): LoadedSet[] {
  return session.sets.flatMap(({ weightKg, reps }) => (weightKg === null || reps === null ? [] : { weightKg, reps }));
}

export interface StrengthPoint {
  start: string;
  oneRepMax: { valueKg: number; set: LoadedSet } | null;
  volumeKg: number;
}

/** Leer, wenn das Gewicht im Export nicht die ganze Last ist (Körpergewicht, Unterstützung). */
export function strengthHistory(name: string, sessions: Session[]): StrengthPoint[] {
  if (describeExercise(name).load !== 'external') return [];
  return sessions.flatMap((session) => {
    const sets = loadedSets(session);
    if (sets.length === 0) return [];
    let best: StrengthPoint['oneRepMax'] = null;
    for (const set of sets) {
      const valueKg = estimateOneRepMax(set.weightKg, set.reps);
      if (valueKg !== null && valueKg > (best?.valueKg ?? 0)) best = { valueKg, set };
    }
    return { start: session.start, oneRepMax: best, volumeKg: sets.reduce((sum, set) => sum + set.weightKg * set.reps, 0) };
  });
}
