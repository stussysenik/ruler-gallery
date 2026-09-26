import { describe, expect, it } from 'vitest';
import {
  awgDiameter,
  awgForDiameter,
  createArtifact,
  formatIn,
  mmTo,
  nearestModulor,
  reviseDimensions,
  round,
  toMm,
  type ArtifactInput,
} from '../src/index.js';

const pickett: ArtifactInput = {
  id: 'a-001',
  slug: 'pickett-n600-es',
  title: 'Pickett N600-ES',
  subtitle: 'Logarithmic slide rule, 1962',
  blurb: 'Black bakelite, chrome cursor, logarithmic scales.',
  family: 'slide-rule',
  disciplines: ['Metrology'],
  tags: ['tactile', 'deadstock'],
  materials: ['Bakelite', 'Chrome'],
  origin: { maker: 'Pickett', year: 1962, place: 'Chicago, IL' },
  scaleUnits: [{ unit: 'in', markings: 'Screen-Printed', incrementMm: 2.54, range: { from: 0, to: 12 } }],
  dimensions: { lengthMm: 129, widthMm: 39, thicknessMm: 4, weightGrams: 62, toleranceMm: 0.05 },
  media: [{ id: 'm-1', kind: 'MacroPhoto', caption: 'Cursor', aspect: 1.5, focalPoint: { x: 0.5, y: 0.5 } }],
  provenance: { sourceName: 'sliderulemuseum.com', sourceUrl: 'https://example.org', retrievedAt: '2026-09-26', license: 'CC BY-SA' },
};

describe('unit conversion', () => {
  it('round-trips millimetres through every linear unit', () => {
    for (const unit of ['mm', 'cm', 'm', 'in', 'ft', 'mil', 'pica', 'point', 'didot'] as const) {
      expect(toMm(mmTo(150, unit), unit)).toBeCloseTo(150, 9);
    }
  });

  it('uses exact international definitions', () => {
    expect(toMm(1, 'in')).toBe(25.4);
    expect(toMm(1, 'ft')).toBeCloseTo(304.8, 12);
    expect(toMm(1, 'mil')).toBeCloseTo(0.0254, 12);
    expect(mmTo(25.4, 'pica')).toBeCloseTo(6, 9);
    expect(mmTo(25.4, 'point')).toBeCloseTo(72, 9);
    expect(mmTo(1000, 'didot')).toBeCloseTo(2660, 6);
  });

  it('never renders a negative zero', () => {
    expect(round(-0.0001, 2)).toBe(0);
    expect(Object.is(round(-0.0001, 2), -0)).toBe(false);
  });

  it('handles the non-linear AWG pair', () => {
    for (const awg of [10, 20, 26, 30, 40]) {
      expect(awgForDiameter(awgDiameter(awg))).toBeCloseTo(awg, 6);
    }
    expect(awgDiameter(32)).toBeCloseTo(0.202, 3);
  });

  it('snaps to the nearest Modulor step', () => {
    expect(nearestModulor(200)).toBe(226);
    expect(nearestModulor(1800)).toBe(1809);
  });

  it('formats with the unit symbol attached', () => {
    expect(formatIn(25.4, 'in')).toBe('1 in');
    expect(formatIn(12.7, 'cm')).toBe('1.27 cm');
  });
});

describe('INV-01 scale multiplicity', () => {
  it('rejects an artifact with no scale unit', () => {
    const result = createArtifact({ ...pickett, scaleUnits: [] });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]?.rule).toBe('INV-01');
  });

  it('accepts a multi-scale artifact', () => {
    expect(createArtifact(pickett).ok).toBe(true);
  });
});

describe('INV-02 dimensional integrity', () => {
  it('rejects non-positive edges', () => {
    const result = createArtifact({ ...pickett, dimensions: { lengthMm: 0, widthMm: 10 } });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.some((e) => e.rule.startsWith('INV-02'))).toBe(true);
  });

  it('requires the longest edge to be lengthMm', () => {
    const result = createArtifact({ ...pickett, dimensions: { lengthMm: 20, widthMm: 120 } });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.some((e) => e.rule.includes('DIM_NORMALISED'))).toBe(true);
  });

  it('rejects a tolerance wider than the artifact', () => {
    const result = createArtifact({ ...pickett, dimensions: { lengthMm: 20, widthMm: 10, toleranceMm: 40 } });
    expect(result.ok).toBe(false);
  });
});

describe('INV-03/04/06 taxonomy and addressability', () => {
  it('requires at least one material', () => {
    const result = createArtifact({ ...pickett, materials: [] });
    expect(result.ok).toBe(false);
  });

  it('requires a slug-shaped address', () => {
    for (const slug of ['Bad Slug', 'trailing-', '--double']) {
      expect(createArtifact({ ...pickett, slug }).ok).toBe(false);
    }
    expect(createArtifact({ ...pickett, slug: 'pickett-n600-es-1962' }).ok).toBe(true);
  });

  it('rejects a family outside the registry', () => {
    const result = createArtifact({ ...pickett, family: 'sand-timer' as ArtifactInput['family'] });
    expect(result.ok).toBe(false);
  });
});

describe('INV-05 revision ledger', () => {
  it('is immutable — dimensions change only through a ledgered revision', () => {
    const created = createArtifact(pickett);
    if (!created.ok) throw new Error('fixture must be valid');
    const artifact = created.value;

    expect(Object.isFrozen(artifact)).toBe(true);
    expect(Object.isFrozen(artifact.dimensions)).toBe(true);
    expect(artifact.revisionLog).toHaveLength(0);

    const revised = reviseDimensions(artifact, {
      recordedAt: '2026-09-26T10:00:00Z',
      reason: 'Restoration survey, batch 04',
      dimensions: { lengthMm: 129, widthMm: 39, weightGrams: 58 },
    });

    expect(revised.ok).toBe(true);
    if (!revised.ok) return;
    expect(revised.value.dimensions.weightGrams).toBe(58);
    expect(revised.value.revisionLog).toHaveLength(1);
    expect(revised.value.revisionLog[0]?.before.weightGrams).toBe(62);
    expect(revised.value.revisionLog[0]?.after.weightGrams).toBe(58);
    // original untouched — no in-place mutation
    expect(artifact.dimensions.weightGrams).toBe(62);
    expect(artifact.revisionLog).toHaveLength(0);
  });

  it('refuses a revision that breaks dimensional integrity', () => {
    const created = createArtifact(pickett);
    if (!created.ok) throw new Error('fixture must be valid');
    const revised = reviseDimensions(created.value, {
      recordedAt: '2026-09-26T10:00:00Z',
      reason: 'bad survey',
      dimensions: { lengthMm: 5, widthMm: 500 },
    });
    expect(revised.ok).toBe(false);
  });
});
