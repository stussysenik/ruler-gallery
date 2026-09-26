import { type Result } from './result.js';
import { type UnitId, type UnitSystem } from './units.js';
export type MarkingTechnique = 'Engraved' | 'Laser-Etched' | 'Screen-Printed' | 'Etched-Filled' | 'Digital' | 'Embossed';
export declare const MARKING_TECHNIQUES: readonly MarkingTechnique[];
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
export declare function createScaleUnit(input: ScaleUnitInput): ScaleUnit;
export declare function scaleSystem(unit: ScaleUnit): UnitSystem;
export declare function scaleSymbol(unit: ScaleUnit): string;
/** How many graduations fit across the longest edge of the artifact. */
export declare function graduations(lengthMm: number, unit: ScaleUnit): number;
export interface ScaleUnitViolation {
    readonly rule: string;
    readonly field: string;
    readonly message: string;
}
export declare function validateScaleUnit(input: ScaleUnitInput): readonly ScaleUnitViolation[];
export declare function buildScaleUnit(input: ScaleUnitInput): Result<ScaleUnit, readonly ScaleUnitViolation[]>;
//# sourceMappingURL=scale-unit.d.ts.map