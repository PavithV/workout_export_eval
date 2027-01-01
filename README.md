<div align="center">

# Workout-Export-Auswertung

**Dein Hevy-Training, Satz für Satz ausgewertet. Direkt im Browser.**

Kein Backend, kein Login, keine Daten verlassen das Gerät.

**[App öffnen: workoutexporteval.vercel.app](https://workoutexporteval.vercel.app)**

[![check](https://github.com/PavithV/workout_export_eval/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/PavithV/workout_export_eval/actions/workflows/check.yml)

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0F172A?style=for-the-badge&logo=tailwindcss)
![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-9-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)

<img src="docs/screenshot.png" alt="Körper von vorne und hinten, Muskeln nach Sätzen pro Woche eingefärbt, daneben dieselben Werte als Scheiben auf Hantelstangen" width="800">

<sub>Screenshot mit erfundenen Daten</sub>

</div>

## Was die App zeigt

| | Analyse | Inhalt |
|---|---|---|
| 📅 | **Übersicht** | Einheiten, Sätze und Dauer pro Woche, verglichen mit den vier Wochen davor |
| 💪 | **Sätze pro Muskel** | Wochenschnitt, Trainingstage, Anteil und Verlauf für zehn Muskelgruppen, dazu eine Körperansicht, die jeden Muskel nach Sätzen einfärbt. Hilfsmuskeln zählen als halber Satz oder auf Wunsch gar nicht, unbekannte Übungen ordnest du selbst zu. |
| 📈 | **Kraftverlauf** | Geschätztes 1RM und Volumen je Übung |
| 🏆 | **Rekorde** | Bestwerte je Übung und die neuesten Verbesserungen |
| 🔢 | **Wiederholungsbereiche** | Anteil der Sätze mit 1 bis 8, 9 bis 15 und über 15 Wiederholungen |
| 🗓️ | **Rückblick** | Ein Monat oder Jahr nach Wahl: Einheiten, Sätze, Dauer und Rekorde gegenüber dem Zeitraum davor, Kalender mit allen Übungen und Sätzen je Trainingstag, größte Steigerungen, meisttrainierte Muskeln und Übungen |

Gelesen werden Exporte der Hevy-App und der Hevy-Website auf Deutsch und Englisch, in kg oder lbs. Defekte Zeilen werden übersprungen und mit Zeilennummer und Grund angezeigt.

Formeln, Zählregeln und die Studien dahinter stehen in [PLAN.md](PLAN.md).

## Loslegen

```
npm install
npm run dev
```

Dann [localhost:3000](http://localhost:3000) öffnen und den CSV-Export aus Hevy auswählen. Zum Ausprobieren ohne eigene Daten liegt `tests/fixtures/hevy-nine-weeks.csv` bereit.

## Datenschutz

- Die Datei wird nur im Browser gelesen und nach dem Neuladen der Seite vergessen. Gespeichert werden allein deine eigenen Muskel-Zuordnungen, im `localStorage`.
- Nach dem Upload stellt die App keine einzige Anfrage. Eine Lint-Regel, eine Content-Security-Policy und ein Browser-Test sichern das ab.

## Technik

| Baustein | Wofür |
|---|---|
| [Next.js](https://nextjs.org) und [React](https://react.dev) | Oberfläche, als rein statischer Export |
| [TypeScript](https://www.typescriptlang.org) | strenge Typprüfung |
| [Tailwind CSS](https://tailwindcss.com) | Gestaltung |
| [Recharts](https://recharts.org) | Balken und Linien |
| [Papa Parse](https://www.papaparse.com) | CSV lesen, auch bei sehr großen Dateien |
| [Vitest](https://vitest.dev) und [Playwright](https://playwright.dev) | Unit-Tests und Browser-Tests in Chromium und WebKit |

```
Datei → CSV-Zeilen → Parser per Kopfzeile erkennen → gemeinsames Datenmodell → Analysen → Oberfläche
```

## Entwicklung

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver |
| `npm run check` | Typprüfung, ESLint, Vitest und Playwright. Muss vor jedem Merge grün sein. |
| `npm run build` | fertige Seite als statische Dateien in `out/` |
| `npm run preview` | gebaute Seite auf [localhost:3100](http://localhost:3100) ansehen |

Vor dem ersten `npm run check` einmal die Test-Browser installieren:

```
npx playwright install chromium webkit
```

### Weitere Apps anbinden

Eine neue App braucht einen Parser nach dem Muster von `src/import/hevy.ts`, einen Eintrag in `src/import/parsers.ts` und eigene Testdaten. Die Analysen kennen nur das gemeinsame Datenmodell in `src/domain/types.ts`.

Echte Exporte gehören nicht ins Repo. Testdaten in `tests/fixtures/` sind erfunden.
