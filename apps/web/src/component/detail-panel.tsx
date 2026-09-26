import {
  UNITS,
  aspectRatio,
  familyById,
  formatGrams,
  formatMm,
  formatTolerance,
  formatYear,
  graduations,
  projectLength,
  type Artifact,
  type ConversionRow,
} from '@datum/domain';
import { Glyph } from './glyph';
import { TrueSize } from './true-size';
import { useStore } from '../store';

function Row({ k, v, mono = true }: { readonly k: string; readonly v: string; readonly mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-hairline/60 py-1">
      <span className="label">{k}</span>
      <span className={mono ? 'cell text-right tabular-nums text-scale' : 'text-right text-[12px] text-scale'}>{v}</span>
    </div>
  );
}

function ConversionTable({ rows }: { readonly rows: readonly ConversionRow[] }) {
  return (
    <table className="w-full">
      <caption className="label mb-1 text-left">projected onto the longest edge</caption>
      <thead>
        <tr className="border-b border-hairline-strong">
          <th scope="col" className="label py-1 text-left">unit</th>
          <th scope="col" className="label py-1 text-right">value</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.unit} className="border-b border-hairline/50">
            <td className="py-1 font-mono text-[11px] text-datum/80">{UNITS[row.unit].name}</td>
            <td className="py-1 text-right font-mono text-[11px] tabular-nums">{row.display}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function DetailPanel({ artifact }: { readonly artifact: Artifact | null }) {
  const trueSize = useStore((s) => s.trueSize);
  const togglePanel = useStore((s) => s.togglePanel);

  if (artifact === null) {
    return (
      <aside className="hidden w-80 shrink-0 flex-col border-l border-hairline bg-chassis xl:flex">
        <p className="px-3 py-4 font-mono text-xs leading-relaxed text-scale-faint">
          select a row to open its spec sheet.
          <br />
          <br />↑↓ move · ⏎ open · esc close · / search
        </p>
      </aside>
    );
  }

  const d = artifact.dimensions;
  const family = familyById(artifact.family);

  return (
    <aside className="flex w-80 shrink-0 flex-col overflow-y-auto border-l border-hairline bg-chassis" aria-label={`${artifact.title} spec sheet`}>
      <div className="flex items-start justify-between gap-2 border-b border-hairline px-3 py-2.5">
        <div className="min-w-0">
          <p className="label mb-1">{`${family.glyph} ${family.label}`}</p>
          <h2 className="truncate text-[15px] leading-tight font-medium">{artifact.title}</h2>
          <p className="cell mt-0.5 text-scale-faint">{artifact.subtitle}</p>
        </div>
        <button type="button" onClick={togglePanel} aria-label="Close spec sheet" className="chip">esc</button>
      </div>

      <div className="flex items-center gap-3 border-b border-hairline px-3 py-3">
        <Glyph artifact={artifact} spec={d} scale={0.09} />
        <p className="cell text-scale-dim">
          {formatMm(d.lengthMm)} × {formatMm(d.widthMm)}
          <br />
          <span className="text-scale-faint">ratio {aspectRatio(d).toFixed(2)}:1</span>
        </p>
      </div>

      <p className="border-b border-hairline px-3 py-2.5 text-[12px] leading-relaxed text-scale-dim">{artifact.blurb}</p>

      <div className="px-3 py-2">
        <Row k="maker" v={`${artifact.origin.maker} · ${formatYear(artifact.origin.year)}`} mono={false} />
        {artifact.origin.place === undefined ? null : <Row k="origin" v={artifact.origin.place} mono={false} />}
        <Row k="material" v={artifact.materials.join(', ')} mono={false} />
        {d.thicknessMm === null ? null : <Row k="thickness" v={formatMm(d.thicknessMm)} />}
        {d.weightGrams === null ? null : <Row k="mass" v={formatGrams(d.weightGrams)} />}
        {d.toleranceMm === null ? null : <Row k="tolerance" v={formatTolerance(d.toleranceMm)} />}
        <Row k="catalog" v={artifact.id.toUpperCase()} />
        <Row k="revision" v={artifact.revisionLog.length === 0 ? 'rev 0 · verified' : `rev ${artifact.revisionLog.length} · ledgered`} />
      </div>

      <div className="border-t border-hairline px-3 py-2.5">
        <h3 className="label mb-1">scale units</h3>
        <table className="w-full">
          <thead>
            <tr className="border-b border-hairline-strong">
              <th scope="col" className="label py-1 text-left">unit</th>
              <th scope="col" className="label py-1 text-left">markings</th>
              <th scope="col" className="label py-1 text-right">incr</th>
              <th scope="col" className="label py-1 text-right">grads</th>
            </tr>
          </thead>
          <tbody>
            {artifact.scaleUnits.map((scale) => (
              <tr key={scale.unit} className="border-b border-hairline/50">
                <td className="py-1 font-mono text-[11px] text-datum/80">{UNITS[scale.unit].name}</td>
                <td className="py-1 font-mono text-[11px] text-scale-dim">{scale.markings}</td>
                <td className="py-1 text-right font-mono text-[11px] tabular-nums">{formatMm(scale.incrementMm)}</td>
                <td className="py-1 text-right font-mono text-[11px] tabular-nums text-scale-dim">{graduations(d.lengthMm, scale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-hairline px-3 py-2.5">
        <ConversionTable rows={projectLength(artifact)} />
      </div>

      <div className="border-t border-hairline px-3 py-2.5">
        <h3 className="label mb-1">provenance</h3>
        <a
          href={artifact.provenance.sourceUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="cell text-datum underline decoration-datum/40 underline-offset-2 hover:decoration-datum"
        >
          {artifact.provenance.sourceName} ↗
        </a>
        <p className="cell mt-1 text-scale-faint">
          {artifact.provenance.license} · retrieved {artifact.provenance.retrievedAt}
        </p>
      </div>

      {trueSize ? <TrueSize artifact={artifact} /> : null}
    </aside>
  );
}
