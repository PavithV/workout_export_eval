import { expect, test } from 'vitest';
import { loadAssignments, saveAssignments, targetsFor, type Assignments } from './assignments';

function memoryStorage(initial?: string): Storage {
  let value = initial ?? null;
  return {
    getItem: () => value,
    setItem: (_: string, next: string) => {
      value = next;
    },
  } as unknown as Storage;
}

const blocked = (): Storage => {
  throw new DOMException('blocked', 'SecurityError');
};

test('gespeicherte Zuordnungen kommen unverändert zurück', () => {
  const storage = memoryStorage();
  const assignments: Assignments = new Map([
    ['Garagen-Rudern', 'back'],
    ['__proto__', 'none'],
  ]);
  expect(saveAssignments(assignments, () => storage)).toBe(true);
  expect(loadAssignments(() => storage)).toEqual(assignments);
});

test.each([['kein JSON', '{'], ['falsche Form', '{"a":1}'], ['nichts gespeichert', undefined]])('%s ergibt keine Zuordnungen', (_, content) => {
  expect(loadAssignments(() => memoryStorage(content)).size).toBe(0);
});

test('unbekannte Muskeln werden einzeln verworfen', () => {
  const storage = memoryStorage('[["A","back"],["B","flügel"],["C","constructor"],"D"]');
  expect([...loadAssignments(() => storage)]).toEqual([['A', 'back']]);
});

test('gesperrter Speicher wirft keinen Fehler', () => {
  expect(loadAssignments(blocked).size).toBe(0);
  expect(saveAssignments(new Map(), blocked)).toBe(false);
});

test('eigene Zuordnung geht vor Katalog, "none" zählt für keinen Muskel', () => {
  expect(targetsFor('Bench Press (Barbell)', new Map())).toEqual({ primary: ['chest'], secondary: ['triceps', 'shoulders'] });
  expect(targetsFor('Bench Press (Barbell)', new Map([['Bench Press (Barbell)', 'triceps']]))).toEqual({ primary: ['triceps'], secondary: [] });
  expect(targetsFor('Schlafen', new Map([['Schlafen', 'none']]))).toEqual({ primary: [], secondary: [] });
  expect(targetsFor('Schlafen', new Map())).toBeUndefined();
});
