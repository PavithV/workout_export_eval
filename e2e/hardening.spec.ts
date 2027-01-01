import { expect, test, type Page } from '@playwright/test';
import { exerciseSelect, upload } from './helpers';

const HEADER = 'title,start_time,end_time,exercise_title,set_index,set_type,weight_kg,reps';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 20 Sätze pro Tag */
function largeExport(days: number): string {
  const rows = [HEADER];
  for (let i = 0; i < days; i++) {
    const date = new Date(Date.UTC(2012, 0, 1 + i));
    const day = `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()] ?? ''} ${date.getUTCFullYear()}`;
    for (const exercise of ['Bench Press (Barbell)', 'Squat (Barbell)', 'Lat Pulldown (Cable)', 'Eigene Übung']) {
      for (let set = 0; set < 5; set++) rows.push(`Training,"${day}, 18:00","${day}, 19:00",${exercise},${set},normal,${40 + (i % 60)},${5 + set}`);
    }
  }
  return rows.join('\n');
}

const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// Ziel sind 10 s auf einem ruhigen Gerät. Die Grenze ist weiter, weil hier mehrere Browser zugleich laufen.
test('100.000 Sätze werden ausgewertet und bleiben bedienbar', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/');
  await expect(page.locator('input[type=file]')).toBeEnabled();
  await upload(page, { name: 'gross.csv', content: largeExport(5000) });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('5.000 Einheiten, 100.000 Sätze', { timeout: 30_000 });
  await expect(page.getByRole('list', { name: 'Nicht zugeordnete Übungen' })).toContainText('Eigene Übung, 25.000 Sätze');
  await exerciseSelect(page).selectOption('Squat (Barbell)');
  await expect(page.getByRole('table', { name: 'Deine Bestwerte' })).toContainText('99 kg');
});

test('Auswertung läuft offline und ohne eine einzige Anfrage', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.locator('input[type=file]')).toBeEnabled();
  await page.waitForLoadState('networkidle');
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await context.setOffline(true);

  await upload(page, 'hevy-nine-weeks.csv');
  await page.getByRole('combobox', { name: 'Garagen-Rudern' }).selectOption({ label: 'Rücken' });
  await exerciseSelect(page).selectOption('Triceps Pushdown');
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(6);
  expect(requests).toEqual([]);
});

test('beim Laden der Seite wird nur der eigene Host angefragt, fremde blockiert der Browser', async ({ page, baseURL }) => {
  const hosts = new Set<string>();
  page.on('request', (request) => hosts.add(new URL(request.url()).origin));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect([...hosts]).toEqual([baseURL]);

  const violation = await page.evaluate(
    () =>
      new Promise<string>((resolve) => {
        document.addEventListener('securitypolicyviolation', (event) => {
          resolve(event.effectiveDirective);
        });
        fetch('https://example.com/').catch(() => undefined);
      }),
  );
  expect(violation).toBe('connect-src');
});

test('nichts ragt seitlich heraus, auch nicht mit sehr langen Namen', async ({ page }) => {
  await page.goto('/');
  expect(await overflow(page)).toBe(0);
  const name = 'Sehrlangerübungsnameohneleerzeichen'.repeat(4);
  await upload(page, {
    name: 'lang.csv',
    content: [HEADER, ...[5, 12].map((day) => `Test,"${day} Jan 2026, 18:00","${day} Jan 2026, 19:00",${name},0,normal,${day * 1000},5`), 'Test,kaputt,,X,0,normal,1,1'].join('\n'),
  });
  await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
  for (const summary of await page.locator('summary').all()) await summary.click();
  await page.getByRole('button', { name: '12 Training' }).click();
  await expect(page.getByRole('region', { name: '12. Januar 2026' })).toContainText(name);
  expect(await overflow(page)).toBe(0);
  await page.setViewportSize({ width: 320, height: 700 });
  expect(await overflow(page)).toBe(0);
});

test('Upload per Tastatur, danach steht der Fokus beim Ergebnis', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('input[type=file]')).toBeEnabled();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Export auswählen' })).toBeFocused();
  const chooser = page.waitForEvent('filechooser');
  await page.keyboard.press('Enter');
  await (await chooser).setFiles('tests/fixtures/hevy-basic.csv');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
});
