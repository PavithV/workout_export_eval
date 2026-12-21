# Plan: Workout-Export-Auswertung

Stand: 21.12.2026. Status: freigegeben am 21.12.2026, in Umsetzung.

WebApp, in die man den CSV-Export einer Workout-App lädt und Trainingsanalysen bekommt. Alles läuft im Browser: kein Backend, kein Login, keine Daten verlassen das Gerät.

## Entscheidungen, die du mit der Freigabe bestätigst

| # | Frage | Vorschlag | Alternative |
|---|---|---|---|
| E1 | Wie zählen Drop-Sets bei „Sätze pro Muskel“? | Als Verlängerung des vorherigen Satzes, also **nicht** extra. Im Volumen zählen sie mit. | Jeder Drop-Set zählt als eigener Satz |
| E2 | Sprache der Oberfläche | Deutsch, ohne i18n-Framework | Englisch |
| E3 | Werden Daten gespeichert? | Trainingsdaten nur im Arbeitsspeicher, nach dem Neuladen lädt man die Datei erneut. Nur eigene Muskel-Zuordnungen liegen im `localStorage`. | Trainingsdaten lokal in IndexedDB |
| E4 | Deutsche Hevy-Exporte ab v1? | Ja: deutsche Datumsformate und deutsche Namen der Übungen im Katalog | Nur englische Exporte |

Zu E1: Die gefundenen Quellen klären die Zählweise nicht. Die Regel wird deshalb in der App angezeigt.

---

## 1. Recherche

**Belege:** [D] = offizielle Seite direkt gelesen, [S] = offizielle Seite nur als Suchauszug gesehen (Hevy und Fitbod blockieren automatische Abrufe), [T] = Drittquelle, [?] = nicht belegbar. Keine App wurde selbst getestet. Aufwand und Nutzen sind eigene Einschätzungen.

**Aufwand:** S = CSV-Spalten reichen, M = Zuordnung oder Heuristik nötig, L = Zusatzdaten oder Modell nötig. **MAP** = braucht eine eigene Zuordnung Übung → Muskel, weil der Hevy-Export keine Muskelgruppen enthält.

