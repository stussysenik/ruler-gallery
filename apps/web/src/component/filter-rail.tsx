import type { ReactNode } from 'react';
import { familyById, type FamilyId } from '@datum/domain';
import { useStore } from '../store';
import { useCatalog } from '../lib/catalog-view';

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-b border-hairline px-3 py-2.5">
      <h3 className="label mb-2">{title}</h3>
      <div className="flex flex-wrap gap-1">{children}</div>
    </section>
  );
}

function Chip({ on, label, count, onClick }: { on: boolean; label: string; count?: number; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={on ? 'chip-on' : 'chip'}>
      {label}
      {count === undefined ? null : <span className="ml-1 opacity-55">{count}</span>}
    </button>
  );
}

export function FilterRail() {
  const { facets, results } = useCatalog();
  const query = useStore((s) => s.query);
  const toggle = useStore((s) => s.toggle);
  const setMaxLength = useStore((s) => s.setMaxLength);
  const setRevisedOnly = useStore((s) => s.setRevisedOnly);

  const max = facets.lengthBounds.max;
  const step = Math.max(1, Math.round(max / 20));
  const ceiling = Math.ceil(max / step) * step;

  return (
    <nav aria-label="Catalog filters" className="w-56 shrink-0 overflow-y-auto border-r border-hairline bg-chassis">
      <Group title={`family · ${facets.families.length}`}>
        {facets.families.map((f) => (
          <Chip
            key={f.key}
            on={query.families.includes(f.key as FamilyId)}
            label={`${familyById(f.key as FamilyId).glyph} ${f.key}`}
            count={f.count}
            onClick={() => toggle('families', f.key)}
          />
        ))}
      </Group>

      <Group title="scale system">
        {facets.systems.map((f) => (
          <Chip key={f.key} on={query.systems.includes(f.key)} label={f.key} count={f.count} onClick={() => toggle('systems', f.key)} />
        ))}
      </Group>

      <Group title="material">
        {facets.materials.slice(0, 18).map((f) => (
          <Chip key={f.key} on={query.materials.includes(f.key.toLowerCase())} label={f.key} count={f.count} onClick={() => toggle('materials', f.key.toLowerCase())} />
        ))}
      </Group>

      <Group title="tag">
        {facets.tags.map((f) => (
          <Chip key={f.key} on={query.tags.includes(f.key)} label={f.key} count={f.count} onClick={() => toggle('tags', f.key)} />
        ))}
      </Group>

      <section className="border-b border-hairline px-3 py-2.5">
        <h3 className="label mb-2">max length</h3>
        <input
          type="range"
          min={facets.lengthBounds.min}
          max={ceiling}
          step={step}
          value={query.maxLengthMm ?? ceiling}
          onChange={(e) => {
            const v = Number(e.currentTarget.value);
            setMaxLength(v >= ceiling ? null : v);
          }}
          aria-label="Maximum length in millimetres"
          className="w-full accent-[#d8a657]"
        />
        <p className="cell mt-1.5 text-scale-dim">
          ≤ {query.maxLengthMm ?? ceiling} mm <span className="text-scale-faint">· {results.length} in view</span>
        </p>
      </section>

      <section className="px-3 py-2.5">
        <label className="flex cursor-pointer items-center gap-2 font-mono text-[10px] text-scale-dim">
          <input
            type="checkbox"
            checked={query.includeRevisedOnly}
            onChange={(e) => setRevisedOnly(e.currentTarget.checked)}
            className="accent-[#d8a657]"
          />
          revised ledger only
        </label>
      </section>
    </nav>
  );
}
