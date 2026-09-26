import type { Artifact } from './artifact.js';
import type { DimensionalSpec } from './dimensions.js';
import { type UnitId } from './units.js';
export interface ConversionRow {
    readonly unit: UnitId;
    readonly symbol: string;
    readonly value: number;
    readonly display: string;
}
export declare function slugify(value: string): string;
export declare function formatMm(mm: number): string;
export declare function formatGrams(grams: number): string;
export declare function formatTolerance(mm: number): string;
export declare function formatYear(year: number | null): string;
/** Every scale the artifact carries, projected onto its longest edge. */
export declare function projectLength(artifact: Artifact): readonly ConversionRow[];
export declare function dimensionsSummary(dimensions: DimensionalSpec): string;
export declare function padCode(index: number): string;
//# sourceMappingURL=format.d.ts.map