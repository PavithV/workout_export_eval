import { expect, test } from 'vitest';
import { formatNumber } from './numbers';
import { fromKg, LB_IN_KG } from './units';

test('Tests laufen nicht in UTC', () => {
  expect(new Date(2026, 0, 1).getTimezoneOffset()).toBe(300);
});

test('225 lbs sind 225 × 0,45359237 = 102,05828325 kg und werden wieder als 225 lbs angezeigt', () => {
  expect(225 * LB_IN_KG).toBeCloseTo(102.05828325, 8);
  expect(formatNumber(fromKg(225 * LB_IN_KG, 'lbs'))).toBe('225');
});

test('Zahlen haben ein Dezimalkomma und einen Tausenderpunkt', () => {
  expect(formatNumber(1640.25)).toBe('1.640,3');
  expect(formatNumber(72.5)).toBe('72,5');
});
