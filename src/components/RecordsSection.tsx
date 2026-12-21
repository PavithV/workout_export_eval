import { latestRecords } from '@/analysis/records';
import type { Session } from '@/analysis/strength';
import { formatDate } from '@/domain/dates';
import type { WeightUnit } from '@/domain/units';
import { formatRecord, formatSet } from './records';
import { Section } from './Section';

const LIMIT = 8;

export function RecordsSection({ sessions, unit }: { sessions: Map<string, Session[]>; unit: WeightUnit }) {
  const records = latestRecords(sessions, ['weight', 'reps'], LIMIT);
  return (
    <Section id="rekorde" title="Deine letzten Rekorde" intro="Mehr Gewicht als je zuvor in dieser Übung, oder mehr Wiederholungen, wenn du ohne Gewicht trainierst.">
      {records.length === 0 ? (
        <p>Noch keine. Der erste Wert einer Übung ist dein Ausgangswert, ab dann zählt jede Steigerung.</p>
      ) : (
        <ol className="max-w-3xl" aria-label="Letzte Rekorde">
          {records.map(({ exercise, kind, value, previous, set, start }) => (
            <li key={`${exercise}-${kind}-${start}`} className="flex items-baseline gap-4 border-t border-rail py-3">
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-record" />
              <span className="min-w-0 grow">
                <span className="block font-bold wrap-anywhere">{exercise}</span>
                <span className="block text-sm text-steel">
                  {formatDate(start)}
                  {kind === 'weight' && `, ${formatSet(set, unit)}`}
                </span>
              </span>
              <span className="text-right whitespace-nowrap">
                <span className="block text-xl font-bold">{formatRecord(kind, value, unit)}</span>
                <span className="block text-sm text-steel">vorher {formatRecord(kind, previous, unit)}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}
