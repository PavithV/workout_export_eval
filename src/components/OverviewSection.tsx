import { overview, weeklyTotals, type PeriodSummary } from '@/analysis/overview';
import { comparePeriods } from '@/analysis/weeks';
import { formatNumber } from '@/domain/numbers';
import type { Workout } from '@/domain/types';
import { Section } from './Section';
import { WeekBars } from './WeekBars';

const ROWS: { label: string; value: (period: PeriodSummary) => string }[] = [
  { label: 'Einheiten pro Woche', value: (period) => formatNumber(period.workoutsPerWeek) },
  { label: 'Sätze pro Woche', value: (period) => formatNumber(period.setsPerWeek) },
  {
    label: 'Mittlere Dauer',
    value: ({ medianMinutes }) => (medianMinutes === null ? 'keine Angabe' : `${formatNumber(medianMinutes, 0)} min`),
  },
];

export function OverviewSection({ workouts }: { workouts: Workout[] }) {
  const { recent, previous } = overview(workouts);
  const totals = weeklyTotals(workouts);
  const lastIsRunning = comparePeriods(workouts).recent.at(-1) !== totals.at(-1)?.week;
  return (
    <Section id="uebersicht" title="Wie regelmäßig du trainierst">
      {recent ? (
        <table className="w-full max-w-3xl text-left">
          <caption className="sr-only">Vergleich der letzten Wochen</caption>
          <thead className="align-bottom text-sm text-steel">
            <tr>
              <td />
              <th scope="col" className="pb-2 pl-4 text-right font-normal">
                {recent.weeks === 1 ? 'letzte volle Woche' : `letzte ${recent.weeks} vollen Wochen`}
              </th>
              {previous && (
                <th scope="col" className="pb-2 pl-4 text-right font-normal">
                  4 Wochen davor
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(({ label, value }) => (
              <tr key={label} className="border-t border-rail align-baseline">
                <th scope="row" className="py-3 font-normal">
                  {label}
                </th>
                <td className="py-3 pl-4 text-right text-2xl font-bold whitespace-nowrap sm:text-3xl">{value(recent)}</td>
                {previous && <td className="py-3 pl-4 text-right text-lg whitespace-nowrap text-steel">{value(previous)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Für einen Wochenschnitt fehlt noch eine abgeschlossene Trainingswoche.</p>
      )}
      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <WeekBars title="Einheiten je Woche" unit="Einheiten" weeks={totals.map(({ week, workouts: value }) => ({ week, value }))} lastIsRunning={lastIsRunning} />
        <WeekBars title="Sätze je Woche" unit="Sätze" weeks={totals.map(({ week, sets: value }) => ({ week, value }))} lastIsRunning={lastIsRunning} />
      </div>
      <p className="mt-6 max-w-2xl text-sm text-steel">
        {lastIsRunning && 'Die helle Säule ist die Woche deines letzten Trainings, sie zählt nicht im Schnitt. '}
        Warm-ups zählen nicht als Satz. Drop-Sets gelten als Verlängerung des Satzes davor und zählen nicht extra.
      </p>
    </Section>
  );
}
