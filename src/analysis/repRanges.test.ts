import { expect, test } from 'vitest';
import { repRanges } from './repRanges';
import { workout } from './testing';

test('5, 8, 9, 12, 15 und 16 Wiederholungen: 2, 3 und 1 von 6 Sätzen, also 33,3 %, 50 % und 16,7 %', () => {
  const day = workout('2026-01-05', { A: [[50, 5], [50, 8], [50, 9]], B: [[50, 12], [50, 15], [50, 16]] });
  const ranges = repRanges([day]);
  expect(ranges.map(({ label, sets }) => [label, sets])).toEqual([['1 bis 8', 2], ['9 bis 15', 3], ['über 15', 1]]);
  expect(ranges.map(({ share }) => Math.round(share * 1000) / 10)).toEqual([33.3, 50, 16.7]);
});

test('nur die gewählte Übung', () => {
  const day = workout('2026-01-05', { A: [[50, 5]], B: [[50, 12], [50, 12]] });
  expect(repRanges([day], 'B').map(({ sets }) => sets)).toEqual([0, 2, 0]);
});

test('Warm-ups, Drop-Sets und Halteübungen zählen nicht, Bodyweight schon', () => {
  const day = workout('2026-01-05', { A: [[20, 20, 'warmup'], [50, 8], [30, 20, 'drop']], Plank: [[null, null]], 'Pull Up': [[null, 10]] });
  expect(repRanges([day]).map(({ sets }) => sets)).toEqual([1, 1, 0]);
});

test('ohne Arbeitssätze leer', () => {
  expect(repRanges([workout('2026-01-05', { Plank: [[null, null]] })])).toEqual([]);
});
