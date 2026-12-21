import type { Workout } from '@/domain/types';

const DAY = 86_400_000;
const WINDOW = 4;

function toDay(iso: string): Date {
  return new Date(`${iso.slice(0, 10)}T00:00Z`);
}

function shiftDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY);
}

function toIsoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Montag der ISO-Woche als 'YYYY-MM-DD'. */
export function weekStart(iso: string): string {
  const day = toDay(iso);
  return toIsoDay(shiftDays(day, -((day.getUTCDay() + 6) % 7)));
}

/** Alle Wochen vom ersten bis zum letzten Training, auch die ohne Training. */
export function listWeeks(workouts: Workout[]): string[] {
  const first = workouts[0];
  const last = workouts.at(-1);
  if (!first || !last) return [];
  const end = weekStart(last.start);
  const weeks: string[] = [];
  for (let week = weekStart(first.start); week <= end; week = toIsoDay(shiftDays(toDay(week), 7))) weeks.push(week);
  return weeks;
}

/** Die Woche des letzten Trainings gilt als laufend, außer es war an einem Sonntag. */
export function lastWeekIsRunning(workouts: Workout[]): boolean {
  const last = workouts.at(-1);
  return last !== undefined && toDay(last.start).getUTCDay() !== 0;
}

/**
 * Die letzten vier abgeschlossenen Wochen und die vier davor.
 * Ohne vier volle Vorwochen gibt es keinen Vergleich.
 */
export function comparePeriods(workouts: Workout[]): { recent: string[]; previous: string[] } {
  const weeks = listWeeks(workouts);
  const complete = lastWeekIsRunning(workouts) ? weeks.slice(0, -1) : weeks;
  const previous = complete.slice(-2 * WINDOW, -WINDOW);
  return { recent: complete.slice(-WINDOW), previous: previous.length === WINDOW ? previous : [] };
}
