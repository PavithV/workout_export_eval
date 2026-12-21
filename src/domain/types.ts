import type { WeightUnit } from './units';

export type SetType = 'normal' | 'warmup' | 'drop' | 'failure';

/** null heißt "0 oder nicht erfasst": Hevy schreibt 0 als leere Zelle. */
export interface WorkoutSet {
  type: SetType;
  weightKg: number | null;
  reps: number | null;
  distanceM: number | null;
  durationS: number | null;
  rpe: number | null;
}

export interface ExerciseBlock {
  name: string;
  supersetId: string | null;
  sets: WorkoutSet[];
}

export interface Workout {
  title: string;
  /** Ortszeit 'YYYY-MM-DDTHH:mm', der Export nennt keine Zeitzone. */
  start: string;
  durationMin: number | null;
  blocks: ExerciseBlock[];
}

export type IssueCode = 'broken-row' | 'exercise' | 'date' | 'number' | 'empty-set' | 'set-type' | 'rpe';

export interface ImportIssue {
  line: number;
  code: IssueCode;
  value: string;
}

export interface ImportResult {
  source: string;
  unit: WeightUnit;
  /** Aufsteigend nach Start. */
  workouts: Workout[];
  issues: ImportIssue[];
}
