interface Props<T> {
  caption: string;
  /** Der zweite Zeitraum fehlt, wenn es keinen Vergleich gibt. */
  periods: { label: string; values: T }[];
  rows: { label: string; value: (period: T) => string }[];
}

/** Kennzahlen eines Zeitraums, groß, daneben zum Vergleich der Zeitraum davor. */
export function CompareTable<T>({ caption, periods, rows }: Props<T>) {
  return (
    <table className="w-full max-w-3xl text-left">
      <caption className="sr-only">{caption}</caption>
      <thead className="align-bottom text-sm text-steel">
        <tr>
          <td />
          {periods.map(({ label }) => (
            <th key={label} scope="col" className="pb-2 pl-4 text-right font-normal">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ label, value }) => (
          <tr key={label} className="border-t border-rail align-baseline">
            <th scope="row" className="py-3 font-normal">
              {label}
            </th>
            {periods.map((period, i) => (
              <td
                key={period.label}
                className={`py-3 pl-4 text-right whitespace-nowrap ${i === 0 ? 'text-2xl font-bold sm:text-3xl' : 'text-lg text-steel'}`}
              >
                {value(period.values)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
