import { sveltekit } from '@sveltejs/kit/vite';
import { svelteTesting } from '@testing-library/svelte/vite';
import { defineConfig } from 'vitest/config';
import { kitConfig } from './vite.config';

export default defineConfig({
  // svelteTesting() rewires the resolve conditions so jsdom-based component tests
  // get the browser build of Svelte (mount/unmount), not the SSR shim.
  plugins: [sveltekit(kitConfig), svelteTesting()],
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: [
        'src/lib/api/**/*.ts',
        'src/lib/features/**/*.ts',
        'src/lib/runtime-config/**/*.ts',
        'src/server/**/*.ts',
      ],
      exclude: ['**/*.test.ts', 'src/lib/honcho/**'],
      thresholds: {
        lines: 80,
        branches: 70,
      },
    },
    environment: 'jsdom',
    globals: false,
  },
});
