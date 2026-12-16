import { agentside, fromHtml } from '@usenotra/agentside';
import { SITE_ORIGIN } from '@/lib/site-url';

/**
 * Markdown twins for known AI crawlers / agents (via user-agent or Accept: text/markdown).
 * Regular browsers and Googlebot keep HTML; failures fall back to HTML.
 */
export const agentsideHandler = agentside({
  siteUrl: SITE_ORIGIN,
  skip: ['/api', '/_next', '/protected', '/auth'],
  routes: {
    '/': fromHtml({
      excludeSelectors: ['.cookie-banner'],
    }),
    '/[...path]': fromHtml({
      excludeSelectors: ['.cookie-banner'],
    }),
  },
  // Keep curated public/llms.txt; dynamic llms-full would require rendering every sitemap URL.
  llms: false,
  linkHeader: true,
  onError: (error, path) => {
    console.error('[agentside]', path, error);
  },
});
