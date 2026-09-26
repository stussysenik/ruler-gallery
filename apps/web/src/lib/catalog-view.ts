import { useMemo } from 'react';
import { CATALOG, EMPTY_QUERY, facetCounts, filterCatalog, sortCatalog, type Facets } from '@datum/catalog';
import type { Artifact } from '@datum/domain';
import { useStore, type SortKey } from '../store';

const FACETS: Facets = facetCounts(CATALOG);

export interface CatalogView {
  readonly results: readonly Artifact[];
  readonly facets: Facets;
  readonly total: number;
  readonly cursorArtifact: Artifact | null;
  readonly cursorIndex: number;
}

export function useCatalog(): CatalogView {
  const query = useStore((s) => s.query);
  const sort = useStore((s) => s.sort);
  const cursor = useStore((s) => s.cursor);

  const results = useMemo(() => sortCatalog(filterCatalog(CATALOG, query), sort), [query, sort]);
  const cursorIndex = Math.min(cursor, Math.max(0, results.length - 1));
  const cursorArtifact = results[cursorIndex] ?? null;

  return { results, facets: FACETS, total: CATALOG.length, cursorArtifact, cursorIndex };
}

export const COLLECTION = CATALOG;
export const BASE_QUERY = EMPTY_QUERY;
export type { SortKey };
