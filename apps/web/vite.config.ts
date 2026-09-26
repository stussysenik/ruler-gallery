import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import UnoCSS from 'unocss/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [UnoCSS(), react()],
  resolve: {
    alias: {
      '@datum/domain': fileURLToPath(new URL('../../packages/domain/src/index.ts', import.meta.url)),
      '@datum/catalog': fileURLToPath(new URL('../../packages/catalog/src/index.ts', import.meta.url)),
    },
  },
  build: {
    target: 'es2022',
    reportCompressedSize: true,
    rollupOptions: {
      output: {
        manualChunks: (id) => (id.includes('node_modules') ? 'vendor' : undefined),
      },
    },
  },
});
