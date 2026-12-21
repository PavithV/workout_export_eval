import { Bar, BarChart, CartesianGrid, Rectangle, Tooltip, XAxis, YAxis, type BarShapeProps } from 'recharts';
import { formatDate } from '@/domain/dates';
import { formatNumber } from '@/domain/numbers';
import { ChartTooltip } from './ChartTooltip';
import { DataTable } from './DataTable';

interface Props {
  title: string;
  /** Aufsteigend nach Woche, die letzte darf noch laufen. */
  weeks: { week: string; value: number }[];
  unit: string;
  lastIsRunning: boolean;
}

export function WeekBars({ title, weeks, unit, lastIsRunning }: Props) {
  return (
    <figure className="min-w-0">
      <figcaption className="font-bold">{title}</figcaption>
      <div aria-hidden="true" className="mt-3">
        <BarChart responsive data={weeks} className="h-52 w-full" margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap={weeks.length > 60 ? 1 : 2} accessibilityLayer={false}>
          <CartesianGrid vertical={false} stroke="var(--color-rail)" />
          <XAxis dataKey="week" tickFormatter={(week: string) => formatDate(week, 'month')} minTickGap={36} tickLine={false} axisLine={{ stroke: 'var(--color-steel)' }} tick={{ fill: 'var(--color-steel)', fontSize: 13 }} />
          <YAxis width={34} allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: 'var(--color-steel)', fontSize: 13 }} />
          <Tooltip
            isAnimationActive={false}
            cursor={{ fill: 'var(--color-rail)', fillOpacity: 0.4 }}
            content={({ payload }) => {
              const item = payload[0]?.payload as Props['weeks'][number] | undefined;
              return item ? <ChartTooltip title={`Woche ab ${formatDate(item.week, 'short')}`} value={`${formatNumber(item.value)} ${unit}`} /> : null;
            }}
          />
          <Bar
            dataKey="value"
            maxBarSize={28}
            isAnimationActive={false}
            shape={(props: BarShapeProps) => (
              <Rectangle {...props} radius={[3, 3, 0, 0]} fill={lastIsRunning && props.index === weeks.length - 1 ? 'var(--color-plate-soft)' : 'var(--color-plate)'} />
            )}
          />
        </BarChart>
      </div>
      <DataTable caption={title} columns={['Woche ab', unit]} rows={weeks.map(({ week, value }) => [formatDate(week, 'short'), formatNumber(value)])} />
    </figure>
  );
}
