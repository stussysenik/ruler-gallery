import { create } from 'zustand';
import { EMPTY_QUERY, type CatalogQuery } from '@datum/catalog';
import type { FamilyId } from '@datum/domain';

export type SortKey = 'index' | 'length' | 'year' | 'mass' | 'family';

export const SORTS: readonly { readonly key: SortKey; readonly label: string }[] = Object.freeze([
  { key: 'index', label: 'IDX' },
  { key: 'length', label: 'LEN' },
  { key: 'year', label: 'YR' },
  { key: 'mass', label: 'MASS' },
  { key: 'family', label: 'FAM' },
]);

export type Reference = 'card' | 'rule' | 'quarter';

export const REFERENCE_MM: Readonly<Record<Reference, number>> = Object.freeze({
  card: 85.6,
  rule: 100,
  quarter: 24.26,
});

export const REFERENCE_LABEL: Readonly<Record<Reference, string>> = Object.freeze({
  card: 'ISO 216 card · 85.60 mm',
  rule: '100 mm steel rule',
  quarter: 'US quarter · 24.26 mm',
});

const CALIBRATION_KEY = 'datum.pxPerMm';

const readCalibration = (): number | null => {
  const raw = globalThis.localStorage?.getItem(CALIBRATION_KEY);
  if (raw === null || raw === undefined) return null;
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) && value > 0 ? value : null;
};

interface Toggle {
  (key: 'families' | 'systems' | 'materials' | 'tags', value: string | FamilyId): void;
}

interface Store {
  readonly query: CatalogQuery;
  readonly sort: SortKey;
  readonly cursor: number;
  readonly panelOpen: boolean;
  readonly trueSize: boolean;
  readonly pxPerMm: number | null;
  readonly reference: Reference;
  setTerm(term: string): void;
  toggle: Toggle;
  setMaxLength(maxLengthMm: number | null): void;
  setRevisedOnly(on: boolean): void;
  reset(): void;
  setSort(sort: SortKey): void;
  togglePanel(): void;
  moveCursor(delta: number, count: number): void;
  setCursor(cursor: number): void;
  toggleTrueSize(): void;
  calibrate(pxPerMm: number): void;
  setReference(reference: Reference): void;
}

export const useStore = create<Store>((set) => ({
  query: EMPTY_QUERY,
  sort: 'index',
  cursor: 0,
  panelOpen: true,
  trueSize: false,
  pxPerMm: readCalibration(),
  reference: 'card',

  setTerm: (term) => set((s) => ({ query: { ...s.query, term }, cursor: 0 })),

  toggle: (key, value) =>
    set((s) => {
      const current = s.query[key] as readonly string[];
      const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      return { query: { ...s.query, [key]: next }, cursor: 0 };
    }),

  setMaxLength: (maxLengthMm) => set((s) => ({ query: { ...s.query, maxLengthMm }, cursor: 0 })),
  setRevisedOnly: (includeRevisedOnly) => set((s) => ({ query: { ...s.query, includeRevisedOnly }, cursor: 0 })),
  reset: () => set({ query: EMPTY_QUERY, cursor: 0 }),

  setSort: (sort) => set({ sort }),

  togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),
  setCursor: (cursor) => set({ cursor }),
  moveCursor: (delta, count) =>
    set((s) => {
      if (count === 0) return s;
      const next = Math.min(count - 1, Math.max(0, s.cursor + delta));
      return { cursor: next };
    }),

  toggleTrueSize: () => set((s) => ({ trueSize: !s.trueSize })),

  calibrate: (pxPerMm) => {
    globalThis.localStorage?.setItem(CALIBRATION_KEY, String(pxPerMm));
    set({ pxPerMm, trueSize: true });
  },

  setReference: (reference) => set({ reference }),
}));

export function activeFilterCount(query: CatalogQuery): number {
  return (
    query.families.length +
    query.systems.length +
    query.materials.length +
    query.tags.length +
    (query.maxLengthMm === null ? 0 : 1) +
    (query.includeRevisedOnly ? 1 : 0) +
    (query.term === '' ? 0 : 1)
  );
}
