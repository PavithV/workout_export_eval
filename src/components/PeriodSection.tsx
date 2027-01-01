'use client';

import { useMemo, useState } from 'react';
import { isRunning, listPeriods, periodReport, previousPeriod, workoutsByMonth, type PeriodTotals } from '@/analysis/periodReport';
import { latestRecords } from '@/analysis/records';
import type { Session } from '@/analysis/strength';
import { targetsFor, type Assignments } from '@/domain/assignments';
import { formatDate } from '@/domain/dates';
import { MUSCLES } from '@/domain/exercises';
import { formatNumber } from '@/domain/numbers';
import type { Workout } from '@/domain/types';
import type { WeightUnit } from '@/domain/units';
import { CompareTable } from './CompareTable';
import { DayDetails } from './DayDetails';
import { MonthCalendar } from './MonthCalendar';
import { formatRecord } from './records';
import { Section } from './Section';
import { WeekBars } from './WeekBars';

const ROWS: { label: string; value: (totals: PeriodTotals) => string }[] = [
  { label: 'Einheiten', value: ({ workouts }) => formatNumber(workouts) },
  { label: 'Sätze', value: ({ sets }) => formatNumber(sets) },
  { label: 'Mittlere Dauer', value: ({ medianMinutes }) => (medianMinutes === null ? 'keine Angabe' : `${formatNumber(medianMinutes, 0)} min`) },
  { label: 'Neue Rekorde', value: ({ records }) => formatNumber(records) },
];

const labelOf = (period: string) => (period.length === 4 ? period : formatDate(`${period}-01`, 'monthLong'));

interface Props {
  workouts: Workout[];
  sessions: Map<string, Session[]>;
  unit: WeightUnit;
  assignments: Assignments;
  countSecondary: boolean;
}

export function PeriodSection({ workouts, sessions, unit, assignments, countSecondary }: Props) {
  const { years, months } = useMemo(() => listPeriods(workouts), [workouts]);
  // Ein angebrochener Monat sagt wenig, deshalb startet die Auswahl beim letzten vollen.
  const [period, setPeriod] = useState(() => months.find((month) => !isRunning(workouts, month)) ?? months[0] ?? '');
  const [day, setDay] = useState<string | null>(null);
  const events = useMemo(() => latestRecords(sessions, ['weight', 'reps'], Infinity), [sessions]);
  const report = useMemo(
    () => periodReport(workouts, events, period, (name) => targetsFor(name, assignments), countSecondary),
    [workouts, events, period, assignments, countSecondary],
  );
  const { current, previous, running, days, improvements, muscles, exercises } = report;
  const setsLabel = (sets: number) => `${formatNumber(sets)} ${sets === 1 ? 'Satz' : 'Sätze'}`;

  return (
    <Section id="rueckblick" title="Dein Monat und dein Jahr im Rückblick">
      <label className="block max-w-md font-bold">
        Zeitraum
        <select
          value={period}
          onChange={(event) => {
            setPeriod(event.target.value);
            setDay(null);
          }}
          className="mt-2 block min-h-12 w-full rounded-md border-2 border-ink bg-chalk px-3 text-base font-normal"
        >
          <optgroup label="Jahre">
            {years.map((year) => (
              <option key={year}>{year}</option>
            ))}
          </optgroup>
          <optgroup label="Monate">
            {months.map((month) => (
              <option key={month} value={month}>
                {labelOf(month)}
              </option>
            ))}
          </optgroup>
        </select>
      </label>

      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        <div>
          <CompareTable
            caption="Kennzahlen des Zeitraums"
            periods={[{ label: labelOf(period), values: current }, ...(previous ? [{ label: labelOf(previousPeriod(period)), values: previous }] : [])]}
            rows={ROWS}
          />
          {!previous && (
            <p className="mt-3 text-sm text-steel">
              {running
                ? `${labelOf(period)} gilt als laufend, weil dein letztes Training darin liegt. Deshalb fehlt der Vergleich.`
                : `Kein Vergleich, weil deine Datei erst am ${formatDate(workouts[0]?.start ?? '')} beginnt.`}
            </p>
          )}
        </div>
        {period.length === 4 ? (
          <WeekBars title="Einheiten je Monat" unit="Einheiten" monthly weeks={workoutsByMonth(workouts, period).map(({ month, workouts: value }) => ({ week: `${month}-01`, value }))} lastIsRunning={running} />
        ) : (
          <div>
            <MonthCalendar month={period} days={days} selected={day} onSelect={setDay} />
            <p className="mt-3 text-sm text-steel">Tippe auf einen Trainingstag, um Übungen und Sätze zu sehen.</p>
          </div>
        )}
      </div>
      {day !== null && <DayDetails day={day} workouts={workouts} unit={unit} />}

      <div className="mt-12 grid gap-10 lg:grid-cols-3">
        <TopList
          title="Größte Steigerungen"
          empty="Keine neuen Rekorde in diesem Zeitraum."
          rows={improvements.map(({ exercise, kind, value, previous: before }) => ({
            key: `${kind} ${exercise}`,
            name: exercise,
            value: formatRecord(kind, value, unit),
            detail: `vorher ${formatRecord(kind, before, unit)}`,
          }))}
        />
        <TopList
          title="Meiste Sätze je Muskel"
          empty="Keine Sätze für einen Muskel gezählt."
          rows={muscles.map(({ muscle, sets }) => ({ key: muscle, name: MUSCLES[muscle], value: setsLabel(sets) }))}
        />
        <TopList
          title="Meiste Sätze je Übung"
          empty="Keine Sätze mit Wiederholungen erfasst."
          rows={exercises.map(({ exercise, sets }) => ({ key: exercise, name: exercise, value: setsLabel(sets) }))}
        />
      </div>
      <p className="mt-6 max-w-2xl text-sm text-steel">
        Rekorde sind mehr Gewicht als je zuvor in einer Übung, oder mehr Wiederholungen ohne Gewicht. Die Listen zeigen höchstens fünf Einträge, Steigerungen nach
        Prozent sortiert. Muskeln zählen wie oben, {countSecondary ? 'Hilfsmuskeln als halber Satz' : 'ohne Hilfsmuskeln'}. Übungen ohne Zuordnung fehlen dort.
      </p>
    </Section>
  );
}

interface TopListProps {
  title: string;
  empty: string;
  rows: { key: string; name: string; value: string; detail?: string }[];
}

function TopList({ title, empty, rows }: TopListProps) {
  return (
    <div className="min-w-0">
      <h3>{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-3">{empty}</p>
      ) : (
        <ol aria-label={title} className="mt-3">
          {rows.map(({ key, name, value, detail }) => (
            <li key={key} className="flex items-baseline justify-between gap-4 border-t border-rail py-3">
              <span className="min-w-0 wrap-anywhere">{name}</span>
              <span className="shrink-0 text-right whitespace-nowrap">
                <span className="block font-bold">{value}</span>
                {detail && <span className="block text-sm text-steel">{detail}</span>}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
