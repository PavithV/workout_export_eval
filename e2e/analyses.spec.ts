import { expect, test } from '@playwright/test';
import { exerciseSelect, upload } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await upload(page, 'hevy-nine-weeks.csv');
});

test('Übersicht vergleicht die letzten vier Wochen mit den vier davor', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Vergleich der letzten Wochen' });
  await expect(table.getByRole('row', { name: 'Einheiten pro Woche' }).getByRole('cell')).toHaveText(['1', '1']);
  await expect(table.getByRole('row', { name: 'Sätze pro Woche' }).getByRole('cell')).toHaveText(['7', '6']);
  await expect(table.getByRole('row', { name: 'Mittlere Dauer' }).getByRole('cell')).toHaveText(['60 min', '45 min']);
});

test('Kraftverlauf zeigt für jede Einheit den besten Satz', async ({ page }) => {
  await exerciseSelect(page).selectOption('Bench Press (Barbell)');
  const chart = page.getByRole('figure').filter({ hasText: 'Geschätztes 1RM' });
  await chart.getByText('Werte als Tabelle').click();
  const latest = chart.getByRole('row').nth(1);
  // Letzte Woche 100 kg: 100 × 5 ergibt 112,5 kg, 100 × 8 ergibt 3600 / 29 = 124,1 kg
  await expect(latest.getByRole('cell')).toHaveText(['2. März 2026', '124,1', '100 kg × 8']);
});

test('lbs-Export zeigt Gewichte in lbs', async ({ page }) => {
  await upload(page, 'hevy-german-lbs.csv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2 Einheiten, 3 Sätze');
  const chart = page.getByRole('figure').filter({ hasText: 'Geschätztes 1RM' });
  await chart.getByText('Werte als Tabelle').click();
  // 225 × 36 / 32 = 253,125 lbs
  await expect(chart.getByRole('row').nth(1).getByRole('cell')).toHaveText(['5. März 2026', '253,1', '225 lbs × 5']);
});

test('nach dem Laden einer anderen Datei mit gleichem Start passt die Übungsauswahl', async ({ page }) => {
  await exerciseSelect(page).selectOption('Garagen-Rudern');
  const header = 'title,start_time,end_time,exercise_title,set_type,weight_kg,reps';
  await upload(page, { name: 'zweite.csv', content: `${header}\nTest,"5 Jan 2026, 18:00","5 Jan 2026, 18:45",Squat (Barbell),normal,100,5` });
  await expect(exerciseSelect(page)).toHaveValue('Squat (Barbell)');
  await expect(page.getByRole('figure').filter({ hasText: 'Geschätztes 1RM' })).toBeVisible();
});

test('Bestwerte wechseln mit der Übung, neue Rekorde stehen oben', async ({ page }) => {
  await exerciseSelect(page).selectOption('Bench Press (Barbell)');
  const bests = page.getByRole('table', { name: 'Deine Bestwerte' });
  await expect(bests.getByRole('row', { name: 'Höchstes Gewicht' })).toContainText('100 kg');
  // 100 × 8 = 800 kg
  await expect(bests.getByRole('row', { name: 'Meistes Volumen in einem Satz' })).toContainText('800 kg');

  await exerciseSelect(page).selectOption('Garagen-Rudern');
  await expect(bests.getByRole('row', { name: 'Höchstes Gewicht' })).toContainText('50 kg');

  const first = page.getByRole('list', { name: 'Letzte Rekorde' }).getByRole('listitem').first();
  await expect(first).toContainText('Bench Press (Barbell)');
  await expect(first).toContainText('100 kg');
  await expect(first).toContainText('vorher 97,5 kg');
});

test('Sätze pro Muskel zählen Hilfsmuskeln halb und nennen unbekannte Übungen', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Sätze pro Muskel und Woche' });
  // Je Woche 3× Bankdrücken, 2× Trizepsdrücken, 1× Plank: Trizeps 2 + 3 × 0,5 = 3,5
  await expect(table.getByRole('row', { name: 'Trizeps' })).toContainText('3,5');
  await expect(table.getByRole('row', { name: 'Brust' })).toContainText('3');
  await expect(table.getByRole('row', { name: 'Rumpf' })).toContainText('1');
  // 4 Wochen × 1 + 5 Wochen × 2 = 14 Sätze
  await expect(page.getByRole('list', { name: 'Nicht zugeordnete Übungen' })).toContainText('Garagen-Rudern, 14 Sätze');
});

