import { CartesianGrid, Line, LineChart, ReferenceDot, Tooltip, XAxis, YAxis } from 'recharts';
import { formatDate } from '@/domain/dates';
import { formatNumber } from '@/domain/numbers';
import { ChartTooltip } from './ChartTooltip';
import { DataTable } from './DataTable';

export interface TimePoint {
  start: string;
  value: number;
  detail?: string;
}

interface Props {
  title: string;
  unit: string;
  points: TimePoint[];
  /** Hebt den höchsten Wert rot hervor. */
  markBest?: boolean;
  fromZero?: boolean;
}

export function TimeLine({ title, unit, points, markBest = false, fromZero = false }: Props) {
  const data = points.map((point) => ({ ...point, time: Date.parse(`${point.start}Z`) }));
  const best = data.reduce<(typeof data)[number] | undefined>((top, point) => (top && top.value >= point.value ? top : point), undefined);
  const format = (value: number) => `${formatNumber(value)} ${unit}`;
  const month = (time: number) => formatDate(new Date(time).toISOString(), 'month');
  return (
    <figure className="min-w-0">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-bold">{title}</span>
        {markBest && best && (
          <span className="text-sm">
            <span aria-hidden="true" className="mr-1.5 inline-block size-2.5 rounded-full bg-record" />
            Bestwert {format(best.value)}
          </span>
        )}
      </figcaption>
      <div aria-hidden="true" className="mt-3">
        <LineChart responsive data={data} className="h-64 w-full" margin={{ top: 24, right: 12, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <CartesianGrid vertical={false} stroke="var(--color-rail)" />
          <XAxis dataKey="time" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={month} minTickGap={48} tickLine={false} axisLine={{ stroke: 'var(--color-steel)' }} tick={{ fill: 'var(--color-steel)', fontSize: 13 }} />
          <YAxis width={48} domain={[fromZero ? 0 : 'auto', 'auto']} tickFormatter={(value: number) => formatNumber(value)} tickLine={false} axisLine={false} tick={{ fill: 'var(--color-steel)', fontSize: 13 }} />
          <Tooltip
            isAnimationActive={false}
            cursor={{ stroke: 'var(--color-steel)' }}
            content={({ payload }) => {
              const point = payload[0]?.payload as TimePoint | undefined;
              return point ? <ChartTooltip title={[formatDate(point.start), point.detail].filter(Boolean).join(', ')} value={format(point.value)} /> : null;
            }}
          />
          <Line dataKey="value" type="linear" stroke="var(--color-plate)" strokeWidth={2} dot={data.length < 40 ? { r: 3, fill: 'var(--color-plate)' } : false} activeDot={{ r: 5 }} isAnimationActive={false} />
          {markBest && best && (
            <ReferenceDot x={best.time} y={best.value} r={6} fill="var(--color-record)" stroke="var(--color-floor)" strokeWidth={2} />
          )}
        </LineChart>
      </div>
      <DataTable
        caption={title}
        columns={['Datum', unit, ...(points.some((point) => point.detail) ? ['Satz'] : [])]}
        rows={points.toReversed().map(({ start, value, detail }) => [formatDate(start), formatNumber(value), ...(detail ? [detail] : [])])}
      />
    </figure>
  );
}
