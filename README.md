# Workout-Export-Auswertung

WebApp, die den Workout-Export von Hevy im Browser auswertet. Kein Backend, kein Login, keine Daten verlassen das Gerät.

- Einheiten, Sätze und Dauer pro Woche
- Sätze pro Muskel und Woche, mit eigener Zuordnung für unbekannte Übungen
- Kraftverlauf je Übung (geschätztes 1RM) und Volumen
- Persönliche Rekorde
- Verteilung der Wiederholungsbereiche

Gelesen werden Exporte der Hevy-App und der Hevy-Website auf Deutsch und Englisch, in kg oder lbs. Formeln, Zählregeln und die Studien dahinter stehen in [PLAN.md](PLAN.md).

## Entwicklung

```
npm install
npx playwright install chromium webkit
npm run dev
npm run check
```

`npm run check` führt Typprüfung, ESLint, Vitest und Playwright aus und muss vor jedem Merge grün sein. `npm run build` legt die fertige Seite als statische Dateien in `out/` ab.

## Weitere Apps

Eine neue App braucht einen Parser nach dem Muster von `src/import/hevy.ts`, einen Eintrag in `src/import/parsers.ts` und eigene Testdaten. Die Analysen kennen nur das gemeinsame Datenmodell in `src/domain/types.ts`.

Echte Exporte gehören nicht ins Repo. Testdaten in `tests/fixtures/` sind erfunden.
