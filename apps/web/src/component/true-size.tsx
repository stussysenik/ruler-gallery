import { useState } from 'react';
import { REFERENCE_LABEL, REFERENCE_MM, useStore } from '../store';
import { calibrate, projectMm } from '../lib/calibration';
import type { Artifact } from '@datum/domain';

export function TrueSize({ artifact }: { readonly artifact: Artifact | null }) {
  const pxPerMm = useStore((s) => s.pxPerMm);
  const reference = useStore((s) => s.reference);
  const setReference = useStore((s) => s.setReference);
  const calibrateStore = useStore((s) => s.calibrate);
  const [draft, setDraft] = useState(360);

  const result = calibrate({ px: draft, mm: REFERENCE_MM[reference] });
  const barPx = projectMm(100, pxPerMm);
  const artifactPx = artifact === null ? null : projectMm(artifact.dimensions.lengthMm, pxPerMm);

  return (
    <div className="border-t border-hairline bg-chassis-sunk px-3 py-2.5">
      <h3 className="label mb-2">true size · 1:1</h3>

      <div className="mb-2 flex flex-wrap gap-1">
        {(Object.keys(REFERENCE_MM) as (keyof typeof REFERENCE_MM)[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setReference(key)}
            aria-pressed={reference === key}
            className={reference === key ? 'chip-on' : 'chip'}
          >
            {key}
          </button>
        ))}
      </div>

      <label className="label mb-1 block" htmlFor="span">
        {REFERENCE_LABEL[reference]} — drag the slider to the measured span
      </label>
      <input
        id="span"
        type="range"
        min={120}
        max={1400}
        step={1}
        value={draft}
        onChange={(e) => setDraft(Number(e.currentTarget.value))}
        className="w-full accent-[#d8a657]"
      />

      <div className="mt-2 flex items-baseline gap-2">
        <button type="button" onClick={() => result && calibrateStore(result.pxPerMm)} className="chip">
          calibrate · {draft} px
        </button>
        <span className="cell text-scale-faint">
          {result ? `${result.pxPerMm.toFixed(3)} px/mm · ${result.dpi} dpi · ${result.confidence}` : '—'}
        </span>
      </div>

      <div className="mt-3 border-t border-hairline pt-2.5">
        {barPx === null ? (
          <p className="cell text-scale-faint">uncalibrated — a 100 mm bar cannot be drawn honestly.</p>
        ) : (
          <div className="flex flex-col gap-2">
            <ScaleBar px={barPx} label="100 mm reference" />
            {artifact === null || artifactPx === null ? null : (
              <ScaleBar px={artifactPx} label={`${artifact.title} · ${artifact.dimensions.lengthMm} mm`} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ScaleBar({ px, label }: { readonly px: number; readonly label: string }) {
  const width = Math.min(px, 1200);
  return (
    <figure>
      <div className="relative h-4 border border-datum/60" style={{ width: `${width}px` }}>
        <div className="absolute inset-x-0 top-1/2 h-px bg-datum" />
        {Array.from({ length: 11 }, (_, i) => (
          <span key={i} className={i % 5 === 0 ? 'absolute top-0 h-full w-px bg-datum' : 'absolute top-0 h-1/2 w-px bg-datum/60'} style={{ left: `${i * 10}%` }} />
        ))}
      </div>
      <figcaption className="cell mt-1 text-scale-faint">
        {label} · {px.toFixed(1)} px{px > width ? ' (clipped)' : ''}
      </figcaption>
    </figure>
  );
}
