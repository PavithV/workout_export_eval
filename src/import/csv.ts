import Papa from 'papaparse';
import type { ImportIssue } from '@/domain/types';

export interface CsvRow {
  line: number;
  get: (column: string) => string;
}

export interface CsvTable {
  header: string[];
  rows: CsvRow[];
  issues: ImportIssue[];
}

const CHUNK_SIZE = 1_000_000;

function detectDelimiter(text: string): string {
  const firstLine = text.slice(0, text.indexOf('\n') === -1 ? undefined : text.indexOf('\n'));
  const columns = (delimiter: string) => firstLine.split(delimiter).length;
  return [',', ';', '\t'].reduce((best, next) => (columns(next) > columns(best) ? next : best));
}

/** Liest in Stücken und gibt dazwischen den Browser frei, damit die Seite bedienbar bleibt. */
export function readCsv(raw: string, onProgress: (fraction: number) => void = () => undefined): Promise<CsvTable> {
  // Hevy mischt CRLF und LF in einer Datei, damit kommt Papa Parse allein nicht zurecht.
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const table: CsvTable = { header: [], rows: [], issues: [] };
  let index = new Map<string, number>();
  let line = 1;

  function addRow(cells: string[], broken: boolean) {
    const start = line;
    line += 1 + cells.reduce((sum, cell) => sum + cell.split('\n').length - 1, 0);
    if (cells.every((cell) => cell.trim() === '')) return;
    if (table.header.length === 0) {
      table.header = cells.map((cell) => cell.trim());
      index = new Map(table.header.map((name, i) => [name, i]));
      return;
    }
    if (broken || cells.length !== table.header.length) {
      table.issues.push({ line: start, code: 'broken-row', value: (cells[0] ?? '').slice(0, 60) });
      return;
    }
    table.rows.push({ line: start, get: (column) => (cells[index.get(column) ?? -1] ?? '').trim() });
  }

  return new Promise((resolve) => {
    // Die Typen kennen Stücke nur bei Dateien, Papa Parse kann sie auch bei Text.
    const config: Papa.ParseConfig<string[]> & Pick<Papa.ParseLocalConfig<string[]>, 'chunk' | 'chunkSize'> = {
      delimiter: detectDelimiter(text),
      newline: '\n',
      chunkSize: CHUNK_SIZE,
      chunk: ({ data, errors, meta }, parser) => {
        const broken = new Set(errors.filter((error) => error.type === 'Quotes').map((error) => error.row));
        data.forEach((cells, i) => {
          addRow(cells, broken.has(i));
        });
        onProgress(text.length === 0 ? 1 : Math.min(1, meta.cursor / text.length));
        parser.pause();
        setTimeout(() => {
          parser.resume();
        });
      },
      complete: () => {
        resolve(table);
      },
    };
    Papa.parse(text, config);
  });
}
