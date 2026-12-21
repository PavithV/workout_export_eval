/** Baut für Tests einen Hevy-Export aus einzelnen Zeilen. Nicht genannte Spalten bekommen Standardwerte. */
const DEFAULTS = {
  title: 'Test',
  start_time: '12 Jan 2026, 10:00',
  end_time: '12 Jan 2026, 11:00',
  description: '',
  exercise_title: 'Bench Press (Barbell)',
  superset_id: '',
  exercise_notes: '',
  set_index: '0',
  set_type: 'normal',
  weight_kg: '100',
  reps: '5',
  distance_km: '',
  duration_seconds: '',
  rpe: '',
};

export type HevyRow = Partial<Record<keyof typeof DEFAULTS, string>>;

export function hevyCsv(rows: HevyRow[], rename: Partial<Record<keyof typeof DEFAULTS, string>> = {}): string {
  const columns = Object.keys(DEFAULTS) as (keyof typeof DEFAULTS)[];
  const quote = (cell: string) => `"${cell.replaceAll('"', '""')}"`;
  return [
    columns.map((column) => quote(rename[column] ?? column)).join(','),
    ...rows.map((row) => columns.map((column) => quote(row[column] ?? DEFAULTS[column])).join(',')),
  ].join('\r\n');
}

export function csvFile(content: string, name = 'export.csv'): File {
  return new File([content], name);
}