test('Tabelle zeigt je Muskel auch Trainingstage und Anteil', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Sätze pro Muskel und Woche' });
  // Je Woche ein Training mit Brust 3 + Trizeps 3,5 + Schultern 1,5 + Rumpf 1 = 9 Sätzen: 3,5 / 9 = 38,9 %, 3 / 9 = 33,3 %
  await expect(table.getByRole('row', { name: 'Trizeps' }).getByRole('cell')).toHaveText(['3,5', '1', '39 %', '']);
  await expect(table.getByRole('row', { name: 'Brust' }).getByRole('cell')).toHaveText(['3', '1', '33 %', '']);
  await expect(table.getByRole('row', { name: 'Waden' }).getByRole('cell')).toHaveText(['0', '0', '0 %', '']);
});

test('Tippen auf einen Muskel am Körper zeigt seine Werte und seinen Verlauf', async ({ page }) => {
  const body = page.getByRole('figure').filter({ hasText: 'Sätze pro Woche am Körper' });
  await expect(body).toContainText('Trizeps: 3,5 Sätze pro Woche an 1 Tag, 39 % aller Sätze');

  await body.locator('[data-muscle=chest] path').first().click();
  await expect(body).toContainText('Brust: 3 Sätze pro Woche an 1 Tag, 33 % aller Sätze');
  await expect(page.getByRole('combobox', { name: 'Verlauf für' })).toHaveValue('chest');

  // Umgekehrt folgt der Körper der Auswahl, so geht es auch per Tastatur.
  await page.getByRole('combobox', { name: 'Verlauf für' }).selectOption('Waden');
  await expect(body).toContainText('Waden: kein Satz in diesem Zeitraum');
});

test('Hilfsmuskeln lassen sich aus der Zählung nehmen und wieder dazunehmen', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Sätze pro Muskel und Woche' });
  const sets = (muscle: string) => table.getByRole('row', { name: muscle }).getByRole('cell').first();
  const toggle = page.getByRole('checkbox', { name: 'Hilfsmuskeln als halben Satz mitzählen' });
  await page.getByRole('combobox', { name: 'Verlauf für' }).selectOption('Trizeps');
  const chart = page.getByRole('figure').filter({ hasText: 'Trizeps: Sätze je Woche' });
  await chart.getByText('Werte als Tabelle').click();
  const latestWeek = chart.getByRole('row').nth(1).getByRole('cell').last();
  await expect(toggle).toBeChecked();
  await expect(sets('Trizeps')).toHaveText('3,5');
  await expect(latestWeek).toHaveText('3,5');

  // Je Woche bleiben nur die 2× Trizepsdrücken, das Bankdrücken zählt allein für die Brust.
  await toggle.uncheck();
  await expect(sets('Trizeps')).toHaveText('2');
  await expect(sets('Schultern')).toHaveText('0');
  await expect(sets('Brust')).toHaveText('3');
  await expect(latestWeek).toHaveText('2');

  await toggle.check();
  await expect(sets('Trizeps')).toHaveText('3,5');
});

test('eigene Zuordnung zählt sofort, bleibt nach dem Neuladen und lässt sich zurücknehmen', async ({ page }) => {
  const back = page.getByRole('table', { name: 'Sätze pro Muskel und Woche' }).getByRole('row', { name: 'Rücken' });
  const unassigned = page.getByRole('list', { name: 'Nicht zugeordnete Übungen' });
  await expect(back.getByRole('cell').first()).toHaveText('0');

  await unassigned.getByRole('combobox', { name: 'Garagen-Rudern' }).selectOption({ label: 'Rücken' });
  await expect(back.getByRole('cell').first()).toHaveText('2');
  await expect(unassigned).toHaveCount(0);

  await page.reload();
  await upload(page, 'hevy-nine-weeks.csv');
  await expect(back.getByRole('cell').first()).toHaveText('2');

  await page.getByText('Zuordnung aller Übungen ansehen und ändern').click();
  await page.getByRole('list', { name: 'Alle Übungen' }).getByRole('combobox', { name: 'Garagen-Rudern' }).selectOption('');
  await expect(back.getByRole('cell').first()).toHaveText('0');
  await expect(unassigned).toBeVisible();
});

