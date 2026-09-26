import { describe, expect, it } from 'vitest';
import { CATALOG, EMPTY_QUERY, facetCounts, filterCatalog, smallMultiples, unitsInUse } from '../src/index.js';

describe('ingestion', () => {
  it('accepts every seed row — a rejected row would have thrown at module load', () => {
    expect(CATALOG.length).toBeGreaterThanOrEqual(20);
  });

  it('assigns unique ids and slugs', () => {
    expect(new Set(CATALOG.map((a) => a.id)).size).toBe(CATALOG.length);
    expect(new Set(CATALOG.map((a) => a.slug)).size).toBe(CATALOG.length);
  });

  it('satisfies INV-01 for the whole collection', () => {
    for (const artifact of CATALOG) {
      expect(artifact.scaleUnits.length).toBeGreaterThan(0);
    }
  });

  it('normalises every artifact so lengthMm is the longest edge', () => {
    for (const artifact of CATALOG) {
      expect(artifact.dimensions.lengthMm).toBeGreaterThanOrEqual(artifact.dimensions.widthMm);
    }
  });

  it('freezes the aggregate — the UI cannot corrupt the catalog', () => {
    expect(Object.isFrozen(CATALOG)).toBe(true);
    expect(Object.isFrozen(CATALOG[0])).toBe(true);
  });
});

describe('filtering', () => {
  it('returns everything for an empty query', () => {
    expect(filterCatalog(CATALOG, EMPTY_QUERY)).toHaveLength(CATALOG.length);
  });

  it('matches on maker, material and free text', () => {
    expect(filterCatalog(CATALOG, { ...EMPTY_QUERY, term: 'curta' }).length).toBeGreaterThanOrEqual(1);
    expect(filterCatalog(CATALOG, { ...EMPTY_QUERY, term: 'bakelite' }).some((a) => a.slug === 'pickett-n600-es')).toBe(true);
    expect(filterCatalog(CATALOG, { ...EMPTY_QUERY, term: 'logarithmic' })).toHaveLength(2);
  });

  it('treats the term as a conjunction of tokens', () => {
    expect(filterCatalog(CATALOG, { ...EMPTY_QUERY, term: 'pickett logarithmic' })).toHaveLength(2);
    expect(filterCatalog(CATALOG, { ...EMPTY_QUERY, term: 'pickett flan' })).toHaveLength(0);
  });

  it('intersects facets', () => {
    const slide = filterCatalog(CATALOG, { ...EMPTY_QUERY, families: ['slide-rule'] });
    expect(slide.length).toBeGreaterThanOrEqual(3);
    const typographic = filterCatalog(CATALOG, { ...EMPTY_QUERY, systems: ['Typographic'] });
    expect(typographic.every((a) => a.scaleUnits.some((s) => s.unit === 'pica' || s.unit === 'point' || s.unit === 'didot'))).toBe(true);
    expect(typographic.length).toBeLessThan(CATALOG.length);
  });

  it('bounds length with the normed millimetre value', () => {
    const pocket = filterCatalog(CATALOG, { ...EMPTY_QUERY, maxLengthMm: 100 });
    expect(pocket.length).toBeGreaterThan(0);
    expect(pocket.every((a) => a.dimensions.lengthMm <= 100)).toBe(true);
  });

  it('never mutates the source catalog', () => {
    const before = CATALOG.length;
    filterCatalog(CATALOG, { ...EMPTY_QUERY, families: ['electronics'] });
    expect(CATALOG).toHaveLength(before);
  });
});

describe('facets', () => {
  it('counts every family and orders by frequency', () => {
    const facets = facetCounts(CATALOG);
    expect(facets.families.reduce((n, f) => n + f.count, 0)).toBe(CATALOG.length);
    for (let i = 1; i < facets.families.length; i += 1) {
      expect(facets.families[i - 1]!.count).toBeGreaterThanOrEqual(facets.families[i]!.count);
    }
  });

  it('derives a length domain for the size rail', () => {
    const { lengthBounds } = facetCounts(CATALOG);
    expect(lengthBounds.min).toBeGreaterThan(0);
    expect(lengthBounds.max).toBeGreaterThan(lengthBounds.min);
  });
});

describe('small multiples', () => {
  it('surfaces comparable artifacts sharing family and at least one scale', () => {
    const first = CATALOG[0]!;
    const siblings = smallMultiples(CATALOG, first);
    expect(siblings.every((a) => a.family === first.family)).toBe(true);
    expect(siblings.some((a) => a.family === 'slide-rule')).toBe(true);
  });
});

describe('units in use', () => {
  it('includes the non-linear members of the unit registry', () => {
    const used = unitsInUse(CATALOG);
    expect(used).toContain('awg');
    expect(used).toContain('phi');
    expect(used).toContain('modulor');
    expect(used).toContain('deg');
  });
});
