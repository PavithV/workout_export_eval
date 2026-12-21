import type { ReactNode } from 'react';
import { formatDate } from '@/domain/dates';
import type { ImportResult } from '@/domain/types';

interface Props {
  result: ImportResult;
  picker: ReactNode;
  children: ReactNode;
}

export function Report({ result: { workouts }, picker, children }: Props) {
  const setCount = workouts.flatMap((workout) => workout.blocks).reduce((sum, block) => sum + block.sets.length, 0);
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
    </main>
  );
}
