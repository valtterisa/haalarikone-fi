import { z } from 'zod';

export const siteLocaleSchema = z.enum(['fi', 'en', 'sv']);
export type SiteLocale = z.infer<typeof siteLocaleSchema>;

export const localizedStringSchema = z.object({
  fi: z.string(),
  en: z.string(),
  sv: z.string(),
});

export type LocalizedString = z.infer<typeof localizedStringSchema>;

export const blockSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('hero'),
    id: z.string(),
    title: localizedStringSchema,
    subtitle: localizedStringSchema.optional(),
    ctaLabel: localizedStringSchema.optional(),
    ctaHref: z.string().optional(),
    imageUrl: z.string().optional(),
    /** Describes the image for screen readers and search engines. */
    imageAlt: localizedStringSchema.optional(),
  }),
  z.object({
    type: z.literal('featuredEvent'),
    id: z.string(),
    title: localizedStringSchema.optional(),
  }),
  z.object({
    type: z.literal('membershipBand'),
    id: z.string(),
    title: localizedStringSchema,
    body: localizedStringSchema,
    buttonLabel: localizedStringSchema,
    buttonHref: z.string(),
  }),
  z.object({
    type: z.literal('richText'),
    id: z.string(),
    title: localizedStringSchema.optional(),
    body: localizedStringSchema,
  }),
  z.object({
    type: z.literal('eventList'),
    id: z.string(),
    title: localizedStringSchema,
    limit: z.number().int().positive().default(6),
  }),
  z.object({
    type: z.literal('newsList'),
    id: z.string(),
    title: localizedStringSchema,
    limit: z.number().int().positive().default(6),
  }),
  z.object({
    type: z.literal('boardGrid'),
    id: z.string(),
    title: localizedStringSchema,
  }),
  z.object({
    type: z.literal('sponsorLogos'),
    id: z.string(),
    title: localizedStringSchema,
  }),
  z.object({
    type: z.literal('cta'),
    id: z.string(),
    title: localizedStringSchema,
    body: localizedStringSchema,
    buttonLabel: localizedStringSchema,
    buttonHref: z.string(),
  }),
  z.object({
    type: z.literal('contact'),
    id: z.string(),
    title: localizedStringSchema,
  }),
  z.object({
    type: z.literal('faq'),
    id: z.string(),
    title: localizedStringSchema,
  }),
  z.object({
    type: z.literal('imageGallery'),
    id: z.string(),
    title: localizedStringSchema,
    imageUrls: z.array(z.string()).default([]),
    /** Alt text per image, same order as `imageUrls`. */
    imageAlts: z.array(localizedStringSchema).optional(),
  }),
]);

export type SiteBlock = z.infer<typeof blockSchema>;

export const sitePageKeySchema = z.enum([
  'home',
  'organization',
  'board',
  'documents',
  'events',
  'news',
  'membership',
  'studies',
  'studiesFeedback',
  'partners',
  'contact',
  'links',
  'privacy',
  'aboutSite',
]);

/** Built-in page keys. Custom pages use any other unique key (e.g. `custom-ab12`). */
export type BuiltinPageKey = z.infer<typeof sitePageKeySchema>;
export type SitePageKey = string;

/**
 * Page path: `/` or lowercase slug segments (`/organization/board`).
 * Paths are locale-neutral; `/en` and `/sv` prefixes are added by the router.
 */
export const pagePathSchema = z
  .string()
  .regex(/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/, 'Invalid page path');

/** Where a page is linked from. Omitted → a sensible default per page (see `pageNavPlacement`). */
export const pageNavSchema = z.enum(['header', 'footer', 'none']);
export type PageNav = z.infer<typeof pageNavSchema>;

export const pageSeoSchema = z.object({
  /** `<title>` override; defaults to the nav label. */
  title: localizedStringSchema.optional(),
  /** Meta description; defaults to the hero subtitle or the site description. */
  description: localizedStringSchema.optional(),
  ogImageUrl: z.string().optional(),
  /** Keep the page out of search engines and the sitemap. */
  noindex: z.boolean().optional(),
});
export type PageSeo = z.infer<typeof pageSeoSchema>;

export const sitePageSchema = z.object({
  key: z.string().min(1),
  path: pagePathSchema,
  navLabel: localizedStringSchema,
  nav: pageNavSchema.optional(),
  seo: pageSeoSchema.optional(),
  blocks: z.array(blockSchema),
});
export type SitePage = z.infer<typeof sitePageSchema>;

export const eventItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: localizedStringSchema,
  summary: localizedStringSchema,
  body: localizedStringSchema,
  startsAt: z.string(),
  location: localizedStringSchema.optional(),
  coverImageUrl: z.string().optional(),
});

export const newsItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: localizedStringSchema,
  summary: localizedStringSchema,
  body: localizedStringSchema,
  publishedAt: z.string(),
  coverImageUrl: z.string().optional(),
});

export const boardMemberSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: localizedStringSchema,
  email: z.string().optional(),
  imageUrl: z.string().optional(),
});

export const sponsorSchema = z.object({
  id: z.string(),
  name: z.string(),
  logoUrl: z.string().optional(),
  href: z.string().optional(),
});

export const faqItemSchema = z.object({
  id: z.string(),
  question: localizedStringSchema,
  answer: localizedStringSchema,
});

