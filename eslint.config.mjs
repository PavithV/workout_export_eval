import next from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const noUpload = 'Trainingsdaten verlassen das Gerät nicht: keine Netzwerkaufrufe im App-Code.';

export default defineConfig([
  globalIgnores(['.next/', 'out/', 'next-env.d.ts', 'playwright-report/', 'test-results/']),
  ...next,
  ...nextTypescript,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    // Zahlen ohne formatNumber() erscheinen ohne Tausenderpunkt und mit Dezimalpunkt.
    files: ['src/components/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: false }],
      'no-restricted-syntax': [
        'error',
        {
          selector: ":matches(JSXElement, JSXFragment) > JSXExpressionContainer > MemberExpression[property.name='length']",
          message: 'Zahlen im Text mit formatNumber() ausgeben.',
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-globals': [
        'error',
        ...['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'].map((name) => ({ name, message: noUpload })),
      ],
      'no-restricted-properties': [
        'error',
        { object: 'navigator', property: 'sendBeacon', message: noUpload },
        ...['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'].flatMap((property) =>
          ['window', 'globalThis'].map((object) => ({ object, property, message: noUpload })),
        ),
      ],
    },
  },
]);
