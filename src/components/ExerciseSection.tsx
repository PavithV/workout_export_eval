'use client';

import { useState } from 'react';
import { strengthHistory, type Session } from '@/analysis/strength';
import { describeExercise } from '@/domain/exercises';
import { formatNumber } from '@/domain/numbers';
import { fromKg, type WeightUnit } from '@/domain/units';
import { RecordTable } from './RecordTable';
import { formatSet } from './records';
import { Section } from './Section';
import { TimeLine } from './TimeLine';

interface Props {
  sessions: Map<string, Session[]>;
  unit: WeightUnit;
}

export function ExerciseSection({ sessions, unit }: Props) {
  const exercises = [...sessions].sort(([, a], [, b]) => b.length - a.length);
  const [selected, setSelected] = useState(exercises[0]?.[0] ?? '');
  const history = strengthHistory(selected, sessions.get(selected) ?? []);
  const estimates = history.flatMap(({ start, oneRepMax }) =>
    oneRepMax
      ? {
          start,
          value: fromKg(oneRepMax.valueKg, unit),
          detail: formatSet(oneRepMax.set, unit),
        }
      : [],
  );

  return (
    <Section
      id="uebungen"
      title="Wie sich deine Kraft entwickelt"
      intro="Das geschätzte 1RM ist das Gewicht, das du vermutlich einmal bewegen könntest. Es macht Sätze mit verschiedenen Wiederholungen vergleichbar, aber nur innerhalb einer Übung."
    >
      <label className="block max-w-md font-bold">
        Übung
        <select
          value={selected}
          onChange={(event) => {
            setSelected(event.target.value);
          }}
          className="mt-2 block min-h-12 w-full rounded-md border-2 border-ink bg-chalk px-3 text-base font-normal"
        >
          {exercises.map(([name, list]) => (
            <option key={name} value={name}>
              {name} ({formatNumber(list.length)}×)
            </option>
          ))}
        </select>
      </label>

      {history.length > 0 ? (
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          {estimates.length > 0 ? (
            <TimeLine title="Geschätztes 1RM" unit={unit} points={estimates} markBest />
          ) : (
            <p>Hier gibt es kein geschätztes 1RM: Alle Sätze haben mehr als 10 Wiederholungen, dafür ist die Formel nicht genau genug.</p>
          )}
          <TimeLine title="Volumen je Einheit" unit={unit} points={history.map(({ start, volumeKg }) => ({ start, value: fromKg(volumeKg, unit) }))} fromZero />
        </div>
      ) : (
        <p className="mt-8 max-w-2xl">
          {describeExercise(selected).load === 'external'
            ? 'Für diese Übung sind keine Sätze mit Gewicht und Wiederholungen erfasst.'
            : 'Bei dieser Übung bewegst du dein Körpergewicht mit. Das steht nicht im Export, deshalb gibt es hier weder ein geschätztes 1RM noch ein Volumen.'}
        </p>
      )}
      <RecordTable exercise={selected} sessions={sessions.get(selected) ?? []} unit={unit} />
      <p className="mt-6 max-w-2xl text-sm text-steel">
        Formel nach Brzycki, nur Sätze mit 1 bis 10 Wiederholungen. Hörst du weit vor dem Muskelversagen auf, liegt dein echtes 1RM höher. Grundlage:{' '}
        <a className="underline underline-offset-4" href="https://pubmed.ncbi.nlm.nih.gov/7500624/" rel="noreferrer">
          Mayhew 1995
        </a>
        ,{' '}
        <a className="underline underline-offset-4" href="https://doi.org/10.1519/R-15304.1" rel="noreferrer">
          Reynolds 2006
        </a>
        .
      </p>
    </Section>
  );
}
