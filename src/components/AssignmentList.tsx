import type { Assignment, Assignments } from '@/domain/assignments';
import { describeExercise, MUSCLES, type Muscle } from '@/domain/exercises';
import { formatNumber } from '@/domain/numbers';

interface Props {
  label: string;
  exercises: { exercise: string; sets?: number }[];
  assignments: Assignments;
  onAssign: (exercise: string, assignment: Assignment | null) => void;
}

function describeSuggestion(exercise: string): string {
  const targets = describeExercise(exercise).muscles;
  if (!targets) return 'Muskel wählen';
  if (targets.primary.length === 0) return 'Kein Muskel (Vorschlag)';
  const names = (muscles: Muscle[]) => muscles.map((muscle) => MUSCLES[muscle]).join(', ');
  return targets.secondary.length > 0 ? `${names(targets.primary)}, hilft mit: ${names(targets.secondary)}` : names(targets.primary);
}

export function AssignmentList({ label, exercises, assignments, onAssign }: Props) {
  return (
    <ul aria-label={label} className="mt-3">
      {exercises.map(({ exercise, sets }) => (
        <li key={exercise} className="border-t border-rail py-3">
          <label className="grid items-center gap-2 sm:grid-cols-2">
            <span className="min-w-0 wrap-anywhere">
              {exercise}
              {sets !== undefined && <span className="text-steel">{sets === 1 ? ', 1 Satz' : `, ${formatNumber(sets)} Sätze`}</span>}
            </span>
            <select
              value={assignments.get(exercise) ?? ''}
              onChange={(event) => {
                onAssign(exercise, event.target.value === '' ? null : (event.target.value as Assignment));
              }}
              className="min-h-11 w-full min-w-0 rounded-md border border-steel bg-chalk px-2 text-base"
            >
              <option value="">{describeSuggestion(exercise)}</option>
              {(Object.keys(MUSCLES) as Muscle[]).map((muscle) => (
                <option key={muscle} value={muscle}>
                  {MUSCLES[muscle]}
                </option>
              ))}
              <option value="none">Keinen davon</option>
            </select>
          </label>
        </li>
      ))}
    </ul>
  );
}
