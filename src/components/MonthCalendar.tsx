import { daysInMonth } from '@/analysis/periodReport';
import { weekStart } from '@/analysis/weeks';

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

interface Props {
  month: string;
  days: string[];
  selected: string | null;
  onSelect: (day: string | null) => void;
}

/** Kalenderblatt eines Monats ('YYYY-MM'), Trainingstage sind als Scheibe markiert und lassen sich auf- und zuklappen. */
export function MonthCalendar({ month, days, selected, onSelect }: Props) {
  const trained = new Map(days.map((day) => [Number(day.slice(8)), day]));
  const monday = weekStart(`${month}-01`);
  // Liegt der Montag im Vormonat, sind so viele Felder vor dem Ersten leer.
  const blanks = monday.startsWith(month) ? 0 : daysInMonth(monday.slice(0, 7)) - Number(monday.slice(8)) + 1;
  const cells = [...Array.from({ length: blanks }, () => null), ...Array.from({ length: daysInMonth(month) }, (_, i) => i + 1)];
  const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  return (
    <table className="w-full max-w-sm table-fixed text-center">
      <caption className="mb-3 text-left font-bold">Trainingstage</caption>
      <thead className="text-sm text-steel">
        <tr>
          {WEEKDAYS.map((day) => (
            <th key={day} scope="col" className="pb-1 font-normal">
              {day}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week, row) => (
          <tr key={row}>
            {week.map((day, column) => {
              const date = trained.get(day ?? 0);
              const open = date === selected;
              return (
                <td key={column} className="py-0.5">
                  {date ? (
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => {
                        onSelect(open ? null : date);
                      }}
                      className={`inline-flex size-10 items-center justify-center rounded-full border-4 border-plate font-bold ${open ? 'bg-chalk text-plate' : 'bg-plate text-chalk hover:border-ink'}`}
                    >
                      {day}
                      <span className="sr-only"> Training</span>
                    </button>
                  ) : (
                    day !== null && <span className="inline-flex size-10 items-center justify-center text-steel">{day}</span>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
