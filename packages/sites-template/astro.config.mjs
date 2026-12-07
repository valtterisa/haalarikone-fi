import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';
const outDir = process.env.SITE_OUTPUT_DIR || './dist';
const base = process.env.SITE_BASE_PATH || '/';

export default defineConfig({
  output: 'static',
  base,
  outDir,
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    react(),
    tailwind({
      applyBaseStyles: true,
    }),
  ],
  vite: {
    define: {
      'import.meta.env.SITE_ASSET_ORIGIN': JSON.stringify(process.env.SITE_ASSET_ORIGIN ?? ''),
    },
  },
});