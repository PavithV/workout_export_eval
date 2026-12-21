import { describeExercise, MUSCLES, type Muscle, type MuscleTargets } from './exercises';

/** 'none': die Übung trainiert keinen der Muskeln, zum Beispiel Cardio. */
export type Assignment = Muscle | 'none';
export type Assignments = ReadonlyMap<string, Assignment>;

const STORAGE_KEY = 'muscle-assignments';

function isAssignment(value: unknown): value is Assignment {
  return value === 'none' || (typeof value === 'string' && Object.hasOwn(MUSCLES, value));
}

/** Eigene Zuordnungen gehen vor. */
export function targetsFor(exercise: string, assignments: Assignments): MuscleTargets | undefined {
  const own = assignments.get(exercise);
  if (own === undefined) return describeExercise(exercise).muscles;
  return { primary: own === 'none' ? [] : [own], secondary: [] };
}

/** Defekter oder gesperrter Speicher ist kein Fehler, dann gelten nur die Vorschläge. */
export function loadAssignments(getStorage: () => Storage): Assignments {
  try {
    const entries: unknown = JSON.parse(getStorage().getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(entries)) return new Map();
    return new Map(
      entries.flatMap((entry: unknown): [string, Assignment][] =>
        Array.isArray(entry) && typeof entry[0] === 'string' && isAssignment(entry[1]) ? [[entry[0], entry[1]]] : [],
      ),
    );
  } catch {
    return new Map();
  }
}

/** Meldet, ob gespeichert werden konnte. */
export function saveAssignments(assignments: Assignments, getStorage: () => Storage): boolean {
  try {
    getStorage().setItem(STORAGE_KEY, JSON.stringify([...assignments]));
    return true;
  } catch {
    return false;
  }
}
