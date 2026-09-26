import { deepFreeze, fail, ok, type Result } from './result.js';
import { UNITS, isUnitId, type UnitId, type UnitSystem } from './units.js';

export type MarkingTechnique = 'Engraved' | 'Laser-Etched' | 'Screen-Printed' | 'Etched-Filled' | 'Digital' | 'Embossed';

export const MARKING_TECHNIQUES: readonly MarkingTechnique[] = Object.freeze([
  'Engraved',
  'Laser-Etched',
  'Screen-Printed',
  'Etched-Filled',
  'Digital',
  'Embossed',
]);

export interface ScaleRange {
  readonly from: number;
  readonly to: number;
}

export interface ScaleUnit {
  readonly unit: UnitId;
  readonly markings: MarkingTechnique;
  /** Finest graduation on the instrument, expressed in millimetres. */
  readonly incrementMm: number;
  readonly range: ScaleRange;
  readonly note?: string;
}

export interface ScaleUnitInput {
  readonly unit: UnitId;
  readonly markings: MarkingTechnique;
  readonly incrementMm: number;
  readonly range: ScaleRange;
  readonly note?: string;
}

export function createScaleUnit(input: ScaleUnitInput): ScaleUnit {
  return deepFreeze({
    unit: input.unit,
    markings: input.markings,
    incrementMm: input.incrementMm,
    range: Object.freeze({ from: input.range.from, to: input.range.to }),
    ...(input.note === undefined ? {} : { note: input.note }),
  });
}

export function scaleSystem(unit: ScaleUnit): UnitSystem {
  return UNITS[unit.unit].system;
}

export function scaleSymbol(unit: ScaleUnit): string {
  return UNITS[unit.unit].symbol;
}

/** How many graduations fit across the longest edge of the artifact. */
export function graduations(lengthMm: number, unit: ScaleUnit): number {
  if (unit.incrementMm <= 0) return 0;
  return Math.floor(lengthMm / unit.incrementMm);
}

export interface ScaleUnitViolation {
  readonly rule: string;
  readonly field: string;
  readonly message: string;
}

export function validateScaleUnit(input: ScaleUnitInput): readonly ScaleUnitViolation[] {
  const violations: ScaleUnitViolation[] = [];
  if (!isUnitId(input.unit)) {
    violations.push({ rule: 'SCALE_UNIT_KNOWN', field: 'unit', message: `Unknown unit "${String(input.unit)}".` });
    return violations;
  }
  if (!(input.incrementMm > 0)) {
    violations.push({ rule: 'SCALE_UNIT_INCREMENT_POSITIVE', field: 'incrementMm', message: 'Graduation must be finer than zero.' });
  }
  if (!(input.range.to > input.range.from)) {
    violations.push({ rule: 'SCALE_UNIT_RANGE_ORDERED', field: 'range', message: 'Scale upper bound must exceed its lower bound.' });
  }
  if (!MARKING_TECHNIQUES.includes(input.markings)) {
    violations.push({ rule: 'SCALE_UNIT_MARKINGS_KNOWN', field: 'markings', message: `Unknown marking technique "${String(input.markings)}".` });
  }
  return Object.freeze(violations);
}

export function buildScaleUnit(input: ScaleUnitInput): Result<ScaleUnit, readonly ScaleUnitViolation[]> {
  const violations = validateScaleUnit(input);
  return violations.length > 0 ? fail(violations) : ok(createScaleUnit(input));
}
