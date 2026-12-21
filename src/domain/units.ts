const LB_IN_KG = 0.45359237;

export type WeightUnit = 'kg' | 'lbs';

export function lbsToKg(lbs: number): number {
  return lbs * LB_IN_KG;
}

/** Rechnet erst bei der Ausgabe um und rundet erst hier. */
export function formatWeight(kg: number, unit: WeightUnit): string {
  const value = unit === 'kg' ? kg : kg / LB_IN_KG;
  return `${value.toLocaleString('de-DE', { maximumFractionDigits: 1 })} ${unit}`;
}
