import { overview, weeklyTotals, type PeriodSummary } from '@/analysis/overview';
import { formatNumber } from '@/domain/numbers';
import type { Workout } from '@/domain/types';
import { CompareTable } from './CompareTable';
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

export function OverviewSection({ workouts, lastIsRunning }: { workouts: Workout[]; lastIsRunning: boolean }) {
  const { recent, previous } = overview(workouts);
  const totals = weeklyTotals(workouts);
  return (
    <Section id="uebersicht" title="Wie regelmäßig du trainierst">
      {recent ? (
        <CompareTable
          caption="Vergleich der letzten Wochen"
          periods={[
            { label: recent.weeks === 1 ? 'letzte volle Woche' : `letzte ${formatNumber(recent.weeks)} vollen Wochen`, values: recent },
            ...(previous ? [{ label: '4 Wochen davor', values: previous }] : []),
          ]}
          rows={ROWS}
        />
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
