import type { ImportResult } from '@/domain/types';
import { readCsv, type CsvRow } from './csv';
import { ImportError } from './errors';
import { hevyParser } from './hevy';

export interface WorkoutParser {
  id: string;
  matches: (header: string[]) => boolean;
  parse: (header: string[], rows: CsvRow[]) => ImportResult;
}

/** Eine weitere App braucht nur einen eigenen Parser und einen Eintrag hier. */
const parsers: WorkoutParser[] = [hevyParser];

const MAX_BYTES = 50 * 1024 * 1024;

export async function importFile(file: File, onProgress?: (fraction: number) => void): Promise<ImportResult> {
  if (file.size > MAX_BYTES) throw new ImportError('too-large');
  const { header, rows, issues } = await readCsv(await file.text(), onProgress);
  if (header.length === 0) throw new ImportError('no-workouts');
  const parser = parsers.find((candidate) => candidate.matches(header));
  if (!parser) throw new ImportError('unsupported');
  // Den Browser zwischen Lesen, Umwandeln und Anzeigen kurz freigeben.
  const result = parser.parse(header, rows);
  await new Promise((resolve) => setTimeout(resolve));
  const allIssues = [...issues, ...result.issues].sort((a, b) => a.line - b.line);
  if (result.workouts.length === 0) throw new ImportError('no-workouts', '', allIssues);
  return { ...result, issues: allIssues };
}