test('ohne localStorage bleibt die Auswertung nutzbar', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError');
      },
    });
  });
  await page.reload();
  await upload(page, 'hevy-nine-weeks.csv');
  await page.getByRole('combobox', { name: 'Garagen-Rudern' }).selectOption({ label: 'Rücken' });
  await page.getByText('Zuordnung aller Übungen ansehen und ändern').click();
  await expect(page.getByText('Dein Browser lässt das Speichern nicht zu')).toBeVisible();
});

test('Wiederholungsbereiche gesamt und je Übung', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Anteil der Sätze je Wiederholungsbereich' });
  // 9 Wochen: 3× Bankdrücken bis 8; Trizeps 12 und Rudern 10 plus 5× Rudern 9; Trizeps 16
  // 27 / 23 / 9 von 59 Sätzen = 46 %, 39 %, 15 %
  await expect(table.getByRole('row').nth(0)).toContainText('27 Sätze46 %');
  await expect(table.getByRole('row').nth(1)).toContainText('23 Sätze39 %');
  await expect(table.getByRole('row').nth(2)).toContainText('9 Sätze15 %');

  await page.getByRole('combobox', { name: 'Sätze aus' }).selectOption('Triceps Pushdown');
  await expect(table.getByRole('row').nth(0)).toContainText('0 Sätze0 %');
  await expect(table.getByRole('row').nth(1)).toContainText('9 Sätze50 %');
});

test('Rückblick startet beim letzten vollen Monat und wechselt zum Jahr', async ({ page }) => {
  const section = page.locator('#rueckblick');
  const totals = section.getByRole('table', { name: 'Kennzahlen des Zeitraums' });
  const period = section.getByRole('combobox', { name: 'Zeitraum' });
  await expect(period).toHaveValue('2026-02');
  // Vier Montage im Februar mit je 3 + 2 + 2 = 7 Sätzen, Plank hat keine Wiederholungen
  await expect(totals.getByRole('row', { name: 'Einheiten' }).getByRole('cell')).toHaveText(['4']);
  await expect(totals.getByRole('row', { name: 'Sätze' }).getByRole('cell')).toHaveText(['28']);
  await expect(section.getByText('Kein Vergleich, weil deine Datei erst am 5. Januar 2026 beginnt.')).toBeVisible();
  await expect(section.getByRole('table', { name: 'Trainingstage' }).getByRole('cell', { name: 'Training' })).toHaveText(['2 Training', '9 Training', '16 Training', '23 Training']);
  await expect(section.getByRole('list', { name: 'Größte Steigerungen' })).toContainText('Bench Press (Barbell)97,5 kgvorher 87,5 kg');

  await period.selectOption('2026');
  // 4 + 4 + 1 Einheiten, 4 × 6 + 5 × 7 = 59 Sätze
  await expect(totals.getByRole('row', { name: 'Einheiten' }).getByRole('cell')).toHaveText(['9']);
  await expect(totals.getByRole('row', { name: 'Sätze' }).getByRole('cell')).toHaveText(['59']);
  await expect(section.getByText('2026 gilt als laufend')).toBeVisible();
  const months = section.getByRole('figure').filter({ hasText: 'Einheiten je Monat' });
  await months.getByText('Werte als Tabelle').click();
  await expect(months.getByRole('row').filter({ hasText: 'Februar 2026' })).toContainText('4');
});

