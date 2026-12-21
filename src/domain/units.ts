export const LB_IN_KG = 0.45359237;
export const MILE_IN_M = 1609.344;

export type WeightUnit = 'kg' | 'lbs';

/** Nur für die Ausgabe. Gerechnet wird immer in kg und ungerundet. */
export function fromKg(kg: number, unit: WeightUnit): number {
  return unit === 'kg' ? kg : kg / LB_IN_KG;
}
