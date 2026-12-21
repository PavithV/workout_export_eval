import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { importFile } from './parsers';
import { csvFile, hevyCsv } from './testing';

test('liest Einheiten, Übungen und Sätze aus einem Hevy-Export', async () => {
  const { workouts, issues, unit } = await importFile(csvFile(readFileSync('tests/fixtures/hevy-basic.csv', 'utf8')));

  expect(issues).toEqual([]);
  expect(unit).toBe('kg');
  expect(workouts.map(({ title, start, durationMin }) => ({ title, start, durationMin }))).toEqual([
    // 23:30 bis 00:20 über Mitternacht = 30 + 20 Minuten
    { title: 'Beispiel A', start: '2026-01-12T23:30', durationMin: 50 },
    { title: 'Beispiel B', start: '2026-01-14T18:00', durationMin: 60 },
  ]);
  expect(workouts[0]?.blocks).toHaveLength(1);
  expect(workouts[0]?.blocks[0]?.sets.map((set) => [set.type, set.weightKg, set.reps])).toEqual([
    ['warmup', 40, 10],
    ['normal', 100, 5],
    ['normal', 100, 5],
    ['normal', 80, 8],
  ]);
});

test('Spalten werden nach Namen gelesen, nicht nach Position', async () => {
  const csv = 'reps,weight_kg,set_type,exercise_title,start_time,title\n5,100,normal,Squat (Barbell),"3 Feb 2026, 07:05",Beine';
  const { workouts } = await importFile(csvFile(csv));
  expect(workouts).toEqual([
    {
      title: 'Beine',
      start: '2026-02-03T07:05',
      durationMin: null,
      blocks: [
        {
          name: 'Squat (Barbell)',
          supersetId: null,
          sets: [{ type: 'normal', weightKg: 100, reps: 5, distanceM: null, durationS: null, rpe: null }],
        },
      ],
    },
  ]);
});

test.each([
  ['leere Datei', '', 'no-workouts'],
  ['nur Leerzeilen', '\r\n\r\n', 'no-workouts'],
  ['nur Header', hevyCsv([]), 'no-workouts'],
  ['anderes CSV', 'name,preis\nApfel,2', 'unsupported'],
  ['Hevy-Körpermaße', 'date,weight_kg,fat_percent,neck_cm\n"1 Jan 2026, 10:00",80,15,40', 'unsupported'],
  ['Binärdaten', '\u0089PNG\r\n\u001a\n\u0000\u0000\u0000', 'unsupported'],
])('%s wird abgelehnt', async (_, content, code) => {
  await expect(importFile(csvFile(content))).rejects.toMatchObject({ code });
});

test('eine fehlende Pflichtspalte wird beim Namen genannt', async () => {
  await expect(importFile(csvFile(hevyCsv([{}], { reps: 'anzahl' })))).rejects.toMatchObject({
    code: 'missing-column',
    detail: 'reps',
  });
});

test('Dateien über 50 MB werden vor dem Lesen abgelehnt', async () => {
  const file = csvFile('');
  Object.defineProperty(file, 'size', { value: 50 * 1024 * 1024 + 1 });
  await expect(importFile(file)).rejects.toMatchObject({ code: 'too-large' });
});
