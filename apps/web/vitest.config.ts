import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@datum/domain': new URL('../../packages/domain/src/index.ts', import.meta.url).pathname,
      '@datum/catalog': new URL('../../packages/catalog/src/index.ts', import.meta.url).pathname,
    },
  },
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.ts', 'test/**/*.test.tsx'],
  },
});
