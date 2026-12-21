import { useMemo, type ReactNode } from 'react';
import { muscleSets } from '@/analysis/muscleSets';
import { countSets } from '@/analysis/overview';
import { sessionsByExercise } from '@/analysis/strength';
import { lastWeekIsRunning } from '@/analysis/weeks';
import { formatDate } from '@/domain/dates';
import { describeExercise } from '@/domain/exercises';
import type { ImportResult } from '@/domain/types';
import { ExerciseSection } from './ExerciseSection';
import { IssueList } from './IssueList';
import { MuscleSection } from './MuscleSection';
import { OverviewSection } from './OverviewSection';
import { RecordsSection } from './RecordsSection';

interface Props {
  result: ImportResult;
  picker: ReactNode;
  children: ReactNode;
}

export function Report({ result: { workouts, issues, unit }, picker, children }: Props) {
  const sessions = useMemo(() => sessionsByExercise(workouts), [workouts]);
  const muscleReport = useMemo(() => muscleSets(workouts, (name) => describeExercise(name).muscles), [workouts]);
  const lastIsRunning = lastWeekIsRunning(workouts);
  const setCount = workouts.reduce((sum, workout) => sum + countSets(workout), 0);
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
      <MuscleSection report={muscleReport} lastIsRunning={lastIsRunning} />
      {sessions.size > 0 && <ExerciseSection sessions={sessions} unit={unit} />}
      <RecordsSection sessions={sessions} unit={unit} />
    </main>
  );
}
