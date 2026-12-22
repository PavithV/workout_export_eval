const longDate = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const shortDate = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'UTC' });

const monthYear = new Intl.DateTimeFormat('de-DE', { month: 'short', year: '2-digit', timeZone: 'UTC' });
const longMonthYear = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const FORMATS = { long: longDate, short: shortDate, month: monthYear, monthLong: longMonthYear };

/** Nimmt 'YYYY-MM-DD' oder 'YYYY-MM-DDTHH:mm' und zeigt genau diesen Tag, egal in welcher Zeitzone. */
export function formatDate(iso: string, style: keyof typeof FORMATS = 'long'): string {
  return FORMATS[style].format(new Date(`${iso.slice(0, 10)}T00:00Z`));
}
