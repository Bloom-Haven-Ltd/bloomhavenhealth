import { defineConfig } from 'vitest/config';
import path from 'node:path';

/**
 * Test config for the public marketing site.
 *
 * Environment is `node`, not `jsdom`: what Phase 8 tests is logic — the shared
 * validation schema, the FAQ search/filter helpers, and the route-handler
 * pipeline — all of which run on the server or in plain TypeScript. None of it
 * touches the DOM, so pulling in `@vitejs/plugin-react` and `jsdom` (neither of
 * which this project depends on) would mean installing an entire toolchain to
 * test functions that never render. Component behaviour is checked by the real
 * build and the manual accessibility pass instead.
 *
 * The `@/` alias mirrors tsconfig.json so a test imports exactly what the app
 * imports; there is no second copy of the module graph.
 */
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/**/*.test.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
