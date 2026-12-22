import { expect, test } from 'vitest';
import { describeExercise } from '@/domain/exercises';
import type { Workout } from '@/domain/types';
import { daysInMonth, isRunning, listPeriods, periodReport, previousPeriod, workoutsByMonth } from './periodReport';
import { latestRecords } from './records';
import { sessionsByExercise } from './strength';
import { repeat, workout } from './testing';

const report = (workouts: Workout[], period: string, countSecondary = true) =>
  periodReport(workouts, latestRecords(sessionsByExercise(workouts), ['weight', 'reps'], Infinity), period, (name) => describeExercise(name).muscles, countSecondary);

const SQUAT = 'Squat (Barbell)';
const BENCH = 'Bench Press (Barbell)';
const WORKOUTS = [
  workout('2026-01-01', { [SQUAT]: repeat(3, [100, 5]) }, 50),
  workout('2026-01-15', { [SQUAT]: repeat(2, [100, 5]) }, 70),
  workout('2026-02-03', { [SQUAT]: repeat(4, [110, 5]) }, 60),
  workout('2026-02-20', { [SQUAT]: repeat(4, [120, 5]), [BENCH]: repeat(2, [60, 5]) }, 80),
  workout('2026-03-10', { [BENCH]: [[70, 5]] }, 40),
];

test('Februar gegen Januar: 2 Einheiten, 4 + 6 = 10 gegen 3 + 2 = 5 Sätze, Median 70 gegen 60 min, 2 gegen 0 Rekorde', () => {
  const { current, previous, running } = report(WORKOUTS, '2026-02');
  // Rekorde: Kniebeuge 110 und 120 kg. Das erste Bankdrücken ist nur der Ausgangswert.
  expect(current).toEqual({ workouts: 2, sets: 10, medianMinutes: 70, records: 2 });
  expect(previous).toEqual({ workouts: 2, sets: 5, medianMinutes: 60, records: 0 });
  expect(running).toBe(false);
});

test('mehrere Rekorde einer Übung werden zu einer Steigerung: Kniebeuge im Februar von 100 auf 120 kg', () => {
  expect(report(WORKOUTS, '2026-02').improvements).toMatchObject([{ exercise: SQUAT, previous: 100, value: 120, start: '2026-02-20T10:00' }]);
});

test('Übungen und Muskeln nach Sätzen: Kniebeuge 8, Bankdrücken 2, Hilfsmuskeln halb', () => {
  const february = report(WORKOUTS, '2026-02');
  expect(february.exercises).toEqual([{ exercise: SQUAT, sets: 8 }, { exercise: BENCH, sets: 2 }]);
  // Gesäß 8 × 0,5 = 4, Schultern und Trizeps je 2 × 0,5 = 1
  expect(february.muscles).toEqual([
    { muscle: 'quads', sets: 8 },
    { muscle: 'glutes', sets: 4 },
    { muscle: 'chest', sets: 2 },
    { muscle: 'shoulders', sets: 1 },
    { muscle: 'triceps', sets: 1 },
  ]);
  expect(report(WORKOUTS, '2026-02', false).muscles).toEqual([{ muscle: 'quads', sets: 8 }, { muscle: 'chest', sets: 2 }]);
});

test('der laufende Zeitraum hat keinen Vergleich', () => {
  const march = report(WORKOUTS, '2026-03');
  expect(march).toMatchObject({ running: true, previous: null, current: { workouts: 1, sets: 1 } });
  expect(march.improvements).toMatchObject([{ exercise: BENCH, previous: 60, value: 70 }]);
});

test('beginnt die Datei erst im Monat davor, gibt es keinen Vergleich', () => {
  expect(report(WORKOUTS.slice(1), '2026-02').previous).toBeNull();
  expect(report(WORKOUTS, '2026-01').previous).toBeNull();
});

test('ein Monat ohne Training zählt im Vergleich als 0', () => {
  const workouts = [workout('2026-01-01', { [SQUAT]: [[100, 5]] }), workout('2026-03-31', { [SQUAT]: [[100, 5]] })];
  expect(report(workouts, '2026-03').previous).toEqual({ workouts: 0, sets: 0, medianMinutes: null, records: 0 });
});

test('Jahre werden wie Monate verglichen', () => {
  const workouts = [
    workout('2024-01-01', { [SQUAT]: repeat(3, [80, 5]) }),
    workout('2025-06-01', { [SQUAT]: repeat(5, [90, 5]) }),
    workout('2025-12-31', { [SQUAT]: repeat(1, [95, 5]) }),
  ];
  const year = report(workouts, '2025');
  expect(year).toMatchObject({ running: false, current: { workouts: 2, sets: 6, records: 2 }, previous: { workouts: 1, sets: 3, records: 0 } });
});

test('die größte relative Steigerung steht oben: 10 auf 12 kg (20 %) vor 100 auf 110 kg (10 %)', () => {
  const workouts = [
    workout('2026-01-01', { [SQUAT]: [[100, 5]], 'Lateral Raise (Dumbbell)': [[10, 12]] }),
    workout('2026-01-31', { [SQUAT]: [[110, 5]], 'Lateral Raise (Dumbbell)': [[12, 12]] }),
  ];
  expect(report(workouts, '2026-01').improvements.map(({ exercise }) => exercise)).toEqual(['Lateral Raise (Dumbbell)', SQUAT]);
});

test('zwei Einheiten am selben Tag sind ein Trainingstag', () => {
  const day = workout('2026-01-05', { [SQUAT]: [[100, 5]] });
  expect(report([day, day, workout('2026-01-07', {})], '2026-01').days).toEqual(['2026-01-05', '2026-01-07']);
});

test('ein Zeitraum läuft, bis am letzten Tag trainiert wurde', () => {
  const until = (day: string) => [workout('2024-01-01', {}), workout(day, {})];
  expect(isRunning(until('2024-02-28'), '2024-02')).toBe(true);
  expect(isRunning(until('2024-02-29'), '2024-02')).toBe(false);
  expect(isRunning(until('2024-02-29'), '2024')).toBe(true);
  expect(isRunning(until('2024-12-31'), '2024')).toBe(false);
  expect(isRunning(until('2024-03-01'), '2024-02')).toBe(false);
});

test('Monatslängen und Zeitraum davor, auch über den Jahreswechsel', () => {
  expect([daysInMonth('2024-02'), daysInMonth('2026-02'), daysInMonth('2026-12')]).toEqual([29, 28, 31]);
  expect([previousPeriod('2026-01'), previousPeriod('2026-12'), previousPeriod('2026')]).toEqual(['2025-12', '2026-11', '2025']);
});

test('Zeiträume mit Training, neueste zuerst', () => {
  const workouts = [workout('2025-11-03', {}), workout('2026-01-05', {}), workout('2026-01-07', {})];
  expect(listPeriods(workouts)).toEqual({ years: ['2026', '2025'], months: ['2026-01', '2025-11'] });
});

test('Einheiten je Monat: Pausen sind 0, außerhalb der Datei steht nichts', () => {
  const workouts = [workout('2025-10-03', {}), workout('2025-12-05', {}), workout('2026-01-07', {}), workout('2026-01-08', {})];
  expect(workoutsByMonth(workouts, '2025')).toEqual([
    { month: '2025-10', workouts: 1 },
    { month: '2025-11', workouts: 0 },
    { month: '2025-12', workouts: 1 },
  ]);
  expect(workoutsByMonth(workouts, '2026')).toEqual([{ month: '2026-01', workouts: 2 }]);
});
