import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Bewusst nicht UTC und mit Sommerzeit, damit Zeitzonenfehler auffallen.
process.env.TZ = 'America/New_York';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { include: ['src/**/*.test.ts'] },
});