| Feature | Apps (free / bezahlt) | Aufwand | Nutzen | Grundlage | Plan |
|---|---|---|---|---|---|
| Einheiten pro Woche, Dauer, Kalender, Streak | Hevy [S]; Boostcamp Weekly Report free [D]; Alpha Progression, Stufe unklar [D] | S | hoch: Konstanz, funktioniert mit jeder Datei | beschreibend | **MVP 1** |
| Geschätztes 1RM im Verlauf je Übung | Hevy [S]; Strong: Wert free [T], Charts PRO [D]; JEFIT free [D]; Boostcamp und Alpha Progression Pro [D] | S | hoch: macht Sätze mit verschiedenen Wdh. vergleichbar | Reynolds 2006, Mayhew 1995 | **MVP 2** |
| Persönliche Rekorde | Hevy [S]; Strong [D]; JEFIT, Boostcamp, Alpha Progression free [D] | S | hoch: sofort verständlich | beschreibend | **MVP 3** |
| Sätze pro Muskelgruppe und Woche | Hevy: Hilfe-Center sagt Pro, Feature-Seite sagt free [S]; JEFIT free [T]; Alpha Progression Pro [D]; Liftosaur Premium [T]; Fitbod bezahlt [T] | M, MAP | hoch: am besten belegte Stellgröße für Muskelaufbau | Pelland 2026, Schoenfeld 2017, Baz-Valle 2022 | **MVP 4** |
| Verteilung der Wdh.-Bereiche | LiftShift, strong-statistics (Web-Tools, free) [D] | S | mittel: gut erklärbar | Lopez 2021, Schoenfeld 2017 (Last) | **MVP 5** |
| Volumenlast (kg × Wdh.) über Zeit | Hevy [S]; Strong [D]; Alpha Progression Pro [D] | S | mittel: nur innerhalb einer Übung vergleichbar | beschreibend | in MVP 2 je Übung |
| Frequenz pro Muskel | nirgends als eigenes Feature belegt [?] | S nach MAP | niedrig bis mittel | Schoenfeld 2019, Pelland 2026 | später |
| Muskelverteilung als Chart | Hevy: 3 Monate free, länger Pro [S]; Boostcamp Pro [D] | S nach MAP | mittel: zeigt Lücken | beschreibend | später |
| Körper-Heatmap | Hevy [S]; Boostcamp Pro [D]; JEFIT, Stufe unklar [D] | M, MAP + SVG | mittel: gleiche Information wie MVP 4 | keine | später |
| RPE/RIR-Auswertung | Erfassung: Alpha Progression Pro [S], Boostcamp free [D]; Auswertung nirgends belegt | S | mittel, nur wenn RPE erfasst wird | Robinson 2024, Halperin 2022 | später |
| Plateau-Hinweis | LiftShift [S] | M: Heuristik, viele Fehlalarme | mittel bis hoch | keine validierte Regel gefunden | später |
| Monats-/Jahresbericht | Hevy [S]; Alpha Progression [D] | S–M | mittel | beschreibend | später |
| Cardio (Distanz, Dauer, Pace) | Hevy (Erfassung) [S] | S | niedrig bis mittel | keine | später |
| Körpermaße | Hevy, teils Pro [S]; Strong PRO [D]; Alpha Progression, Charts Pro [D] | M: eigene CSV-Datei | niedrig | keine | später |
| Kraftstandards / Strength Score | Boostcamp, Details Pro [D]; Strength Level free [S]; Symmetric Strength [D]; JEFIT Elite [T] | L: Körpergewicht, Geschlecht, Alter fehlen im CSV | mittel | Daten der Anbieter, keine Studie | später |
| Progressionsvorschlag | Alpha Progression Pro [S]; Boostcamp Pro [D]; Hevy Trainer Pro [T] | L | mittel | Plotkin 2022: mehr Gewicht oder mehr Wdh. funktionieren beide | später |
| Satzpausen | keine Auswertung belegt | nicht machbar: Feld fehlt bei Hevy | niedrig | Singer 2024 | nein |
| Links/rechts-Asymmetrie | keine belegt | nicht machbar: keine Seitenangabe | niedrig | Parkinson 2021: übliche Schwelle oft unbelegt | nein |
| Push/Pull-Sollwert | JEFIT Elite, Boostcamp Pro, Symmetric Strength [D] | S nach MAP | niedrig | kein Zielwert ableitbar | nein |
| Muskel-Erholung in % | Fitbod bezahlt [S/T]; JEFIT free [D] | L | niedrig | keine validierte Formel gefunden | nein |
| Deload-Empfehlung | Alpha Progression Pro [S]; RP Hypertrophy [?] | M | niedrig | Coleman 2024: einwöchige Pause ohne Vorteil, Kraftzuwachs geringer | nein |
| Belastungssteuerung per ACWR | keine belegt | S | negativ | Impellizzeri 2020: keine Evidenz dafür | nein |

## 2. MVP: 5 Analysen

**Gemeinsame Regeln**

- *Arbeitssatz* = Satz mit Wiederholungen, der weder Warm-up noch Verlängerung durch einen Drop-Set ist (E1). `failure` zählt als normaler Arbeitssatz.
- Wochen laufen von Montag bis Sonntag (ISO). Wochen ohne Training zählen als 0, aber erst ab dem ersten Training in der Datei. Gibt es weniger als 4 abgeschlossene Wochen, wird über die vorhandenen gemittelt.
- „Aktuell“ bezieht sich auf das letzte Datum in der Datei, nicht auf heute. So ändern sich Ergebnisse alter Dateien nicht.
- Gibt es für eine Analyse zu wenig Daten, steht dort ein Satz mit dem Grund statt eines leeren Charts.

### MVP 1: Trainingsübersicht
Einheiten und Arbeitssätze pro Woche, Median der Dauer, Vergleich der letzten 4 abgeschlossenen Wochen mit den 4 davor.
**Warum:** braucht keine Zuordnung und keine Annahmen. Der Median, weil eine vergessene laufende Einheit sonst den Schnitt verfälscht. Gesamtvolumen über alle Übungen zeigen wir bewusst nicht, weil kg an verschiedenen Geräten nicht vergleichbar sind.

