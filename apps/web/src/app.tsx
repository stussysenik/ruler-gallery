import { useEffect } from 'react';
import { useCatalog } from './lib/catalog-view';
import { useStore } from './store';
import { DetailPanel } from './component/detail-panel';
import { FilterRail } from './component/filter-rail';
import { Header } from './component/header';
import { Matrix } from './component/matrix';
import { StatusBar } from './component/status-bar';

const PAGE = 8;

function useKeyboardNav() {
  const { results } = useCatalog();
  const moveCursor = useStore((s) => s.moveCursor);
  const togglePanel = useStore((s) => s.togglePanel);
  const panelOpen = useStore((s) => s.panelOpen);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';

      if (event.key === '/' && !typing) {
        event.preventDefault();
        document.getElementById('q')?.focus();
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        if (typing) target?.blur();
        else if (panelOpen) togglePanel();
        return;
      }
      if (typing) return;

      const delta = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 0;
      if (delta !== 0) {
        event.preventDefault();
        moveCursor(delta, results.length);
        return;
      }
      if (event.key === 'PageDown' || event.key === 'PageUp') {
        event.preventDefault();
        moveCursor(event.key === 'PageDown' ? PAGE : -PAGE, results.length);
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        togglePanel();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [results.length, moveCursor, togglePanel, panelOpen]);
}

export function App() {
  const { cursorArtifact } = useCatalog();
  const panelOpen = useStore((s) => s.panelOpen);
  useKeyboardNav();

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-chassis font-sans text-scale antialiased">
      <Header />
      <main className="flex min-h-0 flex-1">
        <FilterRail />
        <Matrix />
        <DetailPanel artifact={panelOpen ? cursorArtifact : null} />
      </main>
      <StatusBar />
    </div>
  );
}
