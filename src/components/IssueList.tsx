import { formatNumber } from '@/domain/numbers';
import type { ImportIssue, IssueCode } from '@/domain/types';

const REASONS: Record<IssueCode, string> = {
  'broken-row': 'Zeile unvollständig oder beschädigt',
  exercise: 'Name der Übung fehlt',
  date: 'Startzeit nicht lesbar',
  number: 'Keine gültige Zahl',
  'empty-set': 'Satz ohne Werte',
  'set-type': 'Unbekannter Satztyp, als normaler Satz gezählt',
  rpe: 'RPE liegt nicht zwischen 1 und 10, Satz zählt ohne RPE',
};
const KEPT = new Set<IssueCode>(['set-type', 'rpe']);
const MAX_ROWS = 100;

export function IssueList({ issues }: { issues: ImportIssue[] }) {
  const kept = issues.filter((issue) => KEPT.has(issue.code)).length;
  const skipped = issues.length - kept;
  const summary = [
    skipped > 0 && `${formatNumber(skipped)} ${skipped === 1 ? 'Zeile' : 'Zeilen'} übersprungen`,
    kept > 0 && `${formatNumber(kept)} ${kept === 1 ? 'Wert' : 'Werte'} angepasst`,
  ].filter(Boolean);
  return (
    <details className="mt-6 max-w-3xl bg-chalk px-5 py-2">
      <summary className="py-2 font-bold">{summary.join(', ')}</summary>
      <table className="mb-3 w-full text-left text-sm">
        <caption className="sr-only">Auffällige Zeilen</caption>
        <thead className="text-steel">
          <tr>
            <th className="py-1 pr-4 font-normal">Zeile</th>
            <th className="py-1 pr-4 font-normal">Grund</th>
            <th className="py-1 font-normal">Inhalt</th>
          </tr>
        </thead>
        <tbody>
          {issues.slice(0, MAX_ROWS).map((issue, i) => (
            <tr key={i} className="border-t border-rail align-top">
              <td className="py-1.5 pr-4">{issue.line}</td>
              <td className="py-1.5 pr-4">{REASONS[issue.code]}</td>
              <td className="py-1.5 break-all">{issue.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {issues.length > MAX_ROWS && <p className="pb-3 text-sm">Gezeigt werden die ersten {MAX_ROWS}.</p>}
    </details>
  );
}
