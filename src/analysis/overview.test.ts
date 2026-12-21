import { expect, test } from 'vitest';
import type { Workout } from '@/domain/types';
import { median, overview, weeklyTotals } from './overview';
import { repeat, workout } from './testing';
import { comparePeriods, listWeeks, weekStart } from './weeks';

const sets = (day: string, count: number, minutes: number | null = 60): Workout =>
  workout(day, { Übung: repeat(count, [50, 10]) }, minutes);

test.each([
  ['Mittwoch, 31.12.2025 gehört zur Woche ab 29.12.', '2025-12-31T10:00', '2025-12-29'],
  ['Freitag, 01.01.2027 gehört zur Woche ab 28.12.', '2027-01-01T10:00', '2026-12-28'],
  ['Sonntag gehört zur Woche davor', '2026-01-11T23:59', '2026-01-05'],
  ['Montag beginnt die Woche', '2026-01-12T00:00', '2026-01-12'],
])('%s', (_, date, expected) => {
  expect(weekStart(date)).toBe(expected);
});

test('Wochen ohne Training bleiben mit 0 in der Liste, auch über die Zeitumstellung', () => {
  expect(weeklyTotals([sets('2026-03-04', 3), sets('2026-03-18', 2), sets('2026-03-19', 4)])).toEqual([
    { week: '2026-03-02', workouts: 1, sets: 3 },
    { week: '2026-03-09', workouts: 0, sets: 0 },
    { week: '2026-03-16', workouts: 2, sets: 6 },
  ]);
});

test('die Woche des letzten Trainings läuft noch, außer es war Sonntag', () => {
  const start = sets('2026-01-05', 1);
  expect(comparePeriods([start, sets('2026-01-17', 1)]).recent).toEqual(['2026-01-05']);
  expect(comparePeriods([start, sets('2026-01-18', 1)]).recent).toEqual(['2026-01-05', '2026-01-12']);
});

test('Schnitt der letzten vier Wochen mit 12, 10, 0 und 14 Sätzen: 36 / 4 = 9', () => {
  const result = overview([
    sets('2026-01-05', 12, 50),
    sets('2026-01-12', 10, 60),
    // Woche ab 19.01. ohne Training
    sets('2026-01-26', 14, 240),
    sets('2026-02-02', 99, 5), // laufende Woche zählt nicht
  ]);
  // Einheiten: 3 / 4 = 0,75. Median von 50, 60, 240 = 60 (der Durchschnitt wäre 116,7)
  expect(result.recent).toEqual({ weeks: 4, workoutsPerWeek: 0.75, setsPerWeek: 9, medianMinutes: 60 });
  expect(result.previous).toBeNull();
});

test('ab acht abgeschlossenen Wochen gibt es den Vergleich mit den vier davor', () => {
  const mondays = ['2026-01-05', '2026-01-12', '2026-01-19', '2026-01-26', '2026-02-02', '2026-02-09', '2026-02-16', '2026-02-23', '2026-03-02'];
  const result = overview(mondays.map((day, i) => sets(day, i < 4 ? 8 : 10)));
  expect(result.previous?.setsPerWeek).toBe(8);
  expect(result.recent?.setsPerWeek).toBe(10);
});

test('eine einzige Woche reicht nicht für einen Schnitt', () => {
  expect(overview([sets('2026-01-05', 5)])).toEqual({ recent: null, previous: null });
});

test('ohne Zeiten gibt es keinen Median, bei gerader Anzahl zählt die Mitte: (50 + 70) / 2 = 60', () => {
  expect(median([])).toBeNull();
  expect(median([70, 50])).toBe(60);
  expect(median([9])).toBe(9);
});

test('keine Trainings, keine Wochen', () => {
  expect(listWeeks([])).toEqual([]);
});
