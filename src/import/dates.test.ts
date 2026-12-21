import { expect, test } from 'vitest';
import { formatDate } from '@/domain/dates';
import { minutesBetween, parseHevyDate } from './dates';

test.each([
  ['App, Englisch', '5 Sep 2026, 18:10', '2026-09-05T18:10'],
  ['App, Deutsch', '5 Sept. 2026, 18:10', '2026-09-05T18:10'],
  ['App, Deutsch, Umlaut', '1 März 2026, 07:05', '2026-03-01T07:05'],
  ['App, Deutsch, Dezember', '31 Dez. 2025, 23:59', '2025-12-31T23:59'],
  ['Website, Englisch, Nachmittag', 'Sep 5, 2026, 6:10 PM', '2026-09-05T18:10'],
  ['Website, schmales Leerzeichen vor PM', 'Sep 5, 2026, 6:10\u202FPM', '2026-09-05T18:10'],
  ['Website, Mitternacht', 'Sep 5, 2026, 12:05 AM', '2026-09-05T00:05'],
  ['Website, Mittag', 'Sep 5, 2026, 12:05 PM', '2026-09-05T12:05'],
  ['Website, Deutsch', '05.09.2026, 18:10', '2026-09-05T18:10'],
  ['Schalttag', '29 Feb 2028, 10:00', '2028-02-29T10:00'],
  ['Stunde, die bei der Zeitumstellung in New York fehlt', '8 Mar 2026, 02:30', '2026-03-08T02:30'],
])('%s', (_, text, expected) => {
  expect(parseHevyDate(text)).toBe(expected);
});

test.each(['', '31 Feb 2026, 10:00', '29.02.2026, 10:00', '05.13.2026, 10:00', '5 août 2026, 18:10', '5 Sep 2026, 25:00', 'Sep 5, 2026, 13:10 PM', '2026'])(
  '"%s" ist kein lesbares Datum',
  (text) => {
    expect(parseHevyDate(text)).toBeNull();
  },
);

test('jeder Monat wird auf Englisch und Deutsch erkannt', () => {
  const english = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const german = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];
  for (const names of [english, german]) {
    expect(names.map((name) => parseHevyDate(`1 ${name} 2026, 10:00`)?.slice(5, 7))).toEqual([
      '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12',
    ]);
  }
});

test('Dauer über Mitternacht: 23:30 bis 00:20 = 30 + 20 = 50 Minuten', () => {
  expect(minutesBetween('2026-01-12T23:30', '2026-01-13T00:20')).toBe(50);
});

test('Anzeige bleibt am selben Tag, egal in welcher Zeitzone', () => {
  expect(formatDate('2026-09-05T00:05')).toBe('5. September 2026');
  expect(formatDate('2026-09-05', 'short')).toBe('05.09.26');
});
