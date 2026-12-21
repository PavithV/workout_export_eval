import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import type { WorkoutSet } from '@/domain/types';
import { importFile } from './parsers';
import { csvFile, hevyCsv, type HevyRow } from './testing';

const load = (rows: HevyRow[]) => importFile(csvFile(hevyCsv(rows)));

async function firstSet(row: HevyRow): Promise<WorkoutSet | undefined> {
  return (await load([row])).workouts[0]?.blocks[0]?.sets[0];
}

test('jede defekte Zeile wird einzeln gemeldet, der Rest bleibt', async () => {
  const { workouts, issues } = await importFile(csvFile(readFileSync('tests/fixtures/hevy-broken-rows.csv', 'utf8')));
  expect(issues.map(({ line, code }) => [line, code])).toEqual([
    [3, 'date'],
    [4, 'number'],
    [5, 'empty-set'],
    [6, 'rpe'],
    [7, 'broken-row'],
  ]);
  expect(workouts[0]?.blocks[0]?.sets.map((set) => set.rpe)).toEqual([8, null]);
});

test('sind alle Zeilen defekt, nennt der Fehler die Gründe', async () => {
  await expect(load([{ start_time: 'gestern' }])).rejects.toMatchObject({
    code: 'no-workouts',
    issues: [{ line: 2, code: 'date', value: 'gestern' }],
  });
});

test.each<[string, HevyRow, Partial<WorkoutSet>]>([
  ['Bodyweight ohne Gewicht', { weight_kg: '', reps: '12' }, { weightKg: null, reps: 12 }],
  ['0 zählt wie leer', { weight_kg: '0', reps: '12', duration_seconds: '0' }, { weightKg: null, durationS: null }],
  ['Cardio mit Distanz und Dauer', { weight_kg: '', reps: '', distance_km: '5.25', duration_seconds: '1800' }, { reps: null, distanceM: 5250, durationS: 1800 }],
  ['Dezimalkomma', { weight_kg: '72,5' }, { weightKg: 72.5 }],
  ['warmup', { set_type: 'warmup' }, { type: 'warmup' }],
  ['dropset', { set_type: 'dropset' }, { type: 'drop' }],
  ['drop_set', { set_type: 'drop_set' }, { type: 'drop' }],
  ['failure', { set_type: 'failure' }, { type: 'failure' }],
])('%s', async (_, row, expected) => {
  expect(await firstSet(row)).toMatchObject(expected);
});

test('ein unbekannter Satztyp zählt als normal und wird gemeldet', async () => {
  const { workouts, issues } = await load([{ set_type: 'myorep' }]);
  expect(workouts[0]?.blocks[0]?.sets[0]?.type).toBe('normal');
  expect(issues).toEqual([{ line: 2, code: 'set-type', value: 'myorep' }]);
});

test.each([
  ['halbe Wiederholungen', { reps: '5.5' }],
  ['Text als Gewicht', { weight_kg: 'schwer' }],
  ['unendlich', { weight_kg: 'Infinity' }],
])('%s: Zeile wird übersprungen und gemeldet', async (_, row) => {
  const { workouts, issues } = await load([{}, { ...row, set_index: '1' }]);
  expect(workouts[0]?.blocks[0]?.sets).toHaveLength(1);
  expect(issues).toMatchObject([{ line: 3, code: 'number' }]);
});

test.each([
  ['Ende fehlt', ''],
  ['Ende unlesbar', '???'],
  ['Ende vor Start', '12 Jan 2026, 09:00'],
])('%s: Einheit bleibt, Dauer fehlt', async (_, end_time) => {
  const { workouts } = await load([{ end_time }]);
  expect(workouts).toMatchObject([{ start: '2026-01-12T10:00', durationMin: null }]);
});

test('Supersets trennen Blöcke und verlieren keine Sätze', async () => {
  const { workouts } = await load([
    { exercise_title: 'A', superset_id: '0', set_index: '0' },
    { exercise_title: 'A', superset_id: '0', set_index: '1' },
    { exercise_title: 'B', superset_id: '0', set_index: '0' },
  ]);
  expect(workouts[0]?.blocks.map((block) => [block.name, block.supersetId, block.sets.length])).toEqual([
    ['A', '0', 2],
    ['B', '0', 1],
  ]);
});

