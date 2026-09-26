import { UNITS, type Artifact, type FamilyId, type UnitId } from '@datum/domain';

export interface CatalogQuery {
  readonly term: string;
  readonly families: readonly FamilyId[];
  readonly systems: readonly string[];
  readonly materials: readonly string[];
  readonly tags: readonly string[];
  readonly maxLengthMm: number | null;
  readonly includeRevisedOnly: boolean;
}

export const EMPTY_QUERY: CatalogQuery = Object.freeze({
  term: '',
  families: [],
  systems: [],
  materials: [],
  tags: [],
  maxLengthMm: null,
  includeRevisedOnly: false,
});

export interface FacetBucket {
  readonly key: string;
  readonly count: number;
}

export interface Facets {
  readonly families: readonly FacetBucket[];
  readonly systems: readonly FacetBucket[];
  readonly materials: readonly FacetBucket[];
  readonly tags: readonly FacetBucket[];
  readonly lengthBounds: { readonly min: number; readonly max: number };
}

const tokens = (value: string): readonly string[] =>
  value
    .toLowerCase()
    .split(/[^a-z0-9+./]+/)
    .filter((t) => t.length > 1);

/** Every dimension of an artifact as lowercase haystack fragments. */
function haystack(artifact: Artifact): readonly string[] {
  return [
    ...tokens(artifact.title),
    ...tokens(artifact.subtitle),
    ...tokens(artifact.blurb),
    ...tokens(artifact.family),
    ...tokens(artifact.origin.maker),
    ...artifact.materials.flatMap(tokens),
    ...artifact.tags.flatMap(tokens),
    ...artifact.disciplines.flatMap(tokens),
    ...artifact.scaleUnits.map((s) => UNITS[s.unit].name.toLowerCase()),
  ];
}

function matchesTerm(artifact: Artifact, term: string): boolean {
  const needle = tokens(term);
  if (needle.length === 0) return true;
  const hay = haystack(artifact);
  return needle.every((t) => hay.some((fragment) => fragment.includes(t)));
}

export function filterCatalog(catalog: readonly Artifact[], query: CatalogQuery): readonly Artifact[] {
  const materialSet = new Set(query.materials.map((m) => m.toLowerCase()));
  const tagSet = new Set(query.tags);
  const familySet = new Set<string>(query.families);

  return catalog.filter((artifact) => {
    if (!matchesTerm(artifact, query.term)) return false;
    if (familySet.size > 0 && !familySet.has(artifact.family)) return false;
    if (tagSet.size > 0 && ![...tagSet].every((t) => artifact.tags.includes(t))) return false;
    if (materialSet.size > 0 && ![...materialSet].every((m) => artifact.materials.some((x) => x.toLowerCase() === m))) return false;

    if (query.systems.length > 0) {
      const systems = new Set(artifact.scaleUnits.map((s) => UNITS[s.unit].system));
      if (!query.systems.some((s) => systems.has(s as never))) return false;
    }
    if (query.maxLengthMm !== null && artifact.dimensions.lengthMm > query.maxLengthMm) return false;
    if (query.includeRevisedOnly && artifact.revisionLog.length === 0) return false;

    return true;
  });
}

function tally(catalog: readonly Artifact[], pick: (a: Artifact) => readonly string[]): readonly FacetBucket[] {
  const counts = new Map<string, number>();
  for (const artifact of catalog) {
    for (const key of pick(artifact)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Object.freeze(
    [...counts.entries()]
      .map(([key, count]): FacetBucket => ({ key, count }))
      .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key)),
  );
}

export function facetCounts(catalog: readonly Artifact[]): Facets {
  const lengths = catalog.map((a) => a.dimensions.lengthMm);
  return Object.freeze({
    families: tally(catalog, (a) => [a.family]),
    systems: tally(catalog, (a) => [...new Set(a.scaleUnits.map((s) => UNITS[s.unit].system))]),
    materials: tally(catalog, (a) => a.materials),
    tags: tally(catalog, (a) => a.tags),
    lengthBounds: Object.freeze({
      min: lengths.length > 0 ? Math.min(...lengths) : 0,
      max: lengths.length > 0 ? Math.max(...lengths) : 0,
    }),
  });
}

/** Small multiples: variants of one artifact, projected side by side. */
export function smallMultiples(catalog: readonly Artifact[], artifact: Artifact): readonly Artifact[] {
  return catalog.filter(
    (a) => a.id !== artifact.id && a.family === artifact.family && a.scaleUnits.some((s) => artifact.scaleUnits.some((t) => t.unit === s.unit)),
  );
}

export function unitsInUse(catalog: readonly Artifact[]): readonly UnitId[] {
  const used = new Set<UnitId>();
  for (const artifact of catalog) for (const scale of artifact.scaleUnits) used.add(scale.unit);
  return Object.freeze([...used].sort());
}

export type SortKey = 'index' | 'length' | 'year' | 'mass' | 'family';

const COMPARATORS: Readonly<Record<SortKey, (a: Artifact, b: Artifact) => number>> = Object.freeze({
  index: (a, b) => a.id.localeCompare(b.id),
  length: (a, b) => b.dimensions.lengthMm - a.dimensions.lengthMm,
  year: (a, b) => (a.origin.year ?? -1) - (b.origin.year ?? -1) || a.id.localeCompare(b.id),
  mass: (a, b) => (b.dimensions.weightGrams ?? -1) - (a.dimensions.weightGrams ?? -1),
  family: (a, b) => a.family.localeCompare(b.family) || a.id.localeCompare(b.id),
});

export function sortCatalog(catalog: readonly Artifact[], sort: SortKey): readonly Artifact[] {
  return Object.freeze([...catalog].sort(COMPARATORS[sort]));
}
