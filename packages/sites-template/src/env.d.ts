/// <reference types="astro/client" />

type SiteContent = import('@haalarikone/sites-shared').SiteContent;
type SeoOptions = import('@haalarikone/sites-shared').SeoOptions;

declare namespace App {
  interface Locals {
    /** The org site this request belongs to (static: from file; server: from host). */
    site: SiteContent;
    /** Canonical origin, base path, asset origin and noindex for SEO tags. */
    seo: SeoOptions;
    /** Published version, for cache keys and debugging. */
    siteVersion?: number;
    /** Draft preview (pv-<token> host): banner, noindex, never cached. */
    preview?: boolean;
    /** Abuse report link for the footer (server renderer only). */
    reportHref?: string;
  }
}

interface ImportMetaEnv {
  readonly SITES_RENDER_MODE: 'static' | 'server';
  readonly SITE_ASSET_ORIGIN: string;
}
