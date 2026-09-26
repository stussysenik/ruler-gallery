export const FAMILIES = Object.freeze([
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
export const DISCIPLINES = Object.freeze([
    'Architecture',
    'Typography',
    'Electronics',
    'Tailoring',
    'Drafting',
    'Metrology',
    'Woodworking',
    'Data',
]);
export const TAGS = Object.freeze([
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
export function familyById(id) {
    const family = FAMILIES.find((f) => f.id === id);
    if (!family)
        throw new Error(`Unknown family "${id}".`);
    return family;
}
//# sourceMappingURL=taxonomy.js.map