import type { Best, RecordKind } from '@/analysis/records';
import { formatNumber } from '@/domain/numbers';
import type { WorkoutSet } from '@/domain/types';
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

/** Alles, was zum Satz erfasst ist, auch ohne Wiederholungen (Cardio, Halteübungen). */
export function formatFullSet({ weightKg, reps, distanceM, durationS, rpe }: WorkoutSet, unit: WeightUnit): string {
  const seconds = Math.round(durationS ?? 0);
  return [
    reps !== null && formatSet({ weightKg, reps }, unit),
    reps === null && weightKg !== null && `${formatNumber(fromKg(weightKg, unit), 2)} ${unit}`,
    distanceM !== null && `${formatNumber(distanceM / 1000, 3)} km`,
    durationS !== null && `${formatNumber(Math.floor(seconds / 60))}:${String(seconds % 60).padStart(2, '0')} min`,
    rpe !== null && `RPE ${formatNumber(rpe)}`,
  ]
    .filter(Boolean)
    .join(', ');
}
