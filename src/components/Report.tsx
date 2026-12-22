import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { muscleSets } from '@/analysis/muscleSets';
import { countSets } from '@/analysis/overview';
import { sessionsByExercise } from '@/analysis/strength';
import { lastWeekIsRunning } from '@/analysis/weeks';
import { formatDate } from '@/domain/dates';
import { loadAssignments, saveAssignments, targetsFor, type Assignment } from '@/domain/assignments';
import { formatNumber } from '@/domain/numbers';
import type { ImportResult } from '@/domain/types';
import { ExerciseSection } from './ExerciseSection';
import { IssueList } from './IssueList';
import { MuscleSection } from './MuscleSection';
import { OverviewSection } from './OverviewSection';
import { PeriodSection } from './PeriodSection';
import { RecordsSection } from './RecordsSection';
import { RepRangeSection } from './RepRangeSection';
import { SectionNav } from './SectionNav';

interface Props {
  result: ImportResult;
  picker: ReactNode;
  children: ReactNode;
}

export function Report({ result: { workouts, issues, unit }, picker, children }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  // Der Upload-Knopf ist nach dem Laden weg, der Fokus soll beim Ergebnis landen.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  const sessions = useMemo(() => sessionsByExercise(workouts), [workouts]);
  // Report erscheint erst nach dem Upload, also nie auf dem Server: localStorage ist hier vorhanden.
  const [assignments, setAssignments] = useState(() => loadAssignments(() => window.localStorage));
  const [storageFailed, setStorageFailed] = useState(false);
  const [countSecondary, setCountSecondary] = useState(true);
  const muscleReport = useMemo(
    () => muscleSets(workouts, (name) => targetsFor(name, assignments), countSecondary),
    [workouts, assignments, countSecondary],
  );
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
        <div>
          <h1 ref={heading} tabIndex={-1} className="text-3xl outline-none sm:text-5xl">
            {formatNumber(workouts.length)} {workouts.length === 1 ? 'Einheit' : 'Einheiten'}, {formatNumber(setCount)} {setCount === 1 ? 'Satz' : 'Sätze'}
          </h1>
          <p className="mt-3 text-steel">
            {formatDate(workouts[0]?.start ?? '')} bis {formatDate(workouts.at(-1)?.start ?? '')}
          </p>
        </div>
        {picker}
      </div>
      {children}
      {issues.length > 0 && <IssueList issues={issues} />}
      <SectionNav />
      <OverviewSection workouts={workouts} lastIsRunning={lastIsRunning} />
      <MuscleSection
        report={muscleReport}
        lastIsRunning={lastIsRunning}
        exercises={exercises}
        assignments={assignments}
        onAssign={assign}
        storageFailed={storageFailed}
        countSecondary={countSecondary}
        onCountSecondary={setCountSecondary}
      />
      {sessions.size > 0 && <ExerciseSection sessions={sessions} unit={unit} />}
      <RecordsSection sessions={sessions} unit={unit} />
      <RepRangeSection workouts={workouts} exercises={exercises} />
      <PeriodSection workouts={workouts} sessions={sessions} unit={unit} assignments={assignments} countSecondary={countSecondary} />
    </main>
  );
}
