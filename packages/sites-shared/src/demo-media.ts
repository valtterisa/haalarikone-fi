/** Demo photography (Unsplash) — replace in production; attribution in site footer when used. */
export const DEMO_MEDIA = {
  hero: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1800&q=80',
  eventCover:
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  eventCoverAlt:
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
  newsCover:
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
} as const;

export const DEMO_PHOTO_CREDIT = {
  fi: 'Esimerkkikuvat: Unsplash (korvaa omilla kuvilla julkaistessa).',
  en: 'Sample photos: Unsplash (replace with your own before launch).',
  sv: 'Exempelbilder: Unsplash (byt ut vid lansering).',
};

const DEMO_URLS = new Set<string>(Object.values(DEMO_MEDIA));

/** True when any image on the site is still one of the bundled demo photos. */
export function siteUsesDemoMedia(site: {
  theme: { heroImageUrl?: string };
  pages: { blocks: { type: string; imageUrl?: string; imageUrls?: string[] }[] }[];
  events: { coverImageUrl?: string }[];
  news: { coverImageUrl?: string }[];
  board: { imageUrl?: string }[];
}): boolean {
  const urls: (string | undefined)[] = [
    site.theme.heroImageUrl,
    ...site.events.map((e) => e.coverImageUrl),
    ...site.news.map((n) => n.coverImageUrl),
    ...site.board.map((b) => b.imageUrl),
    ...site.pages.flatMap((p) => p.blocks.flatMap((b) => [b.imageUrl, ...(b.imageUrls ?? [])])),
  ];
  return urls.some((url) => url !== undefined && DEMO_URLS.has(url));
}
