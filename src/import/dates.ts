/** Englische und deutsche Monate, erkannt an den ersten drei Buchstaben. */
const MONTHS = new Map(
  [['jan'], ['feb'], ['mar', 'mär'], ['apr'], ['may', 'mai'], ['jun'], ['jul'], ['aug'], ['sep'], ['oct', 'okt'], ['nov'], ['dec', 'dez']].flatMap(
    (names, i) => names.map((name) => [name, i + 1] as const),
  ),
);

function toLocalIso(year: number, month: number, day: number, hour: number, minute: number): string | null {
  const iso = new Date(Date.UTC(year, month - 1, day, hour, minute)).toISOString().slice(0, 16);
  const pad = (value: number) => String(value).padStart(2, '0');
  // Gibt es das Datum nicht (31. Februar), rollt Date.UTC weiter und der Vergleich schlägt fehl.
  return iso === `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}` ? iso : null;
}

const FORMATS = [
  // Hevy-App: "5 Sep 2026, 18:10" und "5 Sept. 2026, 18:10"
  /^(?<day>\d{1,2})\.? (?<month>\p{L}+)\.? (?<year>\d{4}),? (?<hour>\d{1,2}):(?<minute>\d{2})$/u,
  // Hevy-Website, Englisch: "Sep 5, 2026, 6:10 PM"
  /^(?<month>\p{L}+)\.? (?<day>\d{1,2}), (?<year>\d{4}),? (?<hour>\d{1,2}):(?<minute>\d{2})\s(?<half>[AP]M)$/u,
  // Hevy-Website, Deutsch: "05.09.2026, 18:10"
  /^(?<day>\d{1,2})\.(?<month>\d{1,2})\.(?<year>\d{4}),? (?<hour>\d{1,2}):(?<minute>\d{2})$/u,
];

function to24Hours(hour: number, half: string | undefined): number {
  if (half === undefined) return hour;
  if (hour < 1 || hour > 12) return NaN;
  return (hour % 12) + (half === 'PM' ? 12 : 0);
}

/** Bewusst ohne Date.parse, weil das je nach Browser anders liest. */
export function parseHevyDate(text: string): string | null {
  const parts = FORMATS.map((format) => format.exec(text)?.groups).find((groups) => groups !== undefined);
  if (!parts) return null;
  const { day, month = '', year, hour, minute, half } = parts;
  const monthNumber = /^\d/.test(month) ? Number(month) : MONTHS.get(month.slice(0, 3).toLowerCase());
  const hours = to24Hours(Number(hour), half);
  if (monthNumber === undefined || Number.isNaN(hours)) return null;
  return toLocalIso(Number(year), monthNumber, Number(day), hours, Number(minute));
}

export function minutesBetween(start: string, end: string): number {
  return (Date.parse(`${end}Z`) - Date.parse(`${start}Z`)) / 60_000;
}
