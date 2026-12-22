import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:3100';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  // WebKit braucht lokal nach einer Pause bis zu 15 s für die ersten Seiten, die üblichen 5 s reichen dann nicht.
  expect: { timeout: 15_000 },
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: url, trace: 'retain-on-failure', locale: 'de-DE' },
  projects: [
    { name: 'mobile', use: { ...devices['iPhone 15'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url,
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
