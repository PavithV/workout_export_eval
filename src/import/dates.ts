const MONTHS: Partial<Record<string, number>> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

function toLocalIso(year: number, month: number, day: number, hour: number, minute: number): string | null {
  const iso = new Date(Date.UTC(year, month - 1, day, hour, minute)).toISOString().slice(0, 16);
  const pad = (value: number) => String(value).padStart(2, '0');
  // Gibt es das Datum nicht (31. Februar), rollt Date.UTC weiter und der Vergleich schlägt fehl.
  return iso === `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}` ? iso : null;
}

/** Bewusst ohne Date.parse, weil das je nach Browser anders liest. */
export function parseHevyDate(text: string): string | null {
  const app = /^(\d{1,2}) (\p{L}+) (\d{4}), (\d{1,2}):(\d{2})$/u.exec(text);
  if (!app) return null;
  const [, day, monthName = '', year, hour, minute] = app;
  const month = MONTHS[monthName.slice(0, 3).toLowerCase()];
  return month === undefined ? null : toLocalIso(Number(year), month, Number(day), Number(hour), Number(minute));
}

export function minutesBetween(start: string, end: string): number {
  return (Date.parse(`${end}Z`) - Date.parse(`${start}Z`)) / 60_000;
}
