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

test('nur Adduktoren und Cardio haben keinen Zielmuskel', () => {
  expect(CATALOG.filter(([, , primary]) => primary.length === 0).map(([names]) => names[0])).toEqual(['Hip Adduction', 'Running']);
});

// Fehler aus dem Abgleich mit free-exercise-db (PLAN.md, Abschnitt 4)
test.each([
  ['Hip Adduction (Machine)', [], []],
  ['Adduktoren (Maschine)', [], []],
  ['Hip Abduction (Machine)', ['glutes'], []],
  ['Diamond Push Up', ['triceps'], ['chest', 'shoulders']],
  ['Push Up - Close Grip', ['triceps'], ['chest', 'shoulders']],
  ['Push Up', ['chest'], ['triceps', 'shoulders']],
  ['Glute Bridge', ['glutes'], ['hamstrings']],
  ['Pullover (Dumbbell)', ['chest'], ['back', 'triceps']],
  ['Pullover (Machine)', ['back'], ['chest', 'triceps']],
  ['Standing Cable Glute Kickbacks', ['glutes'], ['hamstrings']],
])('%s trainiert %j, hilft mit %j', (name, primary, secondary) => {
  expect(describeExercise(name).muscles).toEqual({ primary, secondary });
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