### MVP 2: Kraftverlauf je Übung
Bestes geschätztes 1RM (e1RM) pro Einheit als Linie, dazu das Volumen je Einheit.
**Formel:** Brzycki, `Gewicht × 36 / (37 − Wdh.)`, nur für Sätze mit 1–10 Wiederholungen.
**Warum:** laut Mayhew bis 10 Wdh. am genauesten. Darüber wichen alle sechs geprüften Formeln signifikant ab, und Reynolds rät von mehr als 10 Wdh. ab.
**Hinweis in der App:** Schätzwert, nur als Trend innerhalb einer Übung sinnvoll; Sätze weit weg vom Muskelversagen unterschätzen die Kraft.
**Kein e1RM** für Bodyweight-, Zusatzgewicht- und assistierte Übungen, weil das Körpergewicht im Export fehlt.

### MVP 3: Persönliche Rekorde
Je Übung: höchstes Gewicht, bestes e1RM, bestes Satzvolumen, meiste Wdh. (Bodyweight), jeweils mit Datum. Dazu eine Liste der neuesten Rekorde. Der erste Wert einer Übung ist Ausgangswert, kein Rekord; Gleichstand ist kein neuer Rekord.
**Warum:** in fast allen Apps vorhanden, hoher Nutzen und fast dieselbe Logik wie MVP 2.

### MVP 4: Sätze pro Muskelgruppe und Woche
Zielmuskel zählt 1, Hilfsmuskel 0,5. Schnitt der letzten 4 abgeschlossenen Wochen plus Wochenverlauf. Zehn Gruppen: Brust, Rücken, Schultern, Bizeps, Trizeps, Rumpf, Quadrizeps, Beinbeuger, Gesäß, Waden.
**Warum:** am besten belegte Analyse. Pelland fand für die Zählweise 1 / 0,5 die stärkste Evidenz.
**Orientierungsbereich 12–20 Sätze** (Baz-Valle), ohne Ampelfarben und mit diesen Hinweisen:
- Er stammt aus wenigen Studien mit jungen, trainierten Männern.
- Mehr Sätze bringen im Mittel mehr, mit abnehmendem Zusatznutzen. Auch weniger als 12 wirkt.
- Bereich und 0,5-Zählung kommen aus verschiedenen Arbeiten, passen also nur ungefähr zusammen.

Nicht zugeordnete Übungen erscheinen sichtbar mit ihrer Satzzahl und lassen sich von Hand zuordnen. Sie fallen nie still aus der Rechnung.

### MVP 5: Wiederholungsbereiche
Anteil der Arbeitssätze mit 1–8, 9–15 und über 15 Wdh., gesamt und je Übung.
**Warum:** wenig Aufwand, gut belegt und leicht zu erklären.
**Aussage in der App:** Muskelaufbau gelingt in allen drei Bereichen ähnlich gut, Maximalkraft eher mit schwerer Last.
**Einschränkung:** Die Studien teilen nach Wiederholungs*maximum* ein und ließen bis zum Versagen trainieren. Der Export verrät nicht, wie nah ein Satz daran war.

### Später, in dieser Reihenfolge
1. Strong-Parser (vorher eine echte Datei besorgen, siehe Abschnitt 4)
2. RPE-Auswertung, sofern erfasst
3. Plateau-Hinweis, klar als eigene Heuristik beschriftet
4. Muskelfrequenz, Muskelverteilung und Heatmap
5. Monats- und Jahresbericht
6. Cardio-Auswertung
7. Körpermaße, Kraftstandards, Progressionsvorschläge

**Bewusst nicht:** ACWR, Erholung in %, Asymmetrie-Warnung, Push/Pull-Sollwert, Deload-Empfehlung. Dafür fehlen Daten oder Evidenz.

## 3. Studien

Quelle: PubMed. Gelesen wurden nur die Abstracts, keine Volltexte. Die mit ✓ markierten Arbeiten tragen MVP-Aussagen und wurden ein zweites Mal gegengeprüft.

