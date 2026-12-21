import { expect, test } from 'vitest';
import { estimateOneRepMax, sessionsByExercise, strengthHistory } from './strength';
import { workout } from './testing';

test.each([
  [100, 5, 112.5], // 100 × 36 / 32 = 3600 / 32
  [80, 8, 99.31], // 80 × 36 / 29 = 2880 / 29
  [100, 1, 100], // 3600 / 36
  [100, 10, 133.33], // 3600 / 27
])('e1RM von %d kg × %d ist %d kg', (weight, reps, expected) => {
  expect(estimateOneRepMax(weight, reps)).toBeCloseTo(expected, 2);
});

test.each([0, 11, 37, 40])('bei %d Wiederholungen gibt es keine Schätzung', (reps) => {
  expect(estimateOneRepMax(100, reps)).toBeNull();
});

const history = (name: string, ...args: Parameters<typeof workout>[1][string][]) => {
  const workouts = args.map((sets, i) => workout(`2026-01-0${i + 5}`, { [name]: sets }));
  return strengthHistory(name, sessionsByExercise(workouts).get(name) ?? []);
};

test('Volumen ohne Warm-up: 100×5 + 100×5 + 80×8 = 500 + 500 + 640 = 1640 kg, bestes e1RM aus 100×5', () => {
  expect(history('Bench Press (Barbell)', [[40, 10, 'warmup'], [100, 5], [100, 5], [80, 8]])).toEqual([
    { start: '2026-01-05T10:00', oneRepMax: { valueKg: 112.5, set: { weightKg: 100, reps: 5 } }, volumeKg: 1640 },
  ]);
});

test('Drop-Sets zählen im Volumen: 100×5 + 60×10 = 1100 kg', () => {
  expect(history('Bench Press (Barbell)', [[100, 5], [60, 10, 'drop']])[0]?.volumeKg).toBe(1100);
});

test('nur Sätze über 10 Wiederholungen: Volumen ja, e1RM nein', () => {
  expect(history('Lateral Raise (Machine)', [[20, 15]])).toMatchObject([{ oneRepMax: null, volumeKg: 300 }]);
});

test.each(['Pull Up', 'Pull Up (Weighted)', 'Pull Up (Assisted)'])('%s bekommt weder e1RM noch Volumen', (name) => {
  expect(history(name, [[20, 5]])).toEqual([]);
});

test('eine Übung in zwei Blöcken derselben Einheit wird zusammengefasst', () => {
  const day = workout('2026-01-05', { Rudern: [[50, 10]] });
  day.blocks.push(...workout('2026-01-05', { Rudern: [[50, 8]] }).blocks);
  expect(sessionsByExercise([day]).get('Rudern')).toMatchObject([{ sets: [{ reps: 10 }, { reps: 8 }] }]);
});

test('eine Einheit nur mit Warm-ups erscheint nicht im Verlauf', () => {
  expect(sessionsByExercise([workout('2026-01-05', { Rudern: [[20, 10, 'warmup']] })]).size).toBe(0);
});