test('dieselbe Übung zweimal hintereinander ergibt zwei Blöcke', async () => {
  const { workouts } = await load([{ set_index: '0' }, { set_index: '1' }, { set_index: '0' }]);
  expect(workouts[0]?.blocks.map((block) => block.sets.length)).toEqual([2, 1]);
});

test('zwei Einheiten mit gleichem Titel und Start bleiben getrennt', async () => {
  const { workouts } = await load([{ end_time: '12 Jan 2026, 10:30' }, { end_time: '12 Jan 2026, 11:00' }]);
  expect(workouts.map((workout) => workout.durationMin)).toEqual([30, 60]);
});

test('BOM, gemischte Zeilenenden, Umbrüche, Umlaute, Emoji und HTML werden als Text gelesen', async () => {
  const csv = hevyCsv([
    { title: 'Drücken 💪', exercise_notes: 'Zeile 1\r\nZeile 2' },
    { title: 'Drücken 💪', exercise_title: '<img src=x onerror=alert(1)>' },
    { title: 'Drücken 💪', exercise_title: '__proto__' },
    { title: 'Drücken 💪', reps: 'x' },
  ]).replace(/\r\n("Drücken 💪","12 Jan 2026, 10:00","12 Jan 2026, 11:00","","<img)/, '\n$1');
  const { workouts, issues } = await importFile(csvFile(`\uFEFF${csv}`));
  expect(workouts[0]?.title).toBe('Drücken 💪');
  expect(workouts[0]?.blocks.map((block) => block.name)).toEqual([
    'Bench Press (Barbell)',
    '<img src=x onerror=alert(1)>',
    '__proto__',
  ]);
  // Header 1, Zeile mit Umbruch 2–3, dann 4, 5, 6
  expect(issues).toEqual([{ line: 6, code: 'number', value: 'x' }]);
});

test('Semikolon als Trennzeichen, wie es Excel speichert', async () => {
  const { workouts } = await importFile(csvFile(hevyCsv([{ weight_kg: '72,5' }]).replaceAll('","', '";"')));
  expect(workouts[0]?.blocks[0]?.sets[0]?.weightKg).toBe(72.5);
});

test('Dateien über mehrere Lesestücke behalten jede Zeile und melden Fortschritt', async () => {
  const rows = Array.from({ length: 20_000 }, (_, i) => ({ set_index: String(i) }));
  const progress: number[] = [];
  const { workouts, issues } = await importFile(csvFile(hevyCsv(rows)), (fraction) => progress.push(fraction));
  expect(issues).toEqual([]);
  expect(workouts[0]?.blocks[0]?.sets).toHaveLength(20_000);
  expect(progress.length).toBeGreaterThan(1);
  expect(progress.at(-1)).toBe(1);
  expect(progress).toEqual([...progress].sort((a, b) => a - b));
});

test('lbs und Meilen werden unabhängig voneinander umgerechnet', async () => {
  const row = { weight_kg: '225', distance_km: '2' };
  const lbs = await importFile(csvFile(hevyCsv([row], { weight_kg: 'weight_lbs' })));
  // 225 × 0,45359237 = 102,05828325 kg, die Distanz bleibt 2 km
  expect(lbs.unit).toBe('lbs');
  expect(lbs.workouts[0]?.blocks[0]?.sets[0]?.weightKg).toBeCloseTo(102.05828325, 8);
  expect(lbs.workouts[0]?.blocks[0]?.sets[0]?.distanceM).toBe(2000);

  const miles = await importFile(csvFile(hevyCsv([row], { distance_km: 'distance_miles' })));
  // 2 × 1609,344 m = 3218,688 m
  expect(miles.unit).toBe('kg');
  expect(miles.workouts[0]?.blocks[0]?.sets[0]).toMatchObject({ weightKg: 225, distanceM: 3218.688 });
});

test('ohne Gewichtsspalte wird sie als fehlend genannt', async () => {
  await expect(importFile(csvFile(hevyCsv([{}], { weight_kg: 'gewicht' })))).rejects.toMatchObject({
    code: 'missing-column',
    detail: 'weight_kg',
  });
});
