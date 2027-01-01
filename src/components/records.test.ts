import { expect, test } from 'vitest';
import type { WorkoutSet } from '@/domain/types';
import { formatFullSet } from './records';

const EMPTY: WorkoutSet = { type: 'normal', weightKg: null, reps: null, distanceM: null, durationS: null, rpe: null };

test.each<[string, Partial<WorkoutSet>, string]>([
  ['Gewicht und Wiederholungen', { weightKg: 97.5, reps: 5 }, '97,5 kg × 5'],
  ['nur Wiederholungen', { reps: 12 }, '12 Wdh.'],
  ['mit RPE', { weightKg: 100, reps: 5, rpe: 8.5 }, '100 kg × 5, RPE 8,5'],
  // 75 s = 1 × 60 + 15
  ['Halteübung mit Zusatzgewicht', { weightKg: 10, durationS: 75 }, '10 kg, 1:15 min'],
  // 5250 m / 1000 = 5,25 km, 1805 s = 30 × 60 + 5
  ['Cardio', { distanceM: 5250, durationS: 1805 }, '5,25 km, 30:05 min'],
  // 59,6 s runden auf 60 s, also nicht 0:60
  ['Dauer mit Nachkommastellen', { durationS: 59.6 }, '1:00 min'],
])('%s', (_, set, expected) => {
  expect(formatFullSet({ ...EMPTY, ...set }, 'kg')).toBe(expected);
});

test('Gewichte stehen in der Einheit der Datei', () => {
  // 225 lbs × 0,45359237 = 102,05828325 kg
  expect(formatFullSet({ ...EMPTY, weightKg: 102.05828325, reps: 5 }, 'lbs')).toBe('225 lbs × 5');
});
