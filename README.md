# Workout-Export-Auswertung

WebApp, die den CSV-Export von Hevy im Browser auswertet. Kein Backend, kein Login, keine Daten verlassen das Gerät.

## Entwicklung

```
npm install
npx playwright install chromium webkit
npm run dev
npm run check
```

`npm run check` führt Typprüfung, ESLint, Vitest und Playwright aus und muss vor jedem Merge grün sein. Der Plan steht in [PLAN.md](PLAN.md).

Echte Exporte gehören nicht ins Repo. Testdaten in `tests/fixtures/` sind erfunden.
