import { expect, test } from 'vitest';
import { formatWeight, LB_IN_KG } from './units';

test('Tests laufen nicht in UTC', () => {
  expect(new Date(2026, 0, 1).getTimezoneOffset()).toBe(300);
});

test('225 lbs sind 225 × 0,45359237 = 102,05828325 kg und werden wieder als 225 lbs angezeigt', () => {
  expect(225 * LB_IN_KG).toBeCloseTo(102.05828325, 8);
  expect(formatWeight(225 * LB_IN_KG, 'lbs')).toBe('225 lbs');
});

test('Gewichte haben ein Dezimalkomma und einen Tausenderpunkt', () => {
  expect(formatWeight(1640.25, 'kg')).toBe('1.640,3 kg');
  expect(formatWeight(72.5, 'kg')).toBe('72,5 kg');
});
