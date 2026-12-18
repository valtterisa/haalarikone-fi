import { agentside, fromHtml } from '@usenotra/agentside';
import { SITE_ORIGIN } from '@/lib/site-url';

const HTML_TO_MD_EXCLUDES = [
  'header',
  'footer',
  'nav',
  '[role="navigation"]',
  '[data-sonner-toaster]',
  '.cookie-banner',
] as const;

/**
 * Markdown twins for known AI crawlers / agents (via user-agent or Accept: text/markdown).
 * Regular browsers and Googlebot keep HTML; failures fall back to HTML.
 */
export const agentsideHandler = agentside({
  siteUrl: SITE_ORIGIN,
  skip: ['/api', '/_next', '/protected', '/auth'],
  routes: {
    '/': fromHtml({
      excludeSelectors: [...HTML_TO_MD_EXCLUDES],
    }),
    '/[...path]': fromHtml({
      excludeSelectors: [...HTML_TO_MD_EXCLUDES],
    }),
  },
  // Keep curated public/llms.txt; dynamic llms-full would require rendering every sitemap URL.
  llms: false,
  linkHeader: true,
  onError: (error, path) => {
    console.error('[agentside]', path, error);
  },
});