test('Rückblick vergleicht einen vollen Monat mit dem davor', async ({ page }) => {
  const header = 'title,start_time,end_time,exercise_title,set_type,weight_kg,reps';
  const row = (day: string, weight: number) => `Test,"${day}, 18:00","${day}, 18:45",Squat (Barbell),normal,${String(weight)},5`;
  await upload(page, { name: 'zwei-monate.csv', content: [header, row('1 Jan 2026', 100), row('3 Feb 2026', 105), row('28 Feb 2026', 110)].join('\n') });
  const totals = page.getByRole('table', { name: 'Kennzahlen des Zeitraums' });
  await expect(totals.getByRole('columnheader')).toHaveText(['Februar 2026', 'Januar 2026']);
  await expect(totals.getByRole('row', { name: 'Einheiten' }).getByRole('cell')).toHaveText(['2', '1']);
  await expect(totals.getByRole('row', { name: 'Neue Rekorde' }).getByRole('cell')).toHaveText(['2', '0']);
});

test('Antippen eines Trainingstags zeigt Übungen und Sätze, erneutes Antippen schließt sie', async ({ page }) => {
  const section = page.locator('#rueckblick');
  const day = section.getByRole('button', { name: '23 Training' });
  const details = section.getByRole('region', { name: '23. Februar 2026' });
  await day.click();
  await expect(day).toHaveAttribute('aria-expanded', 'true');
  await expect(details).toContainText('Ganzkörper');
  await expect(details).toContainText('18:00 Uhr, 60 min');
  await expect(details.getByRole('table')).toHaveCount(4);
  await expect(details.getByRole('table', { name: 'Bench Press (Barbell)' }).getByRole('row')).toHaveText([
    'Warm-up40 kg × 10',
    'Satz 197,5 kg × 5',
    'Satz 297,5 kg × 5',
    'Satz 397,5 kg × 8',
  ]);
  await expect(details.getByRole('table', { name: 'Plank' }).getByRole('row')).toHaveText(['Satz 11:00 min']);

  await section.getByRole('button', { name: '16 Training' }).click();
  await expect(section.getByRole('region', { name: '16. Februar 2026' })).toContainText('95 kg × 8');
  await expect(details).toHaveCount(0);

  await section.getByRole('button', { name: '16 Training' }).click();
  await expect(section.getByRole('region', { name: '16. Februar 2026' })).toHaveCount(0);

  await day.click();
  await section.getByRole('combobox', { name: 'Zeitraum' }).selectOption('2026-01');
  await expect(details).toHaveCount(0);
});

test('Trainingstag zeigt alle Einheiten des Tages und nennt besondere Sätze', async ({ page }) => {
  const header = 'title,start_time,end_time,exercise_title,set_index,set_type,weight_kg,reps';
  const row = (title: string, time: string, set: string) => `${title},"5 Jan 2026, ${time}",,Squat (Barbell),${set}`;
  await upload(page, {
    name: 'zwei-einheiten.csv',
    content: [header, row('Früh', '07:05', '0,normal,100,5'), row('Früh', '07:05', '1,dropset,80,6'), row('Früh', '07:05', '2,failure,90,7'), row('Spät', '19:30', '0,normal,60,10')].join('\n'),
  });
  await page.getByRole('button', { name: '5 Training' }).click();
  const details = page.getByRole('region', { name: '5. Januar 2026' });
  await expect(details.getByRole('heading', { level: 4 })).toHaveText(['Früh', 'Spät']);
  // Ohne Endzeit keine Dauer
  await expect(details.getByText('Uhr')).toHaveText(['07:05 Uhr', '19:30 Uhr']);
  // Das Drop-Set verlängert Satz 1, danach kommt Satz 2
  await expect(details.getByRole('row')).toHaveText(['Satz 1100 kg × 5', 'Drop-Set80 kg × 6', 'Satz 290 kg × 7bis zum Versagen', 'Satz 160 kg × 10']);
});

test('nach dem Upload sind alle Analysen da', async ({ page }) => {
  for (const name of [
    'Wie regelmäßig du trainierst',
    'Wie viele Sätze jeder Muskel bekommt',
    'Wie sich deine Kraft entwickelt',
    'Deine letzten Rekorde',
    'In welchem Wiederholungsbereich du trainierst',
    'Dein Monat und dein Jahr im Rückblick',
  ]) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }
});
