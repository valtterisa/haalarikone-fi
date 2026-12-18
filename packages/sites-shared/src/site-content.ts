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

export type SitePageKey = z.infer<typeof sitePageKeySchema>;

export const sitePageSchema = z.object({
  key: sitePageKeySchema,
  path: z.string(),
  navLabel: localizedStringSchema,
  blocks: z.array(blockSchema),
});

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

export const siteContentSchema = z.object({
  version: z.literal(1),
  orgSlug: z.string(),
  subdomain: z.string(),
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
});

export type SiteContent = z.infer<typeof siteContentSchema>;

export const PAGE_PATHS: Record<SitePageKey, string> = {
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

export function emptyLocalized(fill = ''): LocalizedString {
  return { fi: fill, en: fill, sv: fill };
}
