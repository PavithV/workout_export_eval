'use client';

import { useMemo, useState } from 'react';
import { repRanges } from '@/analysis/repRanges';
import { formatNumber } from '@/domain/numbers';
import type { Workout } from '@/domain/types';
import { Section } from './Section';

const FILLS = ['bg-reps-low', 'bg-reps-mid', 'bg-reps-high'];

export function RepRangeSection({ workouts, exercises }: { workouts: Workout[]; exercises: string[] }) {
  const [selected, setSelected] = useState('');
  const ranges = useMemo(() => repRanges(workouts, selected === '' ? undefined : selected), [workouts, selected]);

  return (
    <Section
      id="wiederholungen"
      title="In welchem Wiederholungsbereich du trainierst"
      intro="Muskeln wachsen in allen drei Bereichen ähnlich gut, wenn der Satz anstrengend genug ist. Willst du vor allem mehr Gewicht bewegen, helfen schwere Sätze mit wenigen Wiederholungen mehr."
    >
      <label className="block max-w-md font-bold">
        Sätze aus
        <select
          value={selected}
          onChange={(event) => {
            setSelected(event.target.value);
          }}
          className="mt-2 block min-h-12 w-full rounded-md border-2 border-ink bg-chalk px-3 text-base font-normal"
        >
          <option value="">Alle Übungen</option>
          {exercises.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>

      {ranges.length === 0 ? (
        <p className="mt-8">Hier sind keine Sätze mit Wiederholungen erfasst.</p>
      ) : (
        <div className="mt-8 max-w-3xl">
          <div aria-hidden="true" className="flex h-14 gap-0.5">
            {ranges.map(({ label, share }, i) => share > 0 && <div key={label} className={`rounded-[3px] ${FILLS[i] ?? ''}`} style={{ flexGrow: share, flexBasis: 0 }} />)}
          </div>
          <table className="mt-4 w-full text-left">
            <caption className="sr-only">Anteil der Sätze je Wiederholungsbereich</caption>
            <tbody>
              {ranges.map(({ label, sets, share }, i) => (
                <tr key={label} className="border-t border-rail align-baseline first:border-t-0">
                  <th scope="row" className="py-3 font-normal">
                    <span aria-hidden="true" className={`mr-3 inline-block size-3.5 rounded-[3px] ${FILLS[i] ?? ''}`} />
                    {label} Wdh.
                  </th>
                  <td className="py-3 text-right text-steel">
                    {formatNumber(sets)} {sets === 1 ? 'Satz' : 'Sätze'}
                  </td>
                  <td className="w-24 py-3 text-right text-xl font-bold sm:text-2xl">{formatNumber(share * 100, 0)} %</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-6 max-w-2xl text-sm text-steel">
        In den Studien ging jeder Satz bis zum Muskelversagen. Wie nah du daran warst, steht nicht im Export. Grundlage:{' '}
        <a className="underline underline-offset-4" href="https://doi.org/10.1249/MSS.0000000000002585" rel="noreferrer">
          Lopez 2021
        </a>
        ,{' '}
        <a className="underline underline-offset-4" href="https://doi.org/10.1519/JSC.0000000000002200" rel="noreferrer">
          Schoenfeld 2017
        </a>
        .
      </p>
    </Section>
  );
}
