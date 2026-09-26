import { graduations, type Artifact, type DimensionalSpec } from '@datum/domain';

interface GlyphProps {
  readonly artifact: Artifact;
  readonly spec: DimensionalSpec;
  /** CSS pixels per millimetre. Fixed per layout so rows never reflow. */
  readonly scale: number;
  readonly ticks?: boolean;
}

/**
 * A proportion-true silhouette drawn from the artifact's own dimensions,
 * with its real graduation count as tick marks. No photography required.
 */
export function Glyph({ artifact, spec, scale, ticks = true }: GlyphProps) {
  const width = Math.max(6, Math.round(spec.lengthMm * scale));
  const height = Math.max(4, Math.round(spec.widthMm * scale));
  const primary = artifact.scaleUnits[0];
  const count = primary ? Math.min(graduations(spec.lengthMm, primary), 40) : 0;

  return (
    <div
      className="relative shrink-0 border border-hairline-strong bg-chassis-sunk"
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <div className="absolute inset-0 hatch" />
      {ticks && count > 1 ? (
        <div className="absolute inset-x-0 bottom-0 flex h-[3px] items-end" aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              className={i % 5 === 0 ? 'w-px h-[3px] bg-datum/70' : 'w-px h-[1.5px] bg-scale-faint'}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
