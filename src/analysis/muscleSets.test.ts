import { expect, test } from 'vitest';
import { describeExercise } from '@/domain/exercises';
import type { Workout } from '@/domain/types';
import { muscleSets } from './muscleSets';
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
  expect(muscles.every((entry) => entry.perWeek === null)).toBe(true);
  expect(muscles.find((entry) => entry.muscle === 'quads')?.weeks).toEqual([{ week: '2026-01-05', value: 1 }]);
});
