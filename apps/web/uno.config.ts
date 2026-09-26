import { defineConfig, presetWind3, transformerDirectives, transformerVariantGroup } from 'unocss';

const mono = 'ui-monospace, "SF Mono", "JetBrains Mono", "Geist Mono", Menlo, Consolas, monospace';
const sans = 'Inter, "Neue Haas Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif';

export default defineConfig({
  presets: [presetWind3({ dark: 'class' })],
  transformers: [transformerDirectives(), transformerVariantGroup()],
  theme: {
    fontFamily: { mono, sans },
    colors: {
      // Instrument panel: near-black chassis, paper-white scale, single amber datum.
      chassis: { DEFAULT: '#0b0c0e', raised: '#121417', sunk: '#07080a' },
      hairline: { DEFAULT: '#1e2126', strong: '#2c3037' },
      scale: { DEFAULT: '#e8e6e1', dim: '#8b8f98', faint: '#5a5f68' },
      datum: { DEFAULT: '#d8a657', dim: '#8a6a35' },
      live: '#5fd08a',
    },
  },
  shortcuts: {
    // Fixed-height, pre-allocated rows: the viewport never reflows while data loads.
    'row-grid': 'grid grid-cols-[4.5rem_minmax(11rem,1.6fr)_minmax(6rem,1fr)_5.5rem_4.5rem_5rem] items-center gap-x-3 h-8 px-3',
    'cell': 'font-mono text-[11px] leading-none truncate',
    'chip': 'inline-flex items-center h-5 px-1.5 font-mono text-[10px] tracking-wide border border-hairline-strong text-scale-dim hover:border-datum hover:text-datum transition-colors duration-75',
    'chip-on': 'inline-flex items-center h-5 px-1.5 font-mono text-[10px] tracking-wide border border-datum bg-datum/12 text-datum transition-colors duration-75',
    'label': 'font-mono text-[10px] uppercase tracking-[0.14em] text-scale-faint',
    'hatch': 'bg-[repeating-linear-gradient(45deg,transparent_0_4px,rgba(232,230,225,0.035)_4px_5px)]',
  },
});
