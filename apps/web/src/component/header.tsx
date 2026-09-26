import { activeFilterCount, SORTS, useStore } from '../store';

export function Header() {
  const term = useStore((s) => s.query.term);
  const setTerm = useStore((s) => s.setTerm);
  const sort = useStore((s) => s.sort);
  const setSort = useStore((s) => s.setSort);
  const reset = useStore((s) => s.reset);
  const query = useStore((s) => s.query);
  const trueSize = useStore((s) => s.trueSize);
  const toggleTrueSize = useStore((s) => s.toggleTrueSize);

  const filters = activeFilterCount(query);

  return (
    <header className="flex h-12 shrink-0 items-center gap-4 border-b border-hairline bg-chassis-raised px-3">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-sm tracking-[0.2em] text-scale">DATUM</span>
        <span className="label hidden sm:inline">remix · re-think · re:imagine</span>
      </div>

      <input
        id="q"
        value={term}
        onChange={(e) => setTerm(e.currentTarget.value)}
        placeholder="search  /"
        spellCheck={false}
        autoComplete="off"
        aria-label="Search the catalog"
        className="h-7 min-w-0 flex-1 border border-hairline bg-chassis-sunk px-2 font-mono text-xs text-scale outline-none placeholder:text-scale-faint focus:border-datum"
      />

      <div className="flex items-center gap-1" role="group" aria-label="Sort">
        <span className="label mr-1">sort</span>
        {SORTS.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setSort(s.key)}
            aria-pressed={sort === s.key}
            className={sort === s.key ? 'chip-on' : 'chip'}
          >
            {s.label}
          </button>
        ))}
      </div>

      <button type="button" onClick={toggleTrueSize} aria-pressed={trueSize} className={trueSize ? 'chip-on' : 'chip'}>
        1:1
      </button>

      <button type="button" onClick={reset} disabled={filters === 0} className={filters === 0 ? 'chip opacity-40' : 'chip'}>
        reset {filters > 0 ? `· ${filters}` : ''}
      </button>
    </header>
  );
}
