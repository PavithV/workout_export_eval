import { expect, test } from 'vitest';
import { LB_IN_KG } from '@/domain/units';
import { latestRecords, recordsFor } from './records';
import { sessionsByExercise } from './strength';
import { workout } from './testing';

type Sets = Parameters<typeof workout>[1][string];

function records(exercise: string, ...sessions: Sets[]) {
  const workouts = sessions.map((sets, i) => workout(`2026-01-0${i + 1}`, { [exercise]: sets }));
  const { current, events } = recordsFor(exercise, sessionsByExercise(workouts).get(exercise) ?? []);
  return {
    current: Object.fromEntries(current.map(({ kind, value, start }) => [kind, [value, start.slice(8, 10)]])),
    events: events.map(({ kind, value, previous, start }) => [start.slice(8, 10), kind, previous, value]),
  };
}

test('Gewicht, e1RM und Satzvolumen sind getrennte Rekorde', () => {
  // Tag 1: 100 × 5: e1RM 3600/32 = 112,5; Volumen 500
  // Tag 2: 90 × 10: e1RM 3240/27 = 120; Volumen 900; Gewicht kein Rekord
  // Tag 3: 105 × 1: e1RM 105; Volumen 105; Gewicht Rekord
  expect(records('Squat (Barbell)', [[100, 5]], [[90, 10]], [[105, 1]])).toEqual({
    current: { weight: [105, '03'], oneRepMax: [120, '02'], setVolume: [900, '02'] },
    events: [
      ['02', 'oneRepMax', 112.5, 120],
      ['02', 'setVolume', 500, 900],
      ['03', 'weight', 100, 105],
    ],
  });
});

test('der erste Wert ist kein Rekord, Gleichstand auch nicht, das Datum bleibt das erste', () => {
  expect(records('Squat (Barbell)', [[100, 5]], [[100, 5]])).toEqual({
    current: { weight: [100, '01'], oneRepMax: [112.5, '01'], setVolume: [500, '01'] },
    events: [],
  });
});

test('mehrere Bestwerte in einer Einheit ergeben einen Rekord', () => {
  expect(records('Squat (Barbell)', [[100, 1]], [[105, 1], [110, 1]]).events.filter(([, kind]) => kind === 'weight')).toEqual([
    ['02', 'weight', 100, 110],
  ]);
});

test('Rundungsreste aus lbs sind kein Rekord', () => {
  expect(records('Squat (Barbell)', [[225 * LB_IN_KG, 1]], [[225 * LB_IN_KG + 1e-12, 1]]).events).toEqual([]);
});

test('Warm-ups stellen keinen Rekord auf', () => {
  expect(records('Squat (Barbell)', [[100, 1]], [[200, 1, 'warmup'], [90, 1]]).events).toEqual([]);
});

test('Bodyweight: meiste Wiederholungen, mit Zusatzgewicht das höchste Zusatzgewicht', () => {
  expect(records('Pull Up', [[null, 8]], [[null, 10]], [[5, 6]], [[10, 4]])).toEqual({
    current: { reps: [10, '02'], weight: [10, '04'] },
    events: [
      ['02', 'reps', 8, 10],
      ['04', 'weight', 5, 10],
    ],
  });
});

test('assistierte Übungen haben keinen Gewichtsrekord', () => {
  expect(records('Pull Up (Assisted)', [[20, 8]], [[30, 8]])).toEqual({ current: {}, events: [] });
});

test('neueste Rekorde zuerst, über alle Übungen und auf die Anzahl begrenzt', () => {
  const sessions = sessionsByExercise([
    workout('2026-01-01', { A: [[10, 5]], B: [[10, 5]] }),
    workout('2026-01-02', { A: [[11, 5]] }),
    workout('2026-01-03', { B: [[12, 5]] }),
  ]);
  expect(latestRecords(sessions, ['weight'], 5).map(({ exercise, value }) => [exercise, value])).toEqual([['B', 12], ['A', 11]]);
  expect(latestRecords(sessions, ['weight'], 1)).toHaveLength(1);
});
