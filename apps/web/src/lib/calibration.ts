export interface ReferenceRect {
  /** Measured width of the reference object in CSS pixels. */
  readonly px: number;
  /** Its true physical width in millimetres. */
  readonly mm: number;
}

export interface Calibration {
  readonly pxPerMm: number;
  readonly confidence: 'low' | 'nominal' | 'high';
  /** Equivalent display density, for the status readout. */
  readonly dpi: number;
}

/** Typical CSS reference widths and the pixel budget we trust for a given input. */
const CONFIDENCE_BUDGET: readonly number[] = [400, 900];

export function calibrate({ px, mm }: ReferenceRect): Calibration | null {
  if (!(px > 0) || !(mm > 0)) return null;
  const pxPerMm = px / mm;
  const confidence = CONFIDENCE_BUDGET[0]! > px ? 'low' : px < CONFIDENCE_BUDGET[1]! ? 'nominal' : 'high';
  return { pxPerMm, confidence, dpi: Math.round(pxPerMm * 25.4) };
}

export function projectMm(mm: number, pxPerMm: number | null): number | null {
  if (pxPerMm === null || !(pxPerMm > 0)) return null;
  return mm * pxPerMm;
}

export function trueScaleCorrection(pxPerMm: number | null): number {
  return pxPerMm === null || !(pxPerMm > 0) ? 1 : pxPerMm;
}
