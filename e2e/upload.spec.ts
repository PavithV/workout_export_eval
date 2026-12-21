import { expect, test } from '@playwright/test';
import { upload } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('Hevy-Export laden und Umfang sehen', async ({ page }) => {
  await upload(page, 'hevy-basic.csv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2 Einheiten, 5 Sätze');
  await expect(page.getByText('12. Januar 2026 bis 14. Januar 2026')).toBeVisible();
});

test('falsche Datei erklärt das Problem, danach klappt die richtige', async ({ page }) => {
  await upload(page, { name: 'urlaub.png', content: '\u0089PNG\r\n\u001a\n\u0000' });
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Das ist kein unterstützter Workout-Export');

  await upload(page, 'hevy-basic.csv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2 Einheiten, 5 Sätze');
  await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0);
});

test('eine falsche zweite Datei lässt die geladene Auswertung stehen', async ({ page }) => {
  await upload(page, 'hevy-basic.csv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2 Einheiten, 5 Sätze');
  await upload(page, { name: 'liste.csv', content: 'name,preis\nApfel,2' });
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2 Einheiten, 5 Sätze');
});

test('leere Datei bekommt eine eigene Meldung', async ({ page }) => {
  await upload(page, { name: 'leer.csv', content: '' });
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Die Datei enthält keine lesbaren Trainings');
});

test('defekte Zeilen werden mit Zeilennummer und Grund genannt, der Rest wird ausgewertet', async ({ page }) => {
  await upload(page, 'hevy-broken-rows.csv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('1 Einheit, 2 Sätze');
  await page.getByText('4 Zeilen übersprungen, 1 Wert angepasst').click();
  const issues = page.getByRole('table', { name: 'Auffällige Zeilen' });
  await expect(issues.getByRole('row')).toHaveCount(6);
  await expect(issues.getByRole('row').nth(1)).toContainText('3');
  await expect(issues.getByRole('row').nth(1)).toContainText('Startzeit nicht lesbar');
});

test('deutscher Export mit lbs wird gelesen', async ({ page }) => {
  await upload(page, 'hevy-german-lbs.csv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2 Einheiten, 3 Sätze');
  await expect(page.getByText('3. Dezember 2025 bis 5. März 2026')).toBeVisible();
});

test('bei zwei Dateien kurz nacheinander gewinnt die zuletzt gewählte, auch wenn die erste länger braucht', async ({ page }) => {
  await expect(page.locator('input[type=file]')).toBeEnabled();
  await page.evaluate(() => {
    const header = 'title,start_time,end_time,exercise_title,set_type,weight_kg,reps\n';
    const row = 'Alt,"5 Jan 2026, 18:00","5 Jan 2026, 18:45",Squat (Barbell),normal,100,5\n';
    const files = [new File([header + row.repeat(40_000)], 'alt.csv'), new File([header + row.repeat(2)], 'neu.csv')];
    const input = document.querySelector<HTMLInputElement>('input[type=file]');
    for (const file of files) {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      if (input) input.files = transfer.files;
      input?.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('1 Einheit, 2 Sätze');
  await page.waitForTimeout(1500);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('1 Einheit, 2 Sätze');
});

test('eine Auswahl kommt an, auch wenn währenddessen eine andere Datei fertig geladen wurde', async ({ page }) => {
  await expect(page.locator('input[type=file]')).toBeEnabled();
  // Dasselbe Element wie ein Dateidialog, der vor dem Laden geöffnet wurde.
  const openDialog = await page.locator('input[type=file]').elementHandle();
  await upload(page, 'hevy-basic.csv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2 Einheiten, 5 Sätze');
  await openDialog.setInputFiles('tests/fixtures/hevy-german-lbs.csv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2 Einheiten, 3 Sätze');
});
