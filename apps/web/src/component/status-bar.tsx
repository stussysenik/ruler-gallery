import { useCatalog } from '../lib/catalog-view';
import { useStore } from '../store';

export function StatusBar() {
  const { results, total, cursorArtifact, cursorIndex } = useCatalog();
  const pxPerMm = useStore((s) => s.pxPerMm);
  const trueSize = useStore((s) => s.trueSize);

  return (
    <footer className="flex h-7 shrink-0 items-center gap-3 border-t border-hairline bg-chassis-raised px-3 font-mono text-[10px] text-scale-faint">
      <span className="text-scale-dim">
        {results.length}/{total} artifacts
      </span>
      <span className="h-3 w-px bg-hairline" />
      <span className="tabular-nums">
        row {results.length === 0 ? 0 : cursorIndex + 1}
        {cursorArtifact === null ? '' : ` · ${cursorArtifact.title}`}
      </span>
      <span className="h-3 w-px bg-hairline" />
      <span>{trueSize ? (pxPerMm === null ? '1:1 uncalibrated' : `1:1 · ${pxPerMm.toFixed(3)} px/mm`) : 'scale: nominal'}</span>
      <span className="ml-auto hidden gap-3 md:flex">
        <span>↑↓ move</span>
        <span>⏎ spec</span>
        <span>⏎ spec</span>
        <span>esc close</span>
        <span>/ search</span>
      </span>
    </footer>
  );
}
