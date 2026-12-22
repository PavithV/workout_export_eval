'use client';

import { useState } from 'react';
import { SET_RANGE, type MuscleSetReport } from '@/analysis/muscleSets';
import type { Assignment, Assignments } from '@/domain/assignments';
import { MUSCLES, type Muscle } from '@/domain/exercises';
import { formatNumber } from '@/domain/numbers';
import { AssignmentList } from './AssignmentList';
import { BodyMap } from './BodyMap';
import { PlateRow } from './PlateRow';
import { Section } from './Section';
import { WeekBars } from './WeekBars';

const ROW = 'grid grid-cols-[1fr_3rem_3rem_3.5rem] items-center gap-x-2 sm:grid-cols-[6.5rem_1fr_3rem_3rem_3.5rem] sm:gap-x-3';

interface Props {
  report: MuscleSetReport;
  lastIsRunning: boolean;
  exercises: string[];
  assignments: Assignments;
  onAssign: (exercise: string, assignment: Assignment | null) => void;
  storageFailed: boolean;
  countSecondary: boolean;
  onCountSecondary: (count: boolean) => void;
}

export function MuscleSection({
  report: { muscles, averagedWeeks, unassigned },
  lastIsRunning,
  exercises,
  assignments,
  onAssign,
  storageFailed,
  countSecondary,
  onCountSecondary,
}: Props) {
  const [selected, setSelected] = useState<Muscle>(muscles[0]?.muscle ?? 'chest');
  const scale = Math.max(SET_RANGE[1] + 2, ...muscles.map(({ perWeek }) => Math.ceil(perWeek ?? 0)));
  const assigned = exercises.filter((name) => !unassigned.some(({ exercise }) => exercise === name));
  const weeks = muscles.find(({ muscle }) => muscle === selected)?.weeks ?? [];

  return (
    <Section
      id="muskeln"
      title="Wie viele Sätze jeder Muskel bekommt"
      intro={`Jede Scheibe ist ein Satz pro Woche. Trainiert eine Übung einen Muskel nur mit, zählt sie für ihn ${countSecondary ? 'als halber Satz' : 'nicht'}.`}
    >
      <label className="mb-4 flex min-h-11 w-fit items-center gap-3 font-bold">
        <input
          type="checkbox"
          checked={countSecondary}
          onChange={(event) => {
            onCountSecondary(event.target.checked);
          }}
          className="size-5 shrink-0 accent-plate"
        />
        Hilfsmuskeln als halben Satz mitzählen
      </label>
      {averagedWeeks > 0 ? (
        <div className="mt-8 grid gap-12 lg:grid-cols-[21rem_minmax(0,1fr)]">
          <BodyMap muscles={muscles} selected={selected} onSelect={setSelected} />
          <div>
            <p className="flex items-center gap-3 text-sm">
              <span aria-hidden="true" className="h-5 w-8 shrink-0 bg-chalk" />
              Orientierungsbereich: {SET_RANGE[0]} bis {SET_RANGE[1]} Sätze pro Woche
            </p>
            <table className="mt-5 block w-full">
              <caption className="sr-only">Sätze pro Muskel und Woche, Schnitt der letzten vollen Wochen</caption>
              <thead className="block">
                <tr className={`${ROW} pb-2 text-sm text-steel`}>
                  <th scope="col" className="text-left font-normal">
                    Muskel
                  </th>
                  <td className="hidden sm:block" />
                  {['Sätze', 'Tage', 'Anteil'].map((column) => (
                    <th key={column} scope="col" className="text-right font-normal">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="block">
                {muscles.map(({ muscle, perWeek, daysPerWeek, share }) => (
                  <tr key={muscle} className={`${ROW} pb-3 sm:pb-1.5`}>
                    <th scope="row" className="text-left font-normal">
                      {MUSCLES[muscle]}
                    </th>
                    <td className="text-right text-xl font-bold sm:order-1">{formatNumber(perWeek ?? 0)}</td>
                    <td className="text-right sm:order-1">{formatNumber(daysPerWeek ?? 0)}</td>
                    <td className="text-right sm:order-1">{formatNumber((share ?? 0) * 100, 0)} %</td>
                    <td className="col-span-4 sm:col-span-1">
                      <PlateRow sets={perWeek ?? 0} scale={scale} range={SET_RANGE} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-sm text-steel">
              {averagedWeeks === 1 ? 'Werte der letzten vollen Woche.' : `Schnitt der letzten ${formatNumber(averagedWeeks)} vollen Wochen.`} Tage: an so vielen
              Tagen pro Woche bekam der Muskel mindestens einen Satz. Anteil: so viel von allen gezählten Sätzen ging an ihn.
            </p>
          </div>
        </div>
      ) : (
        <p>Für einen Wochenschnitt fehlt noch eine abgeschlossene Trainingswoche.</p>
      )}

      {unassigned.length > 0 && (
        <div className="mt-8 max-w-2xl border-l-4 border-pin bg-chalk px-5 py-4">
          <h3>Noch nicht mitgezählt</h3>
          <p className="mt-1">Welchen Muskel trainieren diese Übungen vor allem?</p>
          <AssignmentList label="Nicht zugeordnete Übungen" exercises={unassigned} assignments={assignments} onAssign={onAssign} />
        </div>
      )}
      <details className="mt-6 max-w-2xl">
        <summary className="py-2 font-bold">Zuordnung aller Übungen ansehen und ändern</summary>
        <p className="mt-1 text-sm text-steel">
          {storageFailed
            ? 'Dein Browser lässt das Speichern nicht zu. Änderungen gelten nur, bis du die Seite schließt.'
            : 'Änderungen werden nur in diesem Browser gespeichert.'}
        </p>
        <AssignmentList label="Alle Übungen" exercises={assigned.map((exercise) => ({ exercise }))} assignments={assignments} onAssign={onAssign} />
      </details>

      <div className="mt-12 max-w-3xl">
        <label className="mb-6 block max-w-md font-bold">
          Verlauf für
          <select
            value={selected}
            onChange={(event) => {
              setSelected(event.target.value as Muscle);
            }}
            className="mt-2 block min-h-12 w-full rounded-md border-2 border-ink bg-chalk px-3 text-base font-normal"
          >
            {(Object.keys(MUSCLES) as Muscle[]).map((muscle) => (
              <option key={muscle} value={muscle}>
                {MUSCLES[muscle]}
              </option>
            ))}
          </select>
        </label>
        <WeekBars title={`${MUSCLES[selected]}: Sätze je Woche`} unit="Sätze" weeks={weeks} lastIsRunning={lastIsRunning} />
      </div>

      <div className="mt-8 max-w-2xl space-y-2 text-sm text-steel">
        <p>
          Der Bereich ist eine Orientierung, kein Soll. Er stammt aus wenigen Studien mit jungen, trainierten Männern (
          <a className="underline underline-offset-4" href="https://doi.org/10.2478/hukin-2022-0017" rel="noreferrer">
            Baz-Valle 2022
          </a>
          ). Auch weniger Sätze wirken, und mehr bringen im Mittel mehr, aber mit jedem Satz weniger (
          <a className="underline underline-offset-4" href="https://doi.org/10.1007/s40279-025-02344-w" rel="noreferrer">
            Pelland 2026
          </a>
          ,{' '}
          <a className="underline underline-offset-4" href="https://doi.org/10.1080/02640414.2016.1210197" rel="noreferrer">
            Schoenfeld 2017
          </a>
          ).
        </p>
        <p>
          Auf wie viele Tage du deine Sätze verteilst, ist für den Muskelaufbau kaum wichtig, solange die Satzzahl gleich bleibt (
          <a className="underline underline-offset-4" href="https://doi.org/10.1080/02640414.2018.1555906" rel="noreferrer">
            Schoenfeld 2019
          </a>
          ).
        </p>
        <p>Die Zählung mit halben Sätzen kommt von Pelland, der Bereich von Baz-Valle. Beides passt deshalb nur ungefähr zusammen.</p>
      </div>
    </Section>
  );
}
