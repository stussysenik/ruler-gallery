import { type Result } from './result.js';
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
export declare function createDimensions(input: DimensionalSpecInput): DimensionalSpec;
export declare function validateDimensions(input: DimensionalSpecInput): readonly DimensionalViolation[];
export declare function buildDimensions(input: DimensionalSpecInput): Result<DimensionalSpec, readonly DimensionalViolation[]>;
export declare function spanMm(dimensions: DimensionalSpec): number;
export declare function diagonalMm(dimensions: DimensionalSpec): number;
export declare function aspectRatio(dimensions: DimensionalSpec): number;
export declare function areIdentical(a: DimensionalSpec, b: DimensionalSpec): boolean;
//# sourceMappingURL=dimensions.d.ts.map