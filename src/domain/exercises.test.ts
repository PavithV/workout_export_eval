import { expect, test } from 'vitest';
import { CATALOG, describeExercise } from './exercises';

test('kein Name steht doppelt im Katalog', () => {
  const names = CATALOG.flatMap(([entry]) => entry).map((name) => name.toLowerCase());
  expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
});

test('kein Muskel ist zugleich Ziel- und Hilfsmuskel', () => {
  const overlaps = CATALOG.filter(([, , primary, secondary = []]) => secondary.some((muscle) => primary.includes(muscle)));
  expect(overlaps).toEqual([]);
});

test('nur der Cardio-Eintrag hat keinen Zielmuskel', () => {
  expect(CATALOG.filter(([, , primary]) => primary.length === 0).map(([names]) => names[0])).toEqual(['Running']);
});

test.each([
  ['Bench Press (Barbell)', 'external', ['chest']],
  ['Bankdrücken (Langhantel)', 'external', ['chest']],
  ['Klimmzug', 'bodyweight', ['back']],
  ['Pull Up (Weighted)', 'bodyweight', ['back']],
  ['Pull Up (Assisted)', 'assisted', ['back']],
  ['Back Extension (Weighted Hyperextension)', 'bodyweight', ['back']],
  ['Crunch', 'bodyweight', ['core']],
  ['Crunch (Machine)', 'external', ['core']],
  ['lat pulldown (cable)', 'external', ['back']],
])('%s: %s, %s', (name, load, primary) => {
  expect(describeExercise(name)).toMatchObject({ load, muscles: { primary } });
});

test.each(['Garagen-Rudern', '__proto__', 'constructor', ''])('"%s" ist unbekannt und gilt als externe Last', (name) => {
  expect(describeExercise(name)).toEqual({ load: 'external', muscles: undefined });
});
