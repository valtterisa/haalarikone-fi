import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';
import { fileURLToPath } from 'node:url';

/**
 * Two ways to ship the same template:
 * - static (default): one org site → plain files (exports, local previews, e2e).
 * - server: ONE renderer for every org site, picked by Host header, content from
 *   Convex (see src/middleware.ts). SITES_ADAPTER=cloudflare (production) or node.
 */
const mode = process.env.SITES_RENDER_MODE === 'server' ? 'server' : 'static';
const adapterName = process.env.SITES_ADAPTER || 'cloudflare';

async function serverAdapter() {
  if (adapterName === 'node') {
    const { default: node } = await import('@astrojs/node');
    return node({ mode: 'standalone' });
  }
  const { default: cloudflare } = await import('@astrojs/cloudflare');
  return cloudflare({ imageService: 'passthrough' });
}

export default defineConfig({
  output: mode,
  adapter: mode === 'server' ? await serverAdapter() : undefined,
  base: mode === 'server' ? '/' : process.env.SITE_BASE_PATH || '/',
  outDir: mode === 'server' ? './dist-server' : process.env.SITE_OUTPUT_DIR || './dist',
  // Static files need directory URLs; the server renderer redirects to trailing slashes itself.
  trailingSlash: mode === 'server' ? 'ignore' : 'always',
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
    // Server builds swap the disk loader for a stub, keeping node:fs out of the Worker.
    plugins:
      mode === 'server'
        ? [
            {
              name: 'hk-sites-no-file-loader',
              enforce: 'pre',
              resolveId(source) {
                if (/\/lib\/site-file(\.ts)?$/.test(source)) {
                  return fileURLToPath(new URL('./src/lib/site-file.server-stub.ts', import.meta.url));
                }
                return null;
              },
            },
          ]
        : [],
    define: {
      'import.meta.env.SITES_RENDER_MODE': JSON.stringify(mode),
      'import.meta.env.SITE_ASSET_ORIGIN': JSON.stringify(process.env.SITE_ASSET_ORIGIN ?? ''),
    },
  },
});
