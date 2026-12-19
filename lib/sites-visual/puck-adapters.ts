import type { Data } from '@puckeditor/core';
import type {
  LocalizedString,
  SiteBlock,
  SiteContent,
  SiteLocale,
  SitePageKey,
} from '@haalarikone/sites-shared';
import { emptyLocalized } from '@haalarikone/sites-shared';

function pickLocale(value: LocalizedString, locale: SiteLocale): string {
  return value[locale] || value.fi;
}

function asText(value: unknown, locale: SiteLocale): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && locale in value) {
    const row = value as LocalizedString;
    return row[locale] || row.fi || '';
  }
  return '';
}

function setLocale(value: LocalizedString, locale: SiteLocale, text: string): LocalizedString {
  return { ...value, [locale]: text };
}

function readHeroProp(props: Record<string, unknown>, key: string): unknown {
  const content = props.content as Record<string, unknown> | undefined;
  const image = props.image as Record<string, unknown> | undefined;
  const button = props.button as Record<string, unknown> | undefined;
  if (key === 'titleText' || key === 'subtitleText') {
    return content?.[key] ?? props[key];
  }
  if (key === 'imageUrl' || key === 'imageAltText') {
    return image?.[key] ?? props[key];
  }
  if (key === 'ctaLabelText' || key === 'ctaHref') {
    return button?.[key] ?? props[key];
  }
  return props[key];
}

export function blockToPuckProps(block: SiteBlock, locale: SiteLocale): Record<string, unknown> {
  const base = { id: block.id };
  switch (block.type) {
    case 'hero':
      return {
        ...base,
        content: {
          titleText: pickLocale(block.title, locale),
          subtitleText: pickLocale(block.subtitle ?? emptyLocalized(), locale),
        },
        image: {
          imageUrl: block.imageUrl ?? '',
          imageAltText: pickLocale(block.imageAlt ?? emptyLocalized(), locale),
        },
        button: {
          ctaLabelText: pickLocale(block.ctaLabel ?? emptyLocalized(), locale),
          ctaHref: block.ctaHref ?? '',
        },
      };
    case 'featuredEvent':
      return {
        ...base,
        titleText: pickLocale(block.title ?? emptyLocalized(), locale),
      };
    case 'membershipBand':
      return {
        ...base,
        titleText: pickLocale(block.title, locale),
        bodyText: pickLocale(block.body, locale),
        buttonLabelText: pickLocale(block.buttonLabel, locale),
        buttonHref: block.buttonHref,
      };
    case 'richText':
      return {
        ...base,
        titleText: pickLocale(block.title ?? emptyLocalized(), locale),
        bodyText: pickLocale(block.body, locale),
      };
    case 'eventList':
    case 'newsList':
      return {
        ...base,
        titleText: pickLocale(block.title, locale),
        limit: block.limit,
      };
    case 'boardGrid':
    case 'sponsorLogos':
    case 'contact':
    case 'faq':
      return { ...base, titleText: pickLocale(block.title, locale) };
    case 'cta':
      return {
        ...base,
        titleText: pickLocale(block.title, locale),
        bodyText: pickLocale(block.body, locale),
        buttonLabelText: pickLocale(block.buttonLabel, locale),
        buttonHref: block.buttonHref,
      };
    case 'imageGallery':
      return {
        ...base,
        titleText: pickLocale(block.title, locale),
        images: block.imageUrls.map((url, index) => ({
          url,
          alt: pickLocale(block.imageAlts?.[index] ?? emptyLocalized(), locale),
        })),
      };
    default:
      return base;
  }
}

