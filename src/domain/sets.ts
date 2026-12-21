import type { ExerciseBlock, WorkoutSet } from './types';

/**
 * Sätze, die einzeln zählen. Warm-ups zählen nie, ein Drop-Set ist die Verlängerung
 * des Satzes davor. Der erste Satz nach den Warm-ups zählt immer.
 */
export function countedSets(block: ExerciseBlock): WorkoutSet[] {
  return block.sets.filter((set) => set.type !== 'warmup').filter((set, i) => i === 0 || set.type !== 'drop');
}

/** Arbeitssätze haben Wiederholungen, Cardio und Halteübungen gehören nicht dazu. */
export function workingSets(block: ExerciseBlock): WorkoutSet[] {
  return countedSets(block).filter((set) => set.reps !== null);
}
