import type { CSSProperties } from 'react';
import { UNITS, formatGrams, formatMm, type Artifact } from '@datum/domain';
import { useCatalog } from '../lib/catalog-view';
import { useStore } from '../store';
import { Glyph } from './glyph';

const COLUMNS = 'row-grid';

function Row({ artifact, index, active, onSelect, onHover }: {
  readonly artifact: Artifact;
  readonly index: number;
  readonly active: boolean;
  readonly onSelect: () => void;
  readonly onHover: () => void;
}) {
  const scales = artifact.scaleUnits.map((s) => UNITS[s.unit].symbol).join(' ');

  return (
    <div
      role="row"
      aria-rowindex={index + 2}
      aria-selected={active}
      tabIndex={active ? 0 : -1}
      onClick={onSelect}
      onMouseEnter={onHover}
      onFocus={onSelect}
      className={[
        COLUMNS,
        'border-b border-hairline/70 cursor-pointer transition-colors duration-75',
        active ? 'bg-datum/10 text-scale' : 'text-scale-dim hover:bg-chassis-raised hover:text-scale',
      ].join(' ')}
    >
      <div role="gridcell" className="flex items-center gap-1.5">
        <Glyph artifact={artifact} spec={artifact.dimensions} scale={0.055} />
        <span className="cell text-scale-faint">{artifact.id.slice(2)}</span>
      </div>
      <div role="gridcell" className="min-w-0">
        <p className="truncate text-[12px] leading-tight font-medium">{artifact.title}</p>
        <p className="cell truncate text-scale-faint">{artifact.subtitle}</p>
      </div>
      <div role="gridcell" className="cell truncate text-scale-faint">{artifact.family}</div>
      <div role="gridcell" className="cell text-right tabular-nums">{formatMm(artifact.dimensions.lengthMm)}</div>
      <div role="gridcell" className="cell text-right tabular-nums">
        {artifact.dimensions.weightGrams === null ? '—' : formatGrams(artifact.dimensions.weightGrams)}
      </div>
      <div role="gridcell" className="cell truncate text-datum/80">{scales}</div>
    </div>
  );
}

export function Matrix() {
  const { results, cursorIndex, cursorArtifact } = useCatalog();
  const setCursor = useStore((s) => s.setCursor);

  return (
    <div role="grid" aria-label="Artifact matrix" aria-rowcount={results.length + 1} className="min-w-0 flex-1 overflow-y-auto">
      <div role="row" aria-rowindex={1} className={COLUMNS}>
        <div role="columnheader" className="label">glyph</div>
        <div role="columnheader" className="label">artifact</div>
        <div role="columnheader" className="label">family</div>
        <div role="columnheader" className="label text-right">length</div>
        <div role="columnheader" className="label text-right">mass</div>
        <div role="columnheader" className="label">scales</div>
      </div>

      {results.length === 0 ? (
        <p className="px-3 py-6 font-mono text-xs text-scale-faint">no artifact matches this query. reset to continue.</p>
      ) : (
        results.map((artifact, index) => (
          <div
            key={artifact.id}
            style={{ contentVisibility: 'auto', containIntrinsicSize: '0 2rem' } as CSSProperties}
          >
            <Row artifact={artifact} index={index} active={index === cursorIndex} onSelect={() => setCursor(index)} onHover={() => setCursor(index)} />
          </div>
        ))
      )}

      <span className="sr-only" aria-live="polite">
        {cursorArtifact === null ? 'no results' : `${cursorArtifact.title}, row ${cursorIndex + 1} of ${results.length}`}
      </span>
    </div>
  );
}