export const siteSocialSchema = z.object({
  instagram: z.string().optional(),
  tiktok: z.string().optional(),
  telegram: z.string().optional(),
  discord: z.string().optional(),
});

/** Predefined token themes (fonts, radius, shadows, palette). Ids are stable storage keys. */
export const siteThemePresetSchema = z.enum([
  'bold',
  'playful',
  'night',
  'clean',
  'editorial',
  'sharp',
]);
export type SiteThemePreset = z.infer<typeof siteThemePresetSchema>;

/** Layout/component family. Any theme works with any design. */
export const siteDesignSchema = z.enum(['haalari', 'clean']);
export type SiteDesign = z.infer<typeof siteDesignSchema>;

export const siteThemeSchema = z.object({
  primaryHex: z.string(),
  accentHex: z.string().optional(),
  logoUrl: z.string().optional(),
  logoBackground: z.string().nullable().optional(),
  orgName: localizedStringSchema,
  preset: siteThemePresetSchema.optional(),
  design: siteDesignSchema.optional(),
  heroImageUrl: z.string().optional(),
  social: siteSocialSchema.optional(),
});

export type SiteTheme = z.infer<typeof siteThemeSchema>;

export const siteContactSchema = z.object({
  email: z.string().optional(),
  address: localizedStringSchema.optional(),
  mapEmbedUrl: z.string().optional(),
});

export const siteSeoSchema = z.object({
  /** Google Search Console HTML-tag verification token (the `content` value only). */
  googleSiteVerification: z
    .string()
    .regex(/^[A-Za-z0-9_-]{10,100}$/)
    .optional(),
  /** Default meta description for pages without their own. */
  description: localizedStringSchema.optional(),
  /** Default share image. Falls back to the theme hero image. */
  ogImageUrl: z.string().optional(),
  /** Keep the whole site out of search engines (e.g. while drafting). */
  noindex: z.boolean().optional(),
});

export const siteContentSchema = z.object({
  version: z.literal(1),
  orgSlug: z.string(),
  subdomain: z.string(),
  /**
   * Published languages, first one is the default (served without a prefix).
   * Omitted → all three. Disabled languages get no pages, links or sitemap entries.
   */
  locales: z.array(siteLocaleSchema).min(1).optional(),
  seo: siteSeoSchema.optional(),
  theme: siteThemeSchema,
  contact: siteContactSchema,
  pages: z.array(sitePageSchema),
  events: z.array(eventItemSchema),
  news: z.array(newsItemSchema),
  board: z.array(boardMemberSchema),
  sponsors: z.array(sponsorSchema),
  faq: z.array(faqItemSchema),
  linkItems: z.array(
    z.object({
      id: z.string(),
      label: localizedStringSchema,
      href: z.string(),
    }),
  ),
  /**
   * Old path → new path (locale-neutral). Added automatically when a page path or an
   * event/news slug changes, so shared links and search results keep working.
   */
  redirects: z
    .array(z.object({ from: pagePathSchema, to: pagePathSchema }))
    .max(500)
    .optional(),
});

export type SiteContent = z.infer<typeof siteContentSchema>;

export const PAGE_PATHS: Record<BuiltinPageKey, string> = {
  home: '/',
  organization: '/organization',
  board: '/organization/board',
  documents: '/organization/documents',
  events: '/events',
  news: '/news',
  membership: '/membership',
  studies: '/studies',
  studiesFeedback: '/studies/feedback',
  partners: '/partners',
  contact: '/contact',
  links: '/links',
  privacy: '/privacy',
  aboutSite: '/about-site',
};

const HEADER_KEYS = new Set<string>([
  'organization',
  'events',
  'news',
  'membership',
  'studies',
  'partners',
  'contact',
]);
const FOOTER_KEYS = new Set<string>(['links', 'privacy', 'aboutSite', 'contact', 'membership']);
const BUILTIN_KEYS = new Set<string>(sitePageKeySchema.options);

export function isBuiltinPageKey(key: string): key is BuiltinPageKey {
  return BUILTIN_KEYS.has(key);
}

/** Header/footer/none for a page, using built-in defaults when the page doesn't say. */
export function pageNavPlacement(page: Pick<SitePage, 'key' | 'nav' | 'path'>): PageNav {
  if (page.nav) return page.nav;
  if (page.key === 'home') return 'none';
  if (HEADER_KEYS.has(page.key)) return 'header';
  if (FOOTER_KEYS.has(page.key)) return 'footer';
  if (isBuiltinPageKey(page.key)) return 'none';
  // Custom top-level pages go to the header; nested ones are linked from their parent.
  return page.path.split('/').length <= 2 ? 'header' : 'none';
}

export const ALL_SITE_LOCALES: SiteLocale[] = ['fi', 'en', 'sv'];

/** Enabled languages, default language first. */
export function siteLocales(site: Pick<SiteContent, 'locales'>): SiteLocale[] {
  const list = site.locales?.length ? site.locales : ALL_SITE_LOCALES;
  return [...new Set(list)];
}

export function defaultSiteLocale(site: Pick<SiteContent, 'locales'>): SiteLocale {
  return siteLocales(site)[0] ?? 'fi';
}

export function emptyLocalized(fill = ''): LocalizedString {
  return { fi: fill, en: fill, sv: fill };
}