export function puckPropsToBlock(
  type: SiteBlock['type'],
  props: Record<string, unknown>,
  locale: SiteLocale,
  previous?: SiteBlock,
): SiteBlock {
  const id = String(props.id ?? previous?.id ?? `${type}-${crypto.randomUUID().slice(0, 8)}`);
  const prevTitle =
    previous && 'title' in previous
      ? (previous as { title: LocalizedString }).title
      : emptyLocalized();
  const prevSubtitle =
    previous && 'subtitle' in previous
      ? ((previous as { subtitle?: LocalizedString }).subtitle ?? emptyLocalized())
      : emptyLocalized();

  switch (type) {
    case 'hero':
      return {
        type: 'hero',
        id,
        title: setLocale(prevTitle, locale, asText(readHeroProp(props, 'titleText'), locale)),
        subtitle: setLocale(
          prevSubtitle,
          locale,
          asText(readHeroProp(props, 'subtitleText'), locale),
        ),
        ctaLabel: setLocale(
          previous?.type === 'hero' && previous.ctaLabel ? previous.ctaLabel : emptyLocalized(),
          locale,
          asText(readHeroProp(props, 'ctaLabelText'), locale),
        ),
        ctaHref: String(readHeroProp(props, 'ctaHref') ?? '/membership'),
        imageUrl: String(readHeroProp(props, 'imageUrl') ?? '') || undefined,
        imageAlt: setLocale(
          previous?.type === 'hero' && previous.imageAlt ? previous.imageAlt : emptyLocalized(),
          locale,
          asText(readHeroProp(props, 'imageAltText'), locale),
        ),
      };
    case 'featuredEvent':
      return {
        type: 'featuredEvent',
        id,
        title: setLocale(
          previous?.type === 'featuredEvent' && previous.title ? previous.title : emptyLocalized(),
          locale,
          asText(props.titleText, locale),
        ),
      };
    case 'membershipBand':
      return {
        type: 'membershipBand',
        id,
        title: setLocale(
          previous?.type === 'membershipBand' ? previous.title : emptyLocalized(),
          locale,
          asText(props.titleText, locale),
        ),
        body: setLocale(
          previous?.type === 'membershipBand' ? previous.body : emptyLocalized(),
          locale,
          asText(props.bodyText, locale),
        ),
        buttonLabel: setLocale(
          previous?.type === 'membershipBand' ? previous.buttonLabel : emptyLocalized(),
          locale,
          asText(props.buttonLabelText, locale),
        ),
        buttonHref: String(props.buttonHref ?? '/membership'),
      };
    case 'richText':
      return {
        type: 'richText',
        id,
        title: setLocale(
          previous?.type === 'richText' && previous.title ? previous.title : emptyLocalized(),
          locale,
          asText(props.titleText, locale),
        ),
        body: setLocale(
          previous?.type === 'richText' ? previous.body : emptyLocalized(),
          locale,
          asText(props.bodyText, locale),
        ),
      };
    case 'eventList':
      return {
        type: 'eventList',
        id,
        title: setLocale(
          previous?.type === 'eventList' ? previous.title : emptyLocalized(),
          locale,
          asText(props.titleText, locale),
        ),
        limit: Number(props.limit ?? 6),
      };
    case 'newsList':
      return {
        type: 'newsList',
        id,
        title: setLocale(
          previous?.type === 'newsList' ? previous.title : emptyLocalized(),
          locale,
          asText(props.titleText, locale),
        ),
        limit: Number(props.limit ?? 6),
      };
    case 'boardGrid':
    case 'sponsorLogos':
    case 'contact':
    case 'faq':
      return {
        type,
        id,
        title: setLocale(
          previous && 'title' in previous
            ? (previous as { title: LocalizedString }).title
            : emptyLocalized(),
          locale,
          asText(props.titleText, locale),
        ),
      } as SiteBlock;
    case 'cta':
      return {
        type: 'cta',
        id,
        title: setLocale(
          previous?.type === 'cta' ? previous.title : emptyLocalized(),
          locale,
          asText(props.titleText, locale),
        ),
        body: setLocale(
          previous?.type === 'cta' ? previous.body : emptyLocalized(),
          locale,
          asText(props.bodyText, locale),
        ),
        buttonLabel: setLocale(
          previous?.type === 'cta' ? previous.buttonLabel : emptyLocalized(),
          locale,
          asText(props.buttonLabelText, locale),
        ),
        buttonHref: String(props.buttonHref ?? '/contact'),
      };
    case 'imageGallery':
      return {
        type: 'imageGallery',
        id,
        title: setLocale(
          previous?.type === 'imageGallery' ? previous.title : emptyLocalized(),
          locale,
          asText(props.titleText, locale),
        ),
        ...galleryFromProps(props, locale, previous),
      };
    default:
      throw new Error(`Unknown block type ${type}`);
  }
}

export function pageToPuckData(
  content: SiteContent,
  pageKey: SitePageKey,
  locale: SiteLocale,
): Data {
  const page = content.pages.find((p) => p.key === pageKey);
  if (!page) {
    return { root: { props: {} }, content: [] };
  }
  return {
    root: { props: {} },
    content: page.blocks.map((block) => ({
      type: block.type,
      props: blockToPuckProps(block, locale),
    })),
  };
}

export function applyPuckData(
  content: SiteContent,
  pageKey: SitePageKey,
  locale: SiteLocale,
  data: Data,
): SiteContent {
  const pageIndex = content.pages.findIndex((p) => p.key === pageKey);
  if (pageIndex < 0) return content;

  const previousBlocks = content.pages[pageIndex].blocks;
  const blocks = data.content.map((item, index) =>
    puckPropsToBlock(
      item.type as SiteBlock['type'],
      item.props as Record<string, unknown>,
      locale,
      previousBlocks[index] ??
        previousBlocks.find((b) => b.id === (item.props as { id?: string }).id),
    ),
  );

  const pages = [...content.pages];
  pages[pageIndex] = { ...pages[pageIndex], blocks };
  return { ...content, pages };
}

type GalleryItem = { url?: unknown; alt?: unknown };

/**
 * Gallery images come from the `images` array field; older drafts used a textarea
 * (`imageUrlsText`, one URL per line). Alt texts are kept per image (matched by URL
 * so reordering in the editor keeps them) and per language.
 */
function galleryFromProps(
  props: Record<string, unknown>,
  locale: SiteLocale,
  previous?: SiteBlock,
): { imageUrls: string[]; imageAlts: LocalizedString[] } {
  const prev = previous?.type === 'imageGallery' ? previous : undefined;
  const items: GalleryItem[] = Array.isArray(props.images)
    ? (props.images as GalleryItem[])
    : String(props.imageUrlsText ?? '')
        .split('\n')
        .map((url) => ({ url }));
  const imageUrls: string[] = [];
  const imageAlts: LocalizedString[] = [];
  for (const item of items) {
    const url = String(item.url ?? '').trim();
    if (!url) continue;
    const prevIndex = prev ? prev.imageUrls.indexOf(url) : -1;
    const base = (prevIndex >= 0 ? prev?.imageAlts?.[prevIndex] : undefined) ?? emptyLocalized();
    imageUrls.push(url);
    imageAlts.push(
      item.alt === undefined ? base : setLocale(base, locale, asText(item.alt, locale)),
    );
  }
  return { imageUrls, imageAlts };
}