| Arbeit | Kernaussage | Einschränkung |
|---|---|---|
| ✓ Pelland et al. 2026, Sports Med, [DOI](https://doi.org/10.1007/s40279-025-02344-w) | 67 Studien, 2.058 Personen: mehr Wochensätze bringen mehr Muskel und Kraft, mit abnehmendem Zusatznutzen. Indirekte Sätze als 0,5 passen am besten. | 79 % Männer, im Schnitt 25 Jahre; Abstract nennt keinen Zielwert |
| ✓ Schoenfeld et al. 2017, J Sports Sci, [DOI](https://doi.org/10.1080/02640414.2016.1210197) | 15 Studien: jeder zusätzliche Wochensatz ging mit rund 0,37 Prozentpunkten mehr Zuwachs einher | Vergleich <5 / 5–9 / 10+ war nur ein Trend (p = 0,074) |
| ✓ Baz-Valle et al. 2022, J Hum Kinet, [DOI](https://doi.org/10.2478/hukin-2022-0017) | 12–20 Sätze pro Muskel und Woche als möglicher Richtwert | 6 Studien in der Rechnung; junge trainierte Männer |
| ✓ Schoenfeld et al. 2019, J Sports Sci, [DOI](https://doi.org/10.1080/02640414.2018.1555906) | 25 Studien: Frequenz ist bei gleichem Volumen für Muskelaufbau kaum relevant | nur Hypertrophie |
| ✓ Lopez et al. 2021, Med Sci Sports Exerc, [DOI](https://doi.org/10.1249/MSS.0000000000002585) | 28 Studien: Muskelaufbau unabhängig von der Last; Kraft besser mit ≤8 RM und 9–15 RM als mit >15 RM | nur Sätze bis zum Versagen; [Korrektur](https://doi.org/10.1249/MSS.0000000000002838) erschienen, Inhalt nicht geprüft |
| ✓ Schoenfeld et al. 2017, J Strength Cond Res, [DOI](https://doi.org/10.1519/JSC.0000000000002200) | 21 Studien: gleiches Bild, 1RM-Kraft besser mit schwerer Last | nur Sätze bis zum Versagen |
| ✓ Reynolds et al. 2006, J Strength Cond Res, [DOI](https://doi.org/10.1519/R-15304.1) | Höchstens 10 Wdh. für lineare 1RM-Schätzungen, 5RM am genauesten | 70 Personen, nur Brust- und Beinpresse |
| ✓ Mayhew et al. 1995, J Sports Med Phys Fitness, [PMID 7500624](https://pubmed.ncbi.nlm.nih.gov/7500624/) (kein DOI) | Brzycki bis 10 Wdh. am genauesten | 220 Männer, nur Bankdrücken |
| ✓ Nuzzo et al. 2024, Sports Med, [DOI](https://doi.org/10.1007/s40279-023-01937-7) | 269 Studien: mögliche Wdh. bei gleichem %1RM streuen zwischen Personen und Übungen | vor allem Bankdrücken und Beinpresse |
| Robinson et al. 2024, Sports Med, [DOI](https://doi.org/10.1007/s40279-024-02069-2) | Muskelaufbau steigt näher am Versagen, Kraft kaum betroffen | Abstand zum Versagen wurde geschätzt |
| Halperin et al. 2022, Sports Med, [DOI](https://doi.org/10.1007/s40279-021-01559-x) | Verbleibende Wdh. werden im Mittel um rund 1 unterschätzt | sehr uneinheitliche Studien |
| Plotkin et al. 2022, PeerJ, [DOI](https://doi.org/10.7717/peerj.14142) | Steigerung über Gewicht oder Wdh. funktioniert beides | 43 Personen, 8 Wochen |
| Coleman et al. 2024, PeerJ, [DOI](https://doi.org/10.7717/peerj.16777) | Eine Woche Pause: Muskelaufbau gleich, Kraftzuwachs geringer | 39 Personen; Pause statt reduziertem Training |
| Singer et al. 2024, Front Sports Act Living, [DOI](https://doi.org/10.3389/fspor.2024.1429789) | Kleiner Vorteil für Pausen über 60 s | 9 Studien, große Unsicherheit |
| Parkinson et al. 2021, J Sports Sci Med, [DOI](https://doi.org/10.52082/jssm.2021.594) | Übliche 10–15-%-Schwelle für Asymmetrie oft nicht belegt | Übersichtsarbeit |
| Impellizzeri et al. 2020, Int J Sports Physiol Perform, [DOI](https://doi.org/10.1123/ijspp.2019-0864) | Keine Evidenz für ACWR zur Steuerung oder Verletzungsvermeidung | Konzeptkritik |

## 4. Architektur, Datenmodell und Parser

### Stack

| Baustein | Wahl | Grund |
|---|---|---|
| Next.js 16.5, React 19 | `output: 'export'` | erzeugt nur statische Dateien, es gibt also gar keinen Server |
| TypeScript **6.0.3** | `strict`, `noUncheckedIndexedAccess` | aktuell ist 7.1, aber `typescript-eslint` und `eslint-config-next` erlauben nur `<6.1.0` |
| ESLint **9.39.5** | flat config | aktuell ist 10.17, aber drei Plugins aus `eslint-config-next` sind nur bis 9 freigegeben |
| Tailwind 4 | wie vorgegeben | |
| PapaParse 5.7 | CSV lesen | Quotes, Zeilenumbrüche in Zellen, Trennzeichen-Erkennung, stückweises Lesen |
| Recharts 3 | Balken und Linien | responsive Achsen und Tooltips ohne eigenen Chart-Code |

Kein State-Framework, keine Datenbank, keine UI-Bibliothek. Die Schrift (Archivo) liegt als npm-Paket im Build, es wird nichts von fremden Servern geladen.

### Datenfluss

```
Datei → CSV-Zeilen → Parser per Header erkennen → ImportResult → reine Analysefunktionen → UI
```

```
src/app/          eine Seite, Upload und Analysebereiche
src/components/   UI
src/import/       csv.ts, parsers.ts (Liste), hevy.ts, dates.ts
src/domain/       types.ts, exercises.ts (Muskel-Katalog)
src/analysis/     eine Datei je Analyse, nur reine Funktionen
tests/fixtures/   synthetische CSV-Dateien
e2e/              Playwright
```

### Datenmodell

```ts
type SetType = 'normal' | 'warmup' | 'drop' | 'failure';

interface WorkoutSet {
  type: SetType;
  weightKg: number | null;   // intern immer kg, ungerundet
  reps: number | null;
  distanceM: number | null;
  durationS: number | null;
  rpe: number | null;
}

interface ExerciseBlock {
  name: string;              // wie im Export
  supersetId: string | null;
  sets: WorkoutSet[];
}

interface Workout {
  title: string;
  start: string;             // Ortszeit 'YYYY-MM-DDTHH:mm', ohne Zeitzone
  durationMin: number | null;
  blocks: ExerciseBlock[];
}

interface ImportIssue { line: number; code: IssueCode; value: string }

interface ImportResult {
  source: string;            // 'hevy'
  unit: 'kg' | 'lbs';        // Einheit der Datei, so wird auch angezeigt
  workouts: Workout[];       // aufsteigend nach Start
  issues: ImportIssue[];
}
```

- **Ortszeit als Text:** Der Export enthält keine Zeitzone. So liefert jeder Rechner dasselbe Ergebnis. Bekannte Grenze: Eine Einheit über die Zeitumstellung hat eine Stunde Abweichung in der Dauer.
- **`null` statt 0:** Hevy schreibt 0 als leere Zelle. „Leer“ heißt daher „0 oder nicht erfasst“.
- Notizen und Beschreibungen werden nicht übernommen, keine Analyse braucht sie.

### Parser-Schnittstelle

```ts
interface WorkoutParser {
  id: string;
  matches(header: string[]): boolean;
  parse(rows: CsvRow[]): ImportResult;   // CsvRow = Werte nach Spaltenname + Zeilennummer
}

const parsers: WorkoutParser[] = [hevyParser];
```

Eine weitere App bedeutet: eine neue Datei, ein Eintrag in der Liste, eigene Fixtures. Analysen und UI kennen nur `ImportResult`. Das CSV-Lesen und die Fehlerausgabe sind gemeinsam.

**Strong, soweit bekannt:** Es gibt mehrere Varianten (Komma oder Semikolon). Der klassischen fehlt die Einheit, dort muss man kg oder lbs wählen; `parse` bekommt dann einen Parameter dafür. Satztypen stehen in `Set Order` (`W`, `D`, `F`), `Rest Timer`- und `Note`-Zeilen sind keine Sätze. Strong veröffentlicht keine Spezifikation, deshalb beginnen wir erst mit einer echten Datei.

### Hevy-Format

Auch Hevy veröffentlicht keine Spezifikation. Grundlage sind die Struktur des Beispiel-Exports und zwei unabhängige Importer-Projekte ([heart-api #72](https://github.com/kit-g/heart-api/issues/72), [titan PR 328](https://github.com/open-gym-app/titan/pull/328), letzteres anhand von rund 160 öffentlichen Dateien).

- Spalten werden nach Namen gelesen, nie nach Position.
- Eine Einheit = aufeinanderfolgende Zeilen mit gleichem Titel, Start und Ende. Titel und Start allein sind nicht eindeutig.
- Ein Übungsblock = aufeinanderfolgende Zeilen mit gleicher Übung und gleichem Superset, solange `set_index` steigt.
- Vier Datumsformate: App englisch `5 Sep 2026, 18:10`, App deutsch `5 Sept. 2026, 18:10`, Web englisch `Sep 5, 2026, 6:10 PM`, Web deutsch `05.09.2026, 18:10`. Ein eigener kleiner Datumsleser, kein `Date.parse`, weil das je nach Browser abweicht. Andere Sprachen ergeben eine verständliche Meldung.

### Muskel-Katalog

- Selbst gepflegte Liste der rund 100 gängigsten Hevy-Übungen mit Ziel- und Hilfsmuskeln, deutschem Namen und Lastart (`external`, `bodyweight`, `assisted`). Unbekannte Übungen gelten als `external`.
- Die App exportiert Übungsnamen übersetzt, die Hevy-Website englisch. Darum beide Sprachen.
- Eigene Zuordnungen gehen vor und liegen im `localStorage`. Ist der gesperrt oder defekt, funktioniert die App ohne Speicherung weiter.
- Zur Gegenkontrolle dient `free-exercise-db` (Unlicense). Aus Projekten mit unklarer Lizenz wird nichts kopiert.

## 5. Edge Cases beim Import

**Grundsatz:** Eine kaputte Zeile verwirft nur diese Zeile. Eine unbrauchbare Datei ergibt eine klare Meldung, und bereits geladene Analysen bleiben stehen. Übersprungene Zeilen werden mit Anzahl, Zeilennummer und Grund angezeigt.

| Fall | Verhalten |
|---|---|
| **kg / lbs** | Einheit aus dem Spaltennamen (`weight_kg`, `weight_lbs`), Faktor 0,45359237. Anzeige in der Einheit der Datei, gerundet erst bei der Ausgabe. |
| **km / Meilen** | Unabhängig vom Gewicht (`distance_km`, `distance_miles`), Faktor 1.609,344 m |
| Dezimalkomma, Semikolon (in Excel neu gespeichert) | wird gelesen |
| **Leere Felder** | werden `null`. Ein Satz ohne Wdh., Gewicht, Dauer und Distanz wird übersprungen und gemeldet. |
| **Fehlende Spalten** | Pflicht: `title`, `start_time`, `exercise_title`, `set_type`, `reps` und eine Gewichtsspalte. Fehlt eine, nennt die Meldung ihren Namen. Alle anderen sind optional. |
| Ungültige Zahl, negatives Gewicht, unlesbares Startdatum | Zeile überspringen und melden |
| Ende fehlt oder liegt vor dem Start | Einheit behalten, Dauer `null` |
| RPE außerhalb 1–10 | RPE `null` und melden, Satz behalten |
| **Warm-up** | bleibt im Modell, zählt in keiner Analyse |
| **Drop-Set** (`dropset`, `drop_set`) | zählt nicht als eigener Satz, aber im Volumen (E1). Der erste Nicht-Warm-up-Satz eines Blocks zählt immer. |
| Unbekannter Satztyp | als normal behandeln und melden |
| **Superset** | jeder Satz zählt wie sonst; die Kennung dient nur der Blockbildung |
| Gleiche Übung zweimal in einer Einheit | zwei Blöcke, bei Analysen je Übung zusammengefasst |
| **Bodyweight** (kein Gewicht, aber Wdh.) | zählt bei Sätzen, Wdh.-Bereichen und Wdh.-Rekorden; kein Volumen, kein e1RM |
| Bodyweight mit Zusatzgewicht | Rekord für das Zusatzgewicht, kein e1RM |
| **Assistiert** (`Pull Up (Assisted)`) | das Gewicht ist Hilfe, keine Last: nur Satz- und Wdh.-Zählung |
| **Cardio** (Distanz/Dauer) | zählt für Einheiten und Dauer, nicht für Arbeitssätze, Muskelsätze oder Rekorde |
| Halteübungen (nur Dauer, z. B. Plank) | zählen nur in MVP 4, und nur wenn die Übung einem Muskel zugeordnet ist |
| **Sehr große Datei** | Lesen in Stücken mit Fortschrittsanzeige, Grenze 50 MB. Ziel: 100.000 Sätze in unter 10 s bei bedienbarer Seite. Ein Web Worker kommt nur, falls die Messung das verfehlt. |
| **Leere Datei**, nur Header | „Die Datei enthält keine Trainings.“ |
| **Falsche Datei** (Bild, PDF, anderes CSV, Hevy-Körpermaße) | „Das ist kein unterstützter Workout-Export“ mit Exportanleitung. Entschieden wird nach Inhalt, nicht nach Dateiendung. |
| **Abgeschnittene Datei**, offene Quotes | lesbare Zeilen auswerten, Rest melden |
| BOM, CRLF und LF gemischt, Umbruch in Zellen, Umlaute, Emoji | werden korrekt gelesen |
| HTML oder `__proto__` als Übungsname | nur Text; Gruppierung über `Map` statt Objekt |
| Zweite Datei hochladen | ersetzt die erste, kein Zusammenführen |

## 6. Teststrategie

### Unit-Tests (Vitest)

Alle Erwartungswerte sind von Hand gerechnet und der Rechenweg steht als Kommentar im Test. Erwartungswerte werden nie aus der Programmausgabe übernommen, keine Snapshots für Berechnungen.

| Berechnung | Eingabe | Rechenweg | Erwartet |
|---|---|---|---|
| e1RM | 100 kg × 5 | 3600 / 32 | 112,5 kg |
| e1RM | 80 kg × 8 | 2880 / 29 | 99,31 kg |
| e1RM Grenzen | 100 kg × 1, × 10, × 11 | 3600/36, 3600/27, ausgeschlossen | 100; 133,33; `null` |
| Volumen | 100×5, 100×5, 80×8, Warm-up 40×10 | 500 + 500 + 640 | 1.640 kg |
| lbs → kg | 225 lbs | 225 × 0,45359237 | 102,058 kg, Anzeige wieder 225 lbs |
| Muskelsätze | 3× Bankdrücken (Brust; Trizeps, Schultern), 2× Trizepsdrücken | Trizeps 3 × 0,5 + 2 | Brust 3; Trizeps 3,5; Schultern 1,5 |
| Drop-Set | normal, drop, drop | erster Satz zählt | 1 Satz |
| Wochenschnitt | 12, 10, 0, 14 Sätze | 36 / 4 | 9 |
| Wdh.-Bereiche | 5, 8, 9, 12, 15, 16 | 2, 3, 1 von 6 | 33,3 %; 50 %; 16,7 % |
| Dauer | 23:30 bis 00:20 | über Mitternacht | 50 min |
| ISO-Woche | 31.12.2025 und 01.01.2027 | Mittwoch, Freitag | 2026-W01 und 2026-W53 |

Dazu je ein Test für jede Zeile in Abschnitt 5 und für die Integrität des Katalogs (keine doppelten Namen, jede Kraftübung hat einen Zielmuskel). Vitest läuft in einer anderen Zeitzone als UTC, damit Zeitzonenfehler auffallen.

### UI-Flows (Playwright)

Getestet wird der gebaute statische Export, nicht der Dev-Server. Mobile = iPhone-Viewport mit WebKit, Desktop = 1280 × 800 mit Chromium. So decken zwei Viewports auch zwei Browser-Engines ab.

1. Datei hochladen, alle fünf Analysen sehen
2. Falsche Datei, Meldung sehen, danach richtige Datei laden
3. Datei mit defekten Zeilen, Hinweis mit Zeilennummern aufklappen
4. Übung wählen, Verlauf und Rekorde wechseln
5. Unbekannte Übung zuordnen, Satzzahl ändert sich, Zuordnung bleibt nach Neuladen und erneutem Upload
6. lbs-Datei zeigt lbs
7. Große, zur Laufzeit erzeugte Datei bleibt bedienbar
8. **Datenschutz:** Nach dem Upload gibt es keine Anfrage an fremde Hosts und keine, die Daten sendet
9. Kein horizontales Scrollen auf dem Smartphone, Upload per Tastatur bedienbar

### Testdaten

Nur synthetische Fixtures mit erfundenen Titeln, Daten und Gewichten, klein genug zum Nachrechnen. Große Dateien erzeugt ein Generator zur Laufzeit. Der echte Export dient höchstens lokal zur manuellen Kontrolle.

## 7. Qualität

- **ESLint strict:** `typescript-eslint` `strictTypeChecked` plus `eslint-config-next`, 0 Warnungen erlaubt.
- **Lint-Regel für den Datenschutz ab Schritt 0:** `fetch`, `XMLHttpRequest`, `WebSocket` und `navigator.sendBeacon` sind verboten. Zusätzlich verbietet eine Content-Security-Policy Verbindungen zu fremden Hosts.
- **Ein Befehl:** `npm run check` führt nacheinander `tsc`, `eslint`, `vitest run` und `playwright test` aus und bricht beim ersten Fehler ab. Playwright baut die App vorher selbst.
- **CI:** Ein GitHub-Actions-Workflow für jeden Push auf jeden Branch mit Node 24: `npm ci`, Playwright-Browser installieren, `npm run check`. Bei Fehlern wird der Playwright-Report angehängt.
- **Schutz des echten Exports:** `.gitignore` sperrt `*.csv` überall außer in `tests/fixtures/`.

## 8. Umsetzung in Schritten

Jeder Schritt ist ein eigener Branch und PR, liefert etwas Sichtbares und ist erst fertig, wenn `npm run check` grün ist.

| # | Branch | Ergebnis | Nachweis |
|---|---|---|---|
| 0 | `chore/setup` | Startseite, `.gitignore`, `npm run check`, CI | ein Unit- und ein UI-Test grün, lokal und in CI |
| 1 | `feat/hevy-upload` | Englischen Hevy-Export laden, Anzahl Einheiten, Sätze und Zeitraum sehen; falsche oder leere Datei ergibt eine Meldung | Flow 2, Parser-Tests |
| 2 | `feat/import-robustness` | Defekte Zeilen, fehlende Felder, Satztypen, Supersets, Bodyweight, Cardio; Hinweisliste | Flow 3, Tests je Edge Case |
| 3 | `feat/import-units-dates` | lbs, Meilen, deutsche und Web-Datumsformate | Flow 6, Umrechnungs- und Datumstests |
| 4 | `feat/overview` | MVP 1 | Wochen-, Median- und Vergleichstests |
| 5 | `feat/exercise-strength` | Übungsauswahl und MVP 2, Katalog mit Namen und Lastart | e1RM- und Volumentests, assistierte und Bodyweight-Übungen ohne e1RM |
| 6 | `feat/records` | MVP 3 | Flow 4, Rekordtests mit Gleichstand und Erstwert |
| 7 | `feat/muscle-sets` | Muskeln im Katalog und MVP 4, unbekannte Übungen sichtbar | Zähl- und Katalogtests |
| 8 | `feat/muscle-assignment` | Eigene Zuordnung, gespeichert im Browser | Flow 5 |
| 9 | `feat/rep-ranges` | MVP 5 | Grenzwerte 8/9 und 15/16, Flow 1 |
| 10 | `feat/release-hardening` | Große Dateien, Datenschutz, Tastatur und Mobile, README | Flows 7, 8, 9 |

Schritt 0 bis 4 ergeben bereits eine nutzbare App.

### Regeln für die Umsetzung

- Ein Schritt gilt erst als fertig, wenn `npm run check` grün ist.
- Bei jedem Bug zuerst ein Test, der ihn reproduziert und nachweislich fehlschlägt, dann der Fix. Beides kommt in denselben Commit, damit jeder Commit grün bleibt.
- Tritt ein Fehlermuster zum zweiten Mal auf, wird daraus eine Lint-Regel.
- Der echte Export wird nie committet, auch nicht in Auszügen, Fixtures, Screenshots oder PR-Texten.
- Feature-Branches, kleine Commits, klare Messages. Keine Co-Authored-By-Zeilen und keine Hinweise auf KI-Werkzeuge in Commits oder PRs.

## 9. Risiken und offene Punkte

| Punkt | Umgang |
|---|---|
| Muskel-Zuordnung ist teils Ermessenssache | Zuordnung je Übung anzeigen und änderbar machen |
| Deutsche Übungsnamen in Hevy sind noch nicht vollständig geprüft | was der Katalog nicht kennt, landet sichtbar bei „nicht zugeordnet“ |
| Hevy kann das Format jederzeit ändern | Lesen nach Spaltennamen, klare Meldung statt falscher Zahlen |
| Der Beispiel-Export enthält nur normale Sätze mit Gewicht und Wdh. | alle anderen Fälle sind nur über synthetische Fixtures und die Importer-Quellen abgesichert |
| Kurzhanteln: Gewicht je Hantel oder gesamt ist nicht erkennbar | Volumen nur innerhalb einer Übung vergleichen |
| Hosting | nicht Teil dieses Plans; der statische Export läuft auf jedem Webspace |
