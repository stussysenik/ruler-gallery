import { deepFreeze, fail, ok, type Result } from './result.js';

export interface DimensionalSpec {
  /** Normalised: always the longest edge. Base unit is the millimetre, always. */
  readonly lengthMm: number;
  /** Normalised: always the shorter horizontal edge, or height for flat stock. */
  readonly widthMm: number;
  readonly thicknessMm: number | null;
  readonly weightGrams: number | null;
  /** Manufacturing tolerance on the graduated scale, in millimetres. */
  readonly toleranceMm: number | null;
}

export interface DimensionalSpecInput {
  readonly lengthMm: number;
  readonly widthMm: number;
  readonly thicknessMm?: number | null;
  readonly weightGrams?: number | null;
  readonly toleranceMm?: number | null;
}

export interface DimensionalViolation {
  readonly rule: string;
  readonly field: string;
  readonly message: string;
}

export function createDimensions(input: DimensionalSpecInput): DimensionalSpec {
  return deepFreeze({
    lengthMm: input.lengthMm,
    widthMm: input.widthMm,
    thicknessMm: input.thicknessMm ?? null,
    weightGrams: input.weightGrams ?? null,
    toleranceMm: input.toleranceMm ?? null,
  });
}

export function validateDimensions(input: DimensionalSpecInput): readonly DimensionalViolation[] {
  const violations: DimensionalViolation[] = [];

  if (!(input.lengthMm > 0) || !(input.widthMm > 0)) {
    violations.push({ rule: 'DIM_POSITIVE', field: 'lengthMm', message: 'Planar dimensions must be strictly positive.' });
  } else if (input.lengthMm < input.widthMm) {
    violations.push({ rule: 'DIM_NORMALISED', field: 'lengthMm', message: 'lengthMm must be the longest edge.' });
  }

  if (input.thicknessMm != null && !(input.thicknessMm > 0)) {
    violations.push({ rule: 'DIM_THICKNESS_POSITIVE', field: 'thicknessMm', message: 'Thickness must be strictly positive when present.' });
  }
  if (input.weightGrams != null && input.weightGrams < 0) {
    violations.push({ rule: 'DIM_WEIGHT_NON_NEGATIVE', field: 'weightGrams', message: 'Weight cannot be negative.' });
  }
  if (input.toleranceMm != null) {
    if (input.toleranceMm < 0) {
      violations.push({ rule: 'DIM_TOLERANCE_NON_NEGATIVE', field: 'toleranceMm', message: 'Tolerance cannot be negative.' });
    } else if (input.toleranceMm > 0 && input.lengthMm > 0 && input.toleranceMm > input.lengthMm) {
      violations.push({ rule: 'DIM_TOLERANCE_WITHIN_SPAN', field: 'toleranceMm', message: 'Tolerance wider than the artifact itself is meaningless.' });
    }
  }

  return Object.freeze(violations);
}

export function buildDimensions(input: DimensionalSpecInput): Result<DimensionalSpec, readonly DimensionalViolation[]> {
  const violations = validateDimensions(input);
  return violations.length > 0 ? fail(violations) : ok(createDimensions(input));
}

export function spanMm(dimensions: DimensionalSpec): number {
  return dimensions.lengthMm;
}

export function diagonalMm(dimensions: DimensionalSpec): number {
  return Math.hypot(dimensions.lengthMm, dimensions.widthMm);
}

export function aspectRatio(dimensions: DimensionalSpec): number {
  return dimensions.lengthMm / dimensions.widthMm;
}

export function areIdentical(a: DimensionalSpec, b: DimensionalSpec): boolean {
  return (
    a.lengthMm === b.lengthMm &&
    a.widthMm === b.widthMm &&
    a.thicknessMm === b.thicknessMm &&
    a.weightGrams === b.weightGrams &&
    a.toleranceMm === b.toleranceMm
  );
}
