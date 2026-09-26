export type UnitSystem =
  | 'Metric'
  | 'Imperial'
  | 'Typographic'
  | 'Electronics'
  | 'Proportional'
  | 'Cartesian'
  | 'Angular';

export type UnitId =
  | 'mm'
  | 'cm'
  | 'm'
  | 'in'
  | 'ft'
  | 'mil'
  | 'pica'
  | 'point'
  | 'didot'
  | 'awg'
  | 'phi'
  | 'sqrt2'
  | 'modulor'
  | 'grid'
  | 'deg';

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

const U = (
  id: UnitId,
  symbol: string,
  name: string,
  system: UnitSystem,
  kind: UnitKind,
  mmPer: number,
  decimals: number,
): UnitDef => ({ id, symbol, name, system, kind, mmPer, decimals });

/** Base unit of the domain: everything is stored in millimetres. */
export const MM: UnitDef = U('mm', 'mm', 'Millimetre', 'Metric', 'linear', 1, 2);

export const UNITS: Readonly<Record<UnitId, UnitDef>> = Object.freeze({
  mm: MM,
  cm: U('cm', 'cm', 'Centimetre', 'Metric', 'linear', 10, 2),
  m: U('m', 'm', 'Metre', 'Metric', 'linear', 1000, 3),
  in: U('in', 'in', 'Inch', 'Imperial', 'linear', 25.4, 4),
  ft: U('ft', 'ft', 'Foot', 'Imperial', 'linear', 304.8, 3),
  mil: U('mil', 'mil', 'Thousandth of an inch', 'Imperial', 'linear', 0.0254, 1),
  pica: U('pica', 'pc', 'Pica (12 PostScript points)', 'Typographic', 'linear', 25.4 / 6, 2),
  point: U('point', 'pt', 'PostScript point (1/72 in)', 'Typographic', 'linear', 25.4 / 72, 3),
  didot: U('didot', 'dd', 'Didot point (1/2660 m)', 'Typographic', 'linear', 1000 / 2660, 3),
  awg: U('awg', 'AWG', 'American Wire Gauge', 'Electronics', 'wire-gauge', 1, 1),
  phi: U('phi', 'φ', 'Golden ratio', 'Proportional', 'ratio', 1, 4),
  sqrt2: U('sqrt2', '√2', 'Binary / A-series paper ratio', 'Proportional', 'ratio', 1, 4),
  modulor: U('modulor', 'M', 'Le Corbusier Modulor', 'Proportional', 'ratio', 1, 0),
  grid: U('grid', '□', 'Cartesian grid cell', 'Cartesian', 'linear', 1, 0),
  deg: U('deg', '°', 'Degree of arc', 'Angular', 'angular', 1, 1),
});

export const GOLDEN_RATIO: number = 1.618_033_988_749_895;
export const SQRT2: number = 1.414_213_562_373_095_1;

/** Le Corbusier Modulor: red series (open steps) then blue series (closed steps). */
export const MODULOR_SERIES: readonly number[] = Object.freeze([
  113, 226, 453, 906, 1809, 3618, 543, 1086, 1672, 3344, 6689,
]);

export function unit(id: UnitId): UnitDef {
  return UNITS[id];
}

export function isUnitId(value: string): value is UnitId {
  return Object.prototype.hasOwnProperty.call(UNITS, value);
}

export function unitsOfSystem(system: UnitSystem): readonly UnitDef[] {
  return Object.values(UNITS).filter((u) => u.system === system);
}

/** Millimetres → target unit. Wire gauges and the Modulor are not convertible by length. */
export function mmTo(mm: number, id: UnitId): number {
  const def = UNITS[id];
  switch (def.kind) {
    case 'linear':
      return mm / def.mmPer;
    case 'angular':
      return (mm / 25.4) * 360;
    case 'ratio':
      if (id === 'phi') return mm * GOLDEN_RATIO;
      if (id === 'sqrt2') return mm * SQRT2;
      return nearestModulor(mm);
    case 'wire-gauge':
      return awgForDiameter(mm);
  }
}

export function toMm(value: number, id: UnitId): number {
  const def = UNITS[id];
  switch (def.kind) {
    case 'linear':
      return value * def.mmPer;
    case 'angular':
      return (value / 360) * 25.4;
    case 'ratio':
      if (id === 'phi') return value / GOLDEN_RATIO;
      if (id === 'sqrt2') return value / SQRT2;
      return value;
    case 'wire-gauge':
      return awgDiameter(value);
  }
}

export function nearestModulor(mm: number): number {
  let best: number = MODULOR_SERIES[0] as number;
  for (const step of MODULOR_SERIES) {
    if (Math.abs(step - mm) < Math.abs(best - mm)) best = step;
  }
  return best;
}

/** AWG ↔ diameter, ANSI/MC0. The only genuinely non-linear pair in the set. */
export function awgDiameter(awg: number): number {
  return 0.127 * 92 ** ((36 - awg) / 39);
}

export function awgForDiameter(mm: number): number {
  return 36 - 39 * Math.log(mm / 0.127) / Math.log(92);
}

/** Round half-away-from-zero so rendered scales never display a -0. */
export function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  const scaled = value * factor;
  const rounded = Math.sign(scaled) * Math.round(Math.abs(scaled) + Number.EPSILON * Math.abs(scaled));
  const out = rounded / factor;
  return Object.is(out, -0) ? 0 : out;
}

export function formatIn(mm: number, id: UnitId): string {
  const def = UNITS[id];
  const value = round(mmTo(mm, id), def.decimals);
  return `${value.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: def.decimals,
  })} ${def.symbol}`;
}
