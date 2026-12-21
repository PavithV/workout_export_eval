import { recordsFor } from '@/analysis/records';
import type { Session } from '@/analysis/strength';
import { formatDate } from '@/domain/dates';
import type { WeightUnit } from '@/domain/units';
import { formatRecord, formatSet, RECORD_LABELS } from './records';

export function RecordTable({ exercise, sessions, unit }: { exercise: string; sessions: Session[]; unit: WeightUnit }) {
  const { current } = recordsFor(exercise, sessions);
  if (current.length === 0) return null;
  return (
    <table className="mt-10 w-full max-w-3xl text-left">
      <caption className="pb-2 text-left font-bold">Deine Bestwerte</caption>
      <tbody>
        {current.map(({ kind, value, set, start }) => (
          <tr key={kind} className="border-t border-rail align-baseline">
            <th scope="row" className="py-3 pr-4 font-normal">
              {RECORD_LABELS[kind]}
            </th>
            <td className="py-3 pr-4 text-right text-xl font-bold whitespace-nowrap sm:text-2xl">{formatRecord(kind, value, unit)}</td>
            <td className="py-3 text-right text-sm text-steel">
              {kind !== 'reps' && <span className="block whitespace-nowrap">{formatSet(set, unit)}</span>}
              <span className="block whitespace-nowrap">{formatDate(start, 'short')}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
