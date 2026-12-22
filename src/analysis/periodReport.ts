import type { Muscle, MuscleTargets } from '@/domain/exercises';
import { workingSets } from '@/domain/sets';
import type { Workout } from '@/domain/types';
import { muscleSets } from './muscleSets';
import { countSets, median } from './overview';
import type { RecordEvent } from './records';

const TOP = 5;

export interface PeriodTotals {
  workouts: number;
  sets: number;
  medianMinutes: number | null;
  records: number;
}

export interface PeriodReport {
  current: PeriodTotals;
  /** Der Monat oder das Jahr davor, null ohne fairen Vergleich. */
  previous: PeriodTotals | null;
  running: boolean;
  /** Tage mit Training als 'YYYY-MM-DD', aufsteigend und ohne Doppelte. */
  days: string[];
  /** Je Übung vom Stand vor dem Zeitraum bis zum letzten Rekord darin, größte relative Steigerung zuerst. */
  improvements: RecordEvent[];
  muscles: { muscle: Muscle; sets: number }[];
  exercises: { exercise: string; sets: number }[];
}

/** Zeiträume sind Anfänge des Datums: 'YYYY' ist ein Jahr, 'YYYY-MM' ein Monat. */
const contains = (period: string, start: string) => start.startsWith(`${period}-`);
const isYear = (period: string) => period.length === 4;
const firstDay = (period: string) => (isYear(period) ? `${period}-01-01` : `${period}-01`);

export function daysInMonth(month: string): number {
  // Tag 0 des Folgemonats ist der letzte Tag, Monate zählen in Date ab 0.
  return new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
}

export function previousPeriod(period: string): string {
  const year = Number(period.slice(0, 4));
  if (isYear(period)) return String(year - 1);
  return new Date(Date.UTC(year, Number(period.slice(5, 7)) - 2, 1)).toISOString().slice(0, 7);
}

/** Alle Jahre und Monate mit Training, neueste zuerst. */
export function listPeriods(workouts: Workout[]): { years: string[]; months: string[] } {
  const unique = (length: number) => [...new Set(workouts.map(({ start }) => start.slice(0, length)))].reverse();
  return { years: unique(4), months: unique(7) };
}

/** Wie bei den Wochen: Der Zeitraum des letzten Trainings läuft noch, außer es war an seinem letzten Tag. */
export function isRunning(workouts: Workout[], period: string): boolean {
  const last = workouts.at(-1)?.start ?? '';
  const lastDay = isYear(period) ? `${period}-12-31` : `${period}-${String(daysInMonth(period))}`;
  return contains(period, last) && last.slice(0, 10) !== lastDay;
}

/** Einheiten je Monat eines Jahres, auch Monate ohne Training, aber nur vom ersten bis zum letzten Training der Datei. */
export function workoutsByMonth(workouts: Workout[], year: string): { month: string; workouts: number }[] {
  const first = workouts[0]?.start.slice(0, 7) ?? '';
  const last = workouts.at(-1)?.start.slice(0, 7) ?? '';
  return Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`)
    .filter((month) => month >= first && month <= last)
    .map((month) => ({ month, workouts: workouts.filter(({ start }) => contains(month, start)).length }));
}

function totals(workouts: Workout[], events: RecordEvent[], period: string): PeriodTotals {
  const inPeriod = workouts.filter(({ start }) => contains(period, start));
  return {
    workouts: inPeriod.length,
    sets: inPeriod.reduce((sum, workout) => sum + countSets(workout), 0),
    medianMinutes: median(inPeriod.flatMap(({ durationMin }) => durationMin ?? [])),
    records: events.filter(({ start }) => contains(period, start)).length,
  };
}

function improvementsIn(events: RecordEvent[], period: string): RecordEvent[] {
  const byExercise = new Map<string, RecordEvent>();
  for (const event of events) {
    if (!contains(period, event.start)) continue;
    const key = `${event.kind} ${event.exercise}`;
    const latest = byExercise.get(key);
    // Neueste zuerst: Der erste Treffer ist der letzte Stand, jeder ältere liefert nur den früheren Ausgangswert.
    byExercise.set(key, latest ? { ...latest, previous: event.previous } : event);
  }
  return [...byExercise.values()].sort((a, b) => b.value / b.previous - a.value / a.previous);
}

/** `events` sind alle Rekorde der Datei, neueste zuerst, so wie latestRecords() sie liefert. */
export function periodReport(
  workouts: Workout[],
  events: RecordEvent[],
  period: string,
  targetsOf: (exercise: string) => MuscleTargets | undefined,
  countSecondary = true,
): PeriodReport {
  const inPeriod = workouts.filter(({ start }) => contains(period, start));
  const running = isRunning(workouts, period);
  const before = previousPeriod(period);
  // Ein angebrochener Zeitraum neben einem vollen sähe wie ein Einbruch oder Sprung aus.
  const comparable = !running && (workouts[0]?.start.slice(0, 10) ?? '') <= firstDay(before);

  const exercises = new Map<string, number>();
  for (const block of inPeriod.flatMap(({ blocks }) => blocks)) {
    exercises.set(block.name, (exercises.get(block.name) ?? 0) + workingSets(block).length);
  }
  return {
    current: totals(workouts, events, period),
    previous: comparable ? totals(workouts, events, before) : null,
    running,
    days: [...new Set(inPeriod.map(({ start }) => start.slice(0, 10)))],
    improvements: improvementsIn(events, period).slice(0, TOP),
    muscles: muscleSets(inPeriod, targetsOf, countSecondary)
      .muscles.map(({ muscle, weeks }) => ({ muscle, sets: weeks.reduce((sum, { value }) => sum + value, 0) }))
      .filter(({ sets }) => sets > 0)
      .sort((a, b) => b.sets - a.sets)
      .slice(0, TOP),
    exercises: [...exercises]
      .map(([exercise, sets]) => ({ exercise, sets }))
      .filter(({ sets }) => sets > 0)
      .sort((a, b) => b.sets - a.sets)
      .slice(0, TOP),
  };
}
