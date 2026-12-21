import { describeExercise } from '@/domain/exercises';
import { estimateOneRepMax, loadedSets, type LoadedSet, type Session } from './strength';

export type RecordKind = 'weight' | 'oneRepMax' | 'setVolume' | 'reps';

export interface Best {
  kind: RecordKind;
  /** kg, bei 'reps' Wiederholungen. */
  value: number;
  set: { weightKg: number | null; reps: number };
}

export interface PersonalRecord extends Best {
  start: string;
}

export interface RecordEvent extends PersonalRecord {
  exercise: string;
  previous: number;
}

/** Gleiche Gewichte können nach der Umrechnung aus lbs minimal abweichen. */
const TOLERANCE = 1e-6;

function highest(kind: RecordKind, sets: LoadedSet[], valueOf: (set: LoadedSet) => number | null): Best | null {
  let best: Best | null = null;
  for (const set of sets) {
    const value = valueOf(set);
    if (value !== null && value > (best?.value ?? 0) + TOLERANCE) best = { kind, value, set };
  }
  return best;
}

function bestsOfSession(exercise: string, session: Session): Best[] {
  const { load } = describeExercise(exercise);
  const loaded = load === 'assisted' ? [] : loadedSets(session);
  const bests = [highest('weight', loaded, (set) => set.weightKg)];
  if (load === 'external') {
    bests.push(
      highest('oneRepMax', loaded, (set) => estimateOneRepMax(set.weightKg, set.reps)),
      highest('setVolume', loaded, (set) => set.weightKg * set.reps),
    );
  }
  const unloadedReps = session.sets.flatMap(({ weightKg, reps }) => (weightKg === null && reps !== null ? [reps] : []));
  if (unloadedReps.length > 0) {
    const reps = Math.max(...unloadedReps);
    bests.push({ kind: 'reps', value: reps, set: { weightKg: null, reps } });
  }
  return bests.filter((best) => best !== null);
}

/** Aktuelle Bestwerte einer Übung und alle Verbesserungen. Der erste Wert ist Ausgangswert, kein Rekord. */
export function recordsFor(exercise: string, sessions: Session[]): { current: PersonalRecord[]; events: RecordEvent[] } {
  const current = new Map<RecordKind, PersonalRecord>();
  const events: RecordEvent[] = [];
  for (const session of sessions) {
    for (const best of bestsOfSession(exercise, session)) {
      const previous = current.get(best.kind);
      if (previous && best.value <= previous.value + TOLERANCE) continue;
      const record = { ...best, start: session.start };
      current.set(best.kind, record);
      if (previous) events.push({ ...record, exercise, previous: previous.value });
    }
  }
  return { current: [...current.values()], events };
}

/** Die neuesten Verbesserungen über alle Übungen, neueste zuerst. */
export function latestRecords(sessions: Map<string, Session[]>, kinds: RecordKind[], limit: number): RecordEvent[] {
  return [...sessions]
    .flatMap(([exercise, list]) => recordsFor(exercise, list).events)
    .filter((event) => kinds.includes(event.kind))
    .sort((a, b) => (a.start < b.start ? 1 : a.start > b.start ? -1 : 0))
    .slice(0, limit);
}
