import { expect, test } from 'vitest';
import { formatWeight, lbsToKg } from './units';

test('Tests laufen nicht in UTC', () => {
  expect(new Date(2026, 0, 1).getTimezoneOffset()).toBe(300);
});

test('225 lbs sind 225 × 0,45359237 = 102,05828325 kg und werden wieder als 225 lbs angezeigt', () => {
  expect(lbsToKg(225)).toBeCloseTo(102.05828325, 8);
  expect(formatWeight(lbsToKg(225), 'lbs')).toBe('225 lbs');
});

test('Gewichte haben ein Dezimalkomma und einen Tausenderpunkt', () => {
  expect(formatWeight(1640.25, 'kg')).toBe('1.640,3 kg');
  expect(formatWeight(72.5, 'kg')).toBe('72,5 kg');
});
