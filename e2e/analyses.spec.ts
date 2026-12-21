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
