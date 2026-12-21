import { expect, test } from 'vitest';
import { countedSets, workingSets } from './sets';
import type { ExerciseBlock, SetType, WorkoutSet } from './types';

const set = (type: SetType, values: Partial<WorkoutSet> = {}): WorkoutSet => ({
  type,
  weightKg: 50,
  reps: 10,
  distanceM: null,
  durationS: null,
  rpe: null,
  ...values,
});
const block = (...sets: WorkoutSet[]): ExerciseBlock => ({ name: 'Test', supersetId: null, sets });

test.each<[string, SetType[], number]>([
  ['Drop-Sets verlängern den Satz davor', ['normal', 'drop', 'drop'], 1],
  ['Warm-ups zählen nie', ['warmup', 'warmup', 'normal', 'normal'], 2],
  ['Sätze bis zum Versagen zählen normal', ['normal', 'failure'], 2],
  ['ein Block nur aus Drop-Sets zählt einmal', ['warmup', 'drop', 'drop'], 1],
  ['nur Warm-ups ergeben null Sätze', ['warmup'], 0],
])('%s', (_, types, expected) => {
  expect(workingSets(block(...types.map((type) => set(type))))).toHaveLength(expected);
});

test('Cardio und Halteübungen sind keine Arbeitssätze, werden aber einzeln gezählt', () => {
  const plank = block(set('normal', { weightKg: null, reps: null, durationS: 60 }));
  expect(workingSets(plank)).toHaveLength(0);
  expect(countedSets(plank)).toHaveLength(1);
});
