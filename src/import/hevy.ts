import type { ImportIssue, SetType, Workout, WorkoutSet } from '@/domain/types';
import { LB_IN_KG, MILE_IN_M } from '@/domain/units';
import type { CsvRow } from './csv';
import { minutesBetween, parseHevyDate } from './dates';
import { ImportError } from './errors';
import type { WorkoutParser } from './parsers';

const REQUIRED = ['title', 'start_time', 'exercise_title', 'set_type', 'reps'];

/** Hevy nennt die Einheit im Spaltennamen, Gewicht und Distanz unabhängig voneinander. */
const WEIGHT_COLUMNS = [
  { column: 'weight_kg', unit: 'kg', factor: 1 },
  { column: 'weight_lbs', unit: 'lbs', factor: LB_IN_KG },
] as const;
const DISTANCE_COLUMNS = [
  { column: 'distance_km', factor: 1000 },
  { column: 'distance_miles', factor: MILE_IN_M },
] as const;

interface Column {
  column: string;
  factor: number;
}

const SET_TYPES: Partial<Record<string, SetType>> = {
  normal: 'normal',
  warmup: 'warmup',
  dropset: 'drop',
  drop_set: 'drop',
  failure: 'failure',
};

/** undefined = unlesbar, null = leer oder 0. */
function parseNumber(text: string): number | null | undefined {
  if (text === '') return null;
  if (!/^\d+([.,]\d+)?$/.test(text)) return undefined;
  const value = Number(text.replace(',', '.'));
  return value === 0 ? null : value;
}

function scale(value: number | null, factor: number): number | null {
  return value === null ? null : value * factor;
}

function parseSet(row: CsvRow, weightIn: Column, distanceIn: Column, issues: ImportIssue[]): WorkoutSet | null {
  const values = [weightIn.column, 'reps', distanceIn.column, 'duration_seconds'].map((column) => ({
    text: row.get(column),
    value: parseNumber(row.get(column)),
  }));
  const invalid = values.find(({ value }, i) => value === undefined || (i === 1 && !Number.isInteger(value ?? 0)));
  if (invalid) {
    issues.push({ line: row.line, code: 'number', value: invalid.text });
    return null;
  }
  const [weight = null, reps = null, distance = null, duration = null] = values.map(({ value }) => value);
  if (weight === null && reps === null && distance === null && duration === null) {
    issues.push({ line: row.line, code: 'empty-set', value: row.get('exercise_title') });
    return null;
  }

  const type = SET_TYPES[row.get('set_type').toLowerCase()];
  if (type === undefined) issues.push({ line: row.line, code: 'set-type', value: row.get('set_type') });

  let rpe = parseNumber(row.get('rpe'));
  if (row.get('rpe') !== '' && (rpe === undefined || rpe === null || rpe < 1 || rpe > 10)) {
    issues.push({ line: row.line, code: 'rpe', value: row.get('rpe') });
    rpe = null;
  }

  return {
    type: type ?? 'normal',
    weightKg: scale(weight, weightIn.factor),
    reps,
    distanceM: scale(distance, distanceIn.factor),
    durationS: duration,
    rpe: rpe ?? null,
  };
}

function parseDuration(start: string, endText: string): number | null {
  const end = parseHevyDate(endText);
  const minutes = end === null ? 0 : minutesBetween(start, end);
  return minutes > 0 ? minutes : null;
}

export const hevyParser: WorkoutParser = {
  id: 'hevy',

  matches: (header) =>
    ['start_time', 'exercise_title', 'set_index', 'set_type'].filter((column) => header.includes(column)).length >= 2,

  parse(header, rows) {
    const missing = REQUIRED.find((column) => !header.includes(column));
    if (missing) throw new ImportError('missing-column', missing);
    const weightIn = WEIGHT_COLUMNS.find(({ column }) => header.includes(column));
    if (!weightIn) throw new ImportError('missing-column', 'weight_kg');
    const distanceIn = DISTANCE_COLUMNS.find(({ column }) => header.includes(column)) ?? DISTANCE_COLUMNS[0];

    const issues: ImportIssue[] = [];
    const workouts: Workout[] = [];
    let workoutKey = '';
    let blockKey = '';
    let lastIndex = -1;
    // Alle Sätze einer Einheit haben dieselbe Startzeit, bei großen Dateien lohnt das Merken.
    let startText: string | null = null;
    let start: string | null = null;

    for (const row of rows) {
      const name = row.get('exercise_title');
      if (row.get('start_time') !== startText) {
        startText = row.get('start_time');
        start = parseHevyDate(startText);
      }
      if (start === null) {
        issues.push({ line: row.line, code: 'date', value: startText });
        continue;
      }
      if (name === '') {
        issues.push({ line: row.line, code: 'exercise', value: '' });
        continue;
      }
      const set = parseSet(row, weightIn, distanceIn, issues);
      if (!set) continue;

      // Titel und Start allein sind nicht eindeutig, zusammenhängende Zeilen schon.
      const nextWorkoutKey = JSON.stringify([row.get('title'), start, row.get('end_time')]);
      if (nextWorkoutKey !== workoutKey) {
        workouts.push({ title: row.get('title'), start, durationMin: parseDuration(start, row.get('end_time')), blocks: [] });
        workoutKey = nextWorkoutKey;
        blockKey = '';
      }
      const supersetId = row.get('superset_id') || null;
      const nextBlockKey = JSON.stringify([name, supersetId]);
      const setIndex = row.get('set_index') === '' ? lastIndex + 1 : Number(row.get('set_index'));
      const blocks = workouts.at(-1)?.blocks ?? [];
      if (nextBlockKey !== blockKey || setIndex <= lastIndex) blocks.push({ name, supersetId, sets: [] });
      blockKey = nextBlockKey;
      lastIndex = setIndex;
      blocks.at(-1)?.sets.push(set);
    }

    workouts.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
    return { source: 'hevy', unit: weightIn.unit, workouts, issues };
  },
};
