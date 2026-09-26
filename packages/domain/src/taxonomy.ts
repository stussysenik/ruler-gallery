export type FamilyId =
  | 'slide-rule'
  | 'linear-rule'
  | 'proportional'
  | 'typo-gauge'
  | 'electronics'
  | 'angle-protractor'
  | 'curve-flex'
  | 'e-ink'
  | 'haptic-dial'
  | 'spatial-marker'
  | 'tactile-logic';

export interface Family {
  readonly id: FamilyId;
  readonly label: string;
  readonly blurb: string;
  /** Glyph used in the dense matrix as a fallback when no photograph exists. */
  readonly glyph: string;
}

export const FAMILIES: readonly Family[] = Object.freeze([
  { id: 'slide-rule', label: 'Slide Rules', blurb: 'Logarithmic cursors in bakelite, wood and acrylic.', glyph: '▤' },
  { id: 'linear-rule', label: 'Linear Rules', blurb: 'The straight edge, revisited in steel, carbon and glass.', glyph: '━' },
  { id: 'proportional', label: 'Proportional Gauges', blurb: 'Dividers and modulators that encode ratio itself.', glyph: '◑' },
  { id: 'typo-gauge', label: 'Typographic Gauges', blurb: 'Points, picas, didots and the widths of letters.', glyph: '¶' },
  { id: 'electronics', label: 'Electronics Scales', blurb: 'Traces, footprints, bores and wire gauges on FR4.', glyph: '⌁' },
  { id: 'angle-protractor', label: 'Angles & Protractors', blurb: 'Dials, goniometers and half-circle templates.', glyph: '◠' },
  { id: 'curve-flex', label: 'Flexible & Curves', blurb: 'Lead-core splines that hold a shape in space.', glyph: '∿' },
  { id: 'e-ink', label: 'E-Ink Meters', blurb: 'Instruments that display the present tense of a system.', glyph: '▦' },
  { id: 'haptic-dial', label: 'Haptic Dials', blurb: 'Encoders, detents and knobs as an input surface.', glyph: '◉' },
  { id: 'spatial-marker', label: 'Spatial Markers', blurb: 'Fiducials, calibration chips and grid tiles.', glyph: '⊞' },
  { id: 'tactile-logic', label: 'Tactile Logic', blurb: 'Mechanised reasoning: Curta, comptometers, adders.', glyph: '⊛' },
]);

export const DISCIPLINES: readonly string[] = Object.freeze([
  'Architecture',
  'Typography',
  'Electronics',
  'Tailoring',
  'Drafting',
  'Metrology',
  'Woodworking',
  'Data',
]);

export const TAGS: readonly string[] = Object.freeze([
  'skeuomorphic',
  'skeuomorphic-reimagined',
  'tactile',
  'mechanical',
  'digital',
  'field',
  'desk',
  'pocket',
  'limited-edition',
  'open-source',
  'deadstock',
  'calibrated',
  'monospace',
  'skeuomorphic-macro',
]);

export function familyById(id: FamilyId): Family {
  const family = FAMILIES.find((f) => f.id === id);
  if (!family) throw new Error(`Unknown family "${id}".`);
  return family;
}

export type MediaKind = 'MacroPhoto' | 'LineDrawing' | 'ThreeDModel' | 'TrueSizeOverlay' | 'Scan';

export interface MediaAsset {
  readonly id: string;
  readonly kind: MediaKind;
  readonly caption: string;
  /** Aspect ratio (w/h) — containers are pre-allocated from this so CLS stays at zero. */
  readonly aspect: number;
  readonly focalPoint: { readonly x: number; readonly y: number };
  readonly href?: string;
}

export interface Origin {
  readonly maker: string;
  readonly year: number | null;
  readonly place?: string;
}

export interface Provenance {
  readonly sourceName: string;
  readonly sourceUrl: string;
  readonly retrievedAt: string;
  readonly license: string;
}
