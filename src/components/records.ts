import type { Best, RecordKind } from '@/analysis/records';
import { formatNumber } from '@/domain/numbers';
import { fromKg, type WeightUnit } from '@/domain/units';

export const RECORD_LABELS: Record<RecordKind, string> = {
  weight: 'Höchstes Gewicht',
  oneRepMax: 'Bestes geschätztes 1RM',
  setVolume: 'Meistes Volumen in einem Satz',
  reps: 'Meiste Wiederholungen',
};

export function formatRecord(kind: RecordKind, value: number, unit: WeightUnit): string {
  return kind === 'reps' ? `${formatNumber(value)} Wdh.` : `${formatNumber(fromKg(value, unit))} ${unit}`;
}

export function formatSet({ weightKg, reps }: Best['set'], unit: WeightUnit): string {
  return weightKg === null ? `${formatNumber(reps)} Wdh.` : `${formatNumber(fromKg(weightKg, unit), 2)} ${unit} × ${formatNumber(reps)}`;
}
