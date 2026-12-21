const longDate = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const shortDate = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'UTC' });

/** Nimmt 'YYYY-MM-DD' oder 'YYYY-MM-DDTHH:mm' und zeigt genau diesen Tag, egal in welcher Zeitzone. */
export function formatDate(iso: string, style: 'long' | 'short' = 'long'): string {
  return (style === 'long' ? longDate : shortDate).format(new Date(`${iso.slice(0, 10)}T00:00Z`));
}
