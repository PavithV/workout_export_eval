import { expect, test } from '@playwright/test';
import { upload } from './helpers';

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
  await page.getByRole('combobox', { name: 'Übung' }).selectOption('Bench Press (Barbell)');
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
  await page.getByRole('combobox', { name: 'Übung' }).selectOption('Garagen-Rudern');
  const header = 'title,start_time,end_time,exercise_title,set_type,weight_kg,reps';
  await upload(page, { name: 'zweite.csv', content: `${header}\nTest,"5 Jan 2026, 18:00","5 Jan 2026, 18:45",Squat (Barbell),normal,100,5` });
  await expect(page.getByRole('combobox', { name: 'Übung' })).toHaveValue('Squat (Barbell)');
  await expect(page.getByRole('figure').filter({ hasText: 'Geschätztes 1RM' })).toBeVisible();
});

test('Bestwerte wechseln mit der Übung, neue Rekorde stehen oben', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Übung' }).selectOption('Bench Press (Barbell)');
  const bests = page.getByRole('table', { name: 'Deine Bestwerte' });
  await expect(bests.getByRole('row', { name: 'Höchstes Gewicht' })).toContainText('100 kg');
  // 100 × 8 = 800 kg
  await expect(bests.getByRole('row', { name: 'Meistes Volumen in einem Satz' })).toContainText('800 kg');

  await page.getByRole('combobox', { name: 'Übung' }).selectOption('Garagen-Rudern');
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
