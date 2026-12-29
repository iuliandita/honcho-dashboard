import adapter from '@sveltejs/adapter-static';
import type { Config } from '@sveltejs/kit';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export const kitConfig = {
  preprocess: vitePreprocess(),
  adapter: adapter({
    pages: 'build',
    assets: 'build',
    fallback: 'index.html',
    precompress: false,
    strict: false,
  }),
} satisfies Config;

export default defineConfig({
  plugins: [tailwindcss(), sveltekit(kitConfig)],
  server: {
    proxy: {
      // In dev, proxy /api/* to a locally running Hono server (port 3001).
      // The Hono server is started separately via `bun run src/server/index.ts`.
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: false,
      },
    },
  },
});
