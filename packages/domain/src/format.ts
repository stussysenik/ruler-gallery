import type { Artifact } from './artifact.js';
import type { DimensionalSpec } from './dimensions.js';
import { formatIn, mmTo, round, type UnitId } from './units.js';

export interface ConversionRow {
  readonly unit: UnitId;
  readonly symbol: string;
  readonly value: number;
  readonly display: string;
}

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatMm(mm: number): string {
  return `${mm.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} mm`;
}

export function formatGrams(grams: number): string {
  if (grams < 1) return `${round(grams * 1000, 0)} mg`;
  return `${round(grams, 1).toLocaleString('en-US', { maximumFractionDigits: 1 })} g`;
}

export function formatTolerance(mm: number): string {
  return `±${mm < 0.1 ? round(mm * 1000, 0) : round(mm, 2)} mm`;
}

export function formatYear(year: number | null): string {
  return year === null ? 'undated' : `c. ${year}`;
}

/** Every scale the artifact carries, projected onto its longest edge. */
export function projectLength(artifact: Artifact): readonly ConversionRow[] {
  return artifact.scaleUnits.map((scale) => {
    const value = mmTo(artifact.dimensions.lengthMm, scale.unit);
    return {
      unit: scale.unit,
      symbol: symbolOf(scale.unit),
      value: round(value, decimalsOf(scale.unit)),
      display: formatIn(artifact.dimensions.lengthMm, scale.unit),
    };
  });
}

function symbolOf(unit: UnitId): string {
  return unit === 'in' ? 'in' : unit === 'mil' ? 'mil' : unit;
}

function decimalsOf(unit: UnitId): number {
  return unit === 'in' ? 4 : unit === 'point' || unit === 'didot' ? 3 : 2;
}

export function dimensionsSummary(dimensions: DimensionalSpec): string {
  const parts = [formatMm(dimensions.lengthMm), formatMm(dimensions.widthMm)];
  if (dimensions.thicknessMm !== null) parts.push(formatMm(dimensions.thicknessMm));
  return parts.join(' × ');
}

export function padCode(index: number): string {
  return `DG-${String(index).padStart(3, '0')}`;
}
