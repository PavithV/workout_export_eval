import type { Page } from '@playwright/test';

export async function upload(page: Page, file: string | { name: string; content: string }) {
  await page.locator('input[type=file]').setInputFiles(
    typeof file === 'string'
      ? `tests/fixtures/${file}`
      : { name: file.name, mimeType: 'application/octet-stream', buffer: Buffer.from(file.content) },
  );
}
