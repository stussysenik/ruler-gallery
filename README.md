# DATUM

**remix · re-think · re:imagine**

A catalog of tactile measuring instruments — slide rules, engineer's scales, pica gauges, FR4
component rules, e-ink desk meters, ARUCO calibration tiles. 24 artifacts, 11 families, one
normed unit system, zero layout shift.

> Inherited from Johannes Mutter's *Pickett N600-ES slide ruler, 1962* and the
> [Sliderule Museum](https://www.sliderulemuseum.com). Skeuomorphism, but the mechanism works.

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm verify     # typecheck + 43 tests + build
pnpm bundle     # build + gzip budget report
```

---

## 1. Monorepo topology

```
ruler-gallery/
├── packages/
│   ├── domain/     @datum/domain    bounded contexts + invariants. Zero runtime deps.
│   └── catalog/    @datum/catalog   seed rows → validated aggregates + query layer.
├── apps/
│   └── web/        @datum/web       Vite + React 19 + UnoCSS + Zustand
└── scripts/
    └── bundle-report.mjs
```

**Source-first internal packages.** Every package exports TypeScript source
(`"exports": { ".": "./src/index.ts" }`) and consumers alias to it. There is no
`dist` for libraries, no `tsup`, no dual build — one source of truth, and the app
bundles exactly what the tests ran against. `build` on a package is a
`tsc` validation pass, not an emit. Publishing a library later means adding a
bundler, not restructuring.

`tsconfig.base.json` runs at maximum strictness: `noUncheckedIndexedAccess`,
`exactOptionalPropertyTypes`, `noImplicitReturns`, `verbatimModuleSyntax`,
`isolatedDeclarations`. The app relaxes **only** `isolatedDeclarations`, because a
private SPA emits no declarations.

---

## 2. Domain model

```
┌─ Catalog ──────────────┐  ┌─ Asset ─────────┐  ┌─ Community ────────┐
│ Artifact (aggregate)   │  │ MediaAsset      │  │ Submission         │
│  ├ DimensionalSpec  VO │→ │  aspect         │  │  (pending)         │
│  └ ScaleUnit[]      VO │  │  focalPoint     │  └────────────────────┘
└────────────────────────┘  └─────────────────┘
```

| Type | Kind | File |
| --- | --- | --- |
| `Artifact` | aggregate root, deep-frozen | `packages/domain/src/artifact.ts` |
| `DimensionalSpec` | value object, mm + grams | `dimensions.ts` |
| `ScaleUnit` | value object, `unit × markings × increment × range` | `scale-unit.ts` |
| `MediaAsset` | entity | `taxonomy.ts` |
| `ScaleUnitViolation`, `InvariantViolation`, `Result` | value objects | `result.ts` |

### Invariants

Construction returns `Result<T, readonly Violation[]>` — never throws, never returns a
half-built aggregate.

| Rule | Statement |
| --- | --- |
| `INV-01` | **Scale Multiplicity** — an artifact carries ≥ 1 `ScaleUnit`. No scale, no artifact. |
| `INV-02` | **Dimensional Integrity** — planar edges strictly positive, `lengthMm ≥ widthMm`, tolerance never wider than the object. |
| `INV-03` | **Material Trace** — an artifact is made of something. |
| `INV-04` | **Addressability** — every artifact is reachable by a `kebab-case` slug. |
| `INV-05` | **Revision Ledger** — verified dimensions cannot be mutated. `reviseDimensions` is the only door, and it appends a `RevisionEntry` with `before`/`after`. |
| `INV-06` | **Taxonomy Closure** — families come from the registry. |

`INV-05` is enforced by freezing, not by convention: the aggregate is `Object.freeze`d
recursively, and the test asserts the *original* is unchanged after a revision.

### Normed units

Every internal measurement is millimetres and grams. Inches, picas, points, didots,
mils and feet are **projections**, computed on demand.

```ts
projectLength(artifact)  // → ConversionRow[] — the same 129 mm read six ways
```

Two members of the registry are genuinely non-linear and say so:

- **AWG** — `d = 0.127 · 92^((36−n)/39)`, inverted for gauge-from-diameter.
- **Modulor** — snaps to the nearest Le Corbusier step (113, 226, 453, 906, 1809, 3618 mm).

---

## 3. Data pipeline

`SeedRow` is an untrusted flat row. `ingest` pushes it through `createArtifact`; a rejected
row **throws at module load**, so a bad datum is a build failure, not a runtime surprise.

```
SeedRow[]  →  ingest()  →  createArtifact()  →  Artifact (frozen)
                 ↓              ↓
             invariants      Result<_, Violation[]>
```

This is not theoretical. During the build, `pocket-carry-true-size-card` was written as
`[210, 297]` and rejected by `INV-02/DIM_NORMALISED` — an A4 card is portrait, and
`lengthMm` is defined as the longest edge. The row was corrected to `[297, 210]`.

Query and sorting live in `@datum/catalog` (`filterCatalog`, `facetCounts`, `sortCatalog`,
`smallMultiples`) — pure, unit-tested, and entirely free of React. The UI dispatches intents
and renders; it never filters.

---

## 4. Interface

Instrumentation, not a content feed. Tufte data-ink, McMaster-Carr density, Linear keyboard.

```
┌──────────────────────────────────────────────────────────────────────┐
│ DATUM · remix…      [ search / ]      sort IDX LEN YR MASS FAM  1:1  │
├────────────┬──────────────────────────────────────┬──────────────────┤
│ family     │ glyph  artifact      family  len …   │  SPEC SHEET      │
│ system     │ ▤▤001 Pickett N600-ES slide-rule … │  maker / year    │
│ material   │ ▤▤002 Pickett N4-T   slide-rule …   │  DimensionalSpec │
│ tag        │ ▤▤003 Faber-Castell  slide-rule …   │  scale units     │
│ max length │ ▤▤004 Curta CS-1     tactile  …     │  projections     │
├────────────┴──────────────────────────────────────┴──────────────────┤
│ 24/24 artifacts · row 1 · Pickett N600-ES   scale: nominal   ↑↓ ⏎ esc│
└──────────────────────────────────────────────────────────────────────┘
```

- **Rows are 32 px, fixed.** Every cell is a grid track; nothing is intrinsic-sized, so
  nothing reflows. Containers are pre-allocated from `MediaAsset.aspect` before data lands.
- **The glyph is data, not decoration.** Each row draws a proportion-true silhouette from
  `DimensionalSpec` at `0.055 px/mm`, with its real graduation count as tick marks. No
  photography required — and the artwork can never contradict the numbers.
- **Small multiples** live in the `smallMultiples()` query: same family, at least one shared
  scale unit, no modal round-trip.
- **1:1 true size.** Calibrate against an ISO card, a 100 mm rule, or a US quarter; the panel
  then draws a real 100 mm bar and the selected artifact at physical size. Uncalibrated, it
  refuses to draw rather than lie.

### Keyboard

| Key | Action |
| --- | --- |
| `/` | focus search |
| `↑ ↓ ← →` | move cursor |
| `PageUp / PageDown` | move by 8 |
| `⏎` | toggle spec sheet |
| `Esc` | blur input, else close spec sheet |

One selection concept: the cursor *is* the selection, plus a single `panelOpen` disclosure.
There is no second "selected id" to fall out of sync.

---

## 5. Stack, and what was deliberately left out

| Decision | Choice | Why |
| --- | --- | --- |
| Framework | Vite 8 + React 19 | Static catalog; no server, no SSR, no hydration cost. |
| State | Zustand | Atomic key-value subscriptions. A filter toggle must not re-render the grid. |
| Styling | UnoCSS (`presetWind3`) | Build-time JIT, arbitrary values, one theme file. `chassis / hairline / scale / datum` tokens replace ad-hoc greys. |
| Validation | hand-rolled `Result` | Zero deps. The domain needs 6 rules, not Zod. |
| Long tail | `content-visibility: auto` | See below. |
| ~~TanStack Virtual~~ | **omitted** | 24 rows do not need virtualization. Native `content-visibility` + `contain-intrinsic-size` skips paint for off-screen rows at zero JS cost. Reach for it at ~50 rows. |
| ~~TanStack Query~~ | **omitted** | The catalog is a frozen, build-time constant. A cache layer over immutable data is ceremony. It arrives with the submission API. |
| ~~Airtable / Supabase / Sanity~~ | **omitted** | Schema lives in TypeScript, so the compiler enforces `INV-01…06`. A headless CMS cannot enforce a domain invariant. |

### Bundle — measured, not claimed

```
file                                     raw KB   gzip KB
---------------------------------------------------------
assets/vendor-DoPXMa9g.js               214.24   66.06   react-dom 19 + scheduler + zustand
assets/index-cuV7gZP3.js                 46.43   14.79   app + 24 artifacts
assets/index-DZ_NRBlE.css                10.04    2.46
index.html                                0.86    0.48
assets/rolldown-runtime-CbXtAM7H.js       0.58    0.36
---------------------------------------------------------
client JS                               261.24   81.21
```

**The 80 KB budget is missed by 1.21 KB, and it is not reachable with React 19.**
`react-dom/client` alone minifies to 66.06 KB gzip, so only 13.94 KB is left for the
application; ours — components, store, query layer, and the entire catalog payload with
24 blurbs — is 14.79 KB. The budget is 1.5% over, entirely because the framework floor
exceeds the allowance for it.

The lever, if the constraint is ever non-negotiable, is one line in `vite.config.ts`:

```ts
resolve: { alias: { react: 'preact/compat', 'react-dom/client': 'preact/compat' } }
```

That lands the total near 20 KB. It was not applied silently because swapping the rendering
runtime is a larger decision than being 1.21 KB heavy.

---

## 6. Verification

```
pnpm verify   # 3× typecheck · 43 tests · production build
```

| Suite | Tests | Covers |
| --- | --- | --- |
| `packages/domain` | 16 | unit round-trips, exact inch/foot/pica/didot definitions, non-linear AWG, `-0` suppression, all six invariants, ledger immutability |
| `packages/catalog` | 15 | ingestion, uniqueness, `INV-01` across the whole set, normed dimensions, conjunctive search, facet intersections, small multiples |
| `apps/web` | 12 | screen calibration, plus full-app render: matrix, spec sheet, search, keyboard cursor, Enter/Esc, sort, reset |

`apps/web` renders the real `<App />` in jsdom and drives it with `fireEvent` — the tests
click rows and read the DOM, so "it builds" is never confused with "it works".

---

## 7. Where it goes next

- **Photography.** `MediaAsset` already carries `aspect` and `focalPoint`; slots are
  pre-allocated, so adding macro shots cannot shift a single pixel.
- **`Submission`** — the third bounded context. The form writes `SeedRow`, ingestion
  validates it, and a rejected row returns its `InvariantViolation[]` to the contributor.
  That is the whole submission pipeline.
- **3D.** `ThreeDModel` is in the media union and unused. GLTF viewers are the natural
  medium for a K&E tri-scale.
- **Small multiples, first-class.** `smallMultiples()` is currently unused by the UI; it
  should become a persistent strip under the spec sheet.
