import { expect, test } from 'vitest';
import { describeExercise } from '@/domain/exercises';
import type { Workout } from '@/domain/types';
import { muscleSets, setLevel } from './muscleSets';
import { repeat, workout } from './testing';

const report = (workouts: Workout[]) => muscleSets(workouts, (name) => describeExercise(name).muscles);
const perWeek = (workouts: Workout[]) =>
  Object.fromEntries(report(workouts).muscles.flatMap((entry) => (entry.perWeek ? [[entry.muscle, entry.perWeek]] : [])));

// Sonntag, damit die Woche als abgeschlossen gilt
const SUNDAY = '2026-01-11';

test('3× Bankdrücken und 2× Trizepsdrücken: Brust 3, Trizeps 3 × 0,5 + 2 = 3,5, Schultern 1,5', () => {
  const day = workout(SUNDAY, { 'Bench Press (Barbell)': repeat(3, [80, 8]), 'Triceps Pushdown': repeat(2, [30, 12]) });
  expect(perWeek([day])).toEqual({ chest: 3, triceps: 3.5, shoulders: 1.5 });
});

test('ohne Hilfsmuskeln: 3× Bankdrücken und 2× Trizepsdrücken ergeben Brust 3 und Trizeps nur 2', () => {
  const day = workout(SUNDAY, { 'Bench Press (Barbell)': repeat(3, [80, 8]), 'Triceps Pushdown': repeat(2, [30, 12]) });
  const { muscles, unassigned } = muscleSets([day], (name) => describeExercise(name).muscles, false);
  expect(muscles.filter(({ perWeek }) => perWeek).map(({ muscle, perWeek }) => [muscle, perWeek])).toEqual([['chest', 3], ['triceps', 2]]);
  expect(unassigned).toEqual([]);
});

test('Warm-ups zählen nicht, ein Satz mit zwei Drop-Sets zählt einmal', () => {
  const day = workout(SUNDAY, { 'Leg Extension (Machine)': [[20, 15, 'warmup'], [50, 10], [40, 8, 'drop'], [30, 8, 'drop']] });
  expect(perWeek([day])).toEqual({ quads: 1 });
});

test('Schnitt über vier Wochen mit 12, 10, 0 und 14 Sätzen: 36 / 4 = 9, die laufende Woche fehlt', () => {
  const legs = (day: string, count: number) => workout(day, { 'Leg Extension (Machine)': repeat(count, [50, 10]) });
  const workouts = [legs('2026-01-05', 12), legs('2026-01-12', 10), legs('2026-01-26', 14), legs('2026-02-02', 50)];
  expect(perWeek(workouts)).toEqual({ quads: 9 });
  expect(report(workouts).muscles[0]?.weeks.map((week) => week.value)).toEqual([12, 10, 0, 14, 50]);
});

test('Tage pro Woche: Montag und zweimal Donnerstag, dann nur Sonntag ergeben (2 + 1) / 2 = 1,5', () => {
  const bench = { 'Bench Press (Barbell)': repeat(3, [80, 8]) };
  const workouts = [workout('2026-01-05', bench), workout('2026-01-08', bench), workout('2026-01-08', bench), workout('2026-01-18', bench)];
  const days = (countSecondary: boolean) =>
    Object.fromEntries(
      muscleSets(workouts, (name) => describeExercise(name).muscles, countSecondary).muscles.flatMap(({ muscle, daysPerWeek }) =>
        daysPerWeek ? [[muscle, daysPerWeek]] : [],
      ),
    );
  expect(days(true)).toEqual({ chest: 1.5, triceps: 1.5, shoulders: 1.5 });
  expect(days(false)).toEqual({ chest: 1.5 });
});

test('Verteilung: 3, 3,5 und 1,5 von zusammen 8 Sätzen sind 37,5 %, 43,75 % und 18,75 %', () => {
  const day = workout(SUNDAY, { 'Bench Press (Barbell)': repeat(3, [80, 8]), 'Triceps Pushdown': repeat(2, [30, 12]) });
  const shares = report([day]).muscles.flatMap(({ muscle, share }) => (share ? [[muscle, share]] : []));
  expect(Object.fromEntries(shares)).toEqual({ chest: 0.375, triceps: 0.4375, shoulders: 0.1875 });
});

test('ohne einen einzigen Muskelsatz ist jeder Anteil 0 statt NaN', () => {
  expect(report([workout(SUNDAY, { 'Garagen-Rudern': [[50, 10]] })]).muscles.every(({ share }) => share === 0)).toBe(true);
});

test.each([
  [0, 0],
  [0.5, 1],
  [5.9, 1],
  [6, 2],
  [11.9, 2],
  [12, 3],
  [20, 3],
  [20.1, 4],
])('%d Sätze pro Woche sind Farbstufe %d', (perWeek, level) => {
  expect(setLevel(perWeek)).toBe(level);
});

test('Halteübungen zählen für den Rumpf, Cardio für keinen Muskel', () => {
  const day = workout(SUNDAY, { Plank: [[null, null]], 'Treadmill': [[null, null]] });
  for (const block of day.blocks) for (const set of block.sets) set.durationS = 60;
  expect(perWeek([day])).toEqual({ core: 1 });
  expect(report([day]).unassigned).toEqual([]);
});

test('unbekannte Übungen werden mit ihrer Satzzahl genannt, meiste zuerst', () => {
  const workouts = [
    workout('2026-01-05', { 'Garagen-Rudern': repeat(2, [50, 10]), Schlittenschieben: [[80, 10]] }),
    workout(SUNDAY, { 'Garagen-Rudern': repeat(3, [50, 10]) }),
  ];
  expect(report(workouts).unassigned).toEqual([
    { exercise: 'Garagen-Rudern', sets: 5 },
    { exercise: 'Schlittenschieben', sets: 1 },
  ]);
});

test('ohne abgeschlossene Woche gibt es keinen Schnitt, aber den Wochenverlauf', () => {
  const { muscles, averagedWeeks } = report([workout('2026-01-05', { 'Leg Extension (Machine)': [[50, 10]] })]);
  expect(averagedWeeks).toBe(0);
  expect(muscles.every((entry) => entry.perWeek === null && entry.daysPerWeek === null && entry.share === null)).toBe(true);
  expect(muscles.find((entry) => entry.muscle === 'quads')?.weeks).toEqual([{ week: '2026-01-05', value: 1 }]);
});
