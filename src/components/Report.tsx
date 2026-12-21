import { useMemo, useState, type ReactNode } from 'react';
import { muscleSets } from '@/analysis/muscleSets';
import { countSets } from '@/analysis/overview';
import { sessionsByExercise } from '@/analysis/strength';
import { lastWeekIsRunning } from '@/analysis/weeks';
import { formatDate } from '@/domain/dates';
import { loadAssignments, saveAssignments, targetsFor, type Assignment } from '@/domain/assignments';
import type { ImportResult } from '@/domain/types';
import { ExerciseSection } from './ExerciseSection';
import { IssueList } from './IssueList';
import { MuscleSection } from './MuscleSection';
import { OverviewSection } from './OverviewSection';
import { RecordsSection } from './RecordsSection';
import { RepRangeSection } from './RepRangeSection';

interface Props {
  result: ImportResult;
  picker: ReactNode;
  children: ReactNode;
}

export function Report({ result: { workouts, issues, unit }, picker, children }: Props) {
  const sessions = useMemo(() => sessionsByExercise(workouts), [workouts]);
  // Report erscheint erst nach dem Upload, also nie auf dem Server: localStorage ist hier vorhanden.
  const [assignments, setAssignments] = useState(() => loadAssignments(() => window.localStorage));
  const [storageFailed, setStorageFailed] = useState(false);
  const muscleReport = useMemo(() => muscleSets(workouts, (name) => targetsFor(name, assignments)), [workouts, assignments]);
  const lastIsRunning = lastWeekIsRunning(workouts);
  const exercises = useMemo(() => [...sessions.keys()].sort((a, b) => a.localeCompare(b, 'de')), [sessions]);
  const setCount = workouts.reduce((sum, workout) => sum + countSets(workout), 0);

  function assign(exercise: string, assignment: Assignment | null) {
    const next = new Map(assignments);
    if (assignment === null) next.delete(exercise);
    else next.set(exercise, assignment);
    setAssignments(next);
    setStorageFailed(!saveAssignments(next, () => window.localStorage));
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-24 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div role="status">
          <h1 className="text-3xl sm:text-5xl">
            {workouts.length} {workouts.length === 1 ? 'Einheit' : 'Einheiten'}, {setCount.toLocaleString('de-DE')} Sätze
          </h1>
          <p className="mt-3 text-steel">
            {formatDate(workouts[0]?.start ?? '')} bis {formatDate(workouts.at(-1)?.start ?? '')}
          </p>
        </div>
        {picker}
      </div>
      {children}
      {issues.length > 0 && <IssueList issues={issues} />}
      <OverviewSection workouts={workouts} lastIsRunning={lastIsRunning} />
      <MuscleSection
        report={muscleReport}
        lastIsRunning={lastIsRunning}
        exercises={exercises}
        assignments={assignments}
        onAssign={assign}
        storageFailed={storageFailed}
      />
      {sessions.size > 0 && <ExerciseSection sessions={sessions} unit={unit} />}
      <RecordsSection sessions={sessions} unit={unit} />
      <RepRangeSection workouts={workouts} exercises={exercises} />
    </main>
  );
}
