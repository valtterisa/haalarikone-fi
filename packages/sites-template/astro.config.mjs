import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
const outDir = process.env.SITE_OUTPUT_DIR || './dist';

export default defineConfig({
  output: 'static',
  outDir,
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    tailwind({
      applyBaseStyles: true,
    }),
  ],
});