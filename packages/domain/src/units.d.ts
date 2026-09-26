export type UnitSystem = 'Metric' | 'Imperial' | 'Typographic' | 'Electronics' | 'Proportional' | 'Cartesian' | 'Angular';
export type UnitId = 'mm' | 'cm' | 'm' | 'in' | 'ft' | 'mil' | 'pica' | 'point' | 'didot' | 'awg' | 'phi' | 'sqrt2' | 'modulor' | 'grid' | 'deg';
export type UnitKind = 'linear' | 'angular' | 'wire-gauge' | 'ratio';
export interface UnitDef {
    readonly id: UnitId;
    readonly symbol: string;
    readonly name: string;
    readonly system: UnitSystem;
    readonly kind: UnitKind;
    /** Exact millimetres per one unit. The single source of truth for all conversion. */
    readonly mmPer: number;
    /** Significant decimals when rendering in this unit. */
    readonly decimals: number;
}
/** Base unit of the domain: everything is stored in millimetres. */
export declare const MM: UnitDef;
export declare const UNITS: Readonly<Record<UnitId, UnitDef>>;
export declare const GOLDEN_RATIO: number;
export declare const SQRT2: number;
/** Le Corbusier Modulor: red series (open steps) then blue series (closed steps). */
export declare const MODULOR_SERIES: readonly number[];
export declare function unit(id: UnitId): UnitDef;
export declare function isUnitId(value: string): value is UnitId;
export declare function unitsOfSystem(system: UnitSystem): readonly UnitDef[];
/** Millimetres → target unit. Wire gauges and the Modulor are not convertible by length. */
export declare function mmTo(mm: number, id: UnitId): number;
export declare function toMm(value: number, id: UnitId): number;
export declare function nearestModulor(mm: number): number;
/** AWG ↔ diameter, ANSI/MC0. The only genuinely non-linear pair in the set. */
export declare function awgDiameter(awg: number): number;
export declare function awgForDiameter(mm: number): number;
/** Round half-away-from-zero so rendered scales never display a -0. */
export declare function round(value: number, decimals: number): number;
export declare function formatIn(mm: number, id: UnitId): string;
//# sourceMappingURL=units.d.ts.map