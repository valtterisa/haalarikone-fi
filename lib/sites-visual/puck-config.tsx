'use client';

import type { ReactNode } from 'react';
import { ImageUrlField } from '@/components/sites-dashboard/editor/image-url-field';
import type { Config } from '@puckeditor/core';
import { SiteBlockView, SiteBlocksProvider, SiteLayout } from '@haalarikone/sites-blocks';
import type { SiteBlock, SiteContent, SiteLocale } from '@haalarikone/sites-shared';
import { puckPropsToBlock } from '@/lib/sites-visual/puck-adapters';
import {
  BLOCK_CATALOG,
  BLOCK_CATALOG_BY_TYPE,
  BLOCK_CATEGORY_LABELS,
  type BlockCategory,
} from '@/lib/sites-visual/block-catalog';

const label = (type: SiteBlock['type']) => BLOCK_CATALOG_BY_TYPE[type].label;

function heroImageField() {
  return {
    type: 'custom' as const,
    label: 'Kuva',
    render: ({ value, onChange }: { value: unknown; onChange: (v: string) => void }) => (
      <ImageUrlField value={String(value ?? '')} onChange={onChange} />
    ),
  };
}

export function createSitesPuckConfig(
  getSite: () => SiteContent,
  locale: SiteLocale,
  previewPath: string,
  /** Locale-neutral path of the page being edited (highlights it in the site nav). */
  pagePath = '/',
): Config {
  const wrapRender = (type: SiteBlock['type']) => (props: Record<string, unknown>) => {
    const previous = getSite()
      .pages.flatMap((p) => p.blocks)
      .find((b) => b.id === props.id);
    const block = puckPropsToBlock(
      type,
      props,
      locale,
      previous?.type === type ? previous : undefined,
    );
    return (
      <div data-puck-block={block.id} className="hk-puck-block-outline">
        <SiteBlockView block={block} />
      </div>
    );
  };

  return {
    root: {
      render: ({ children }: { children: ReactNode }) => {
        const site = getSite();
        const contextValue = {
          site,
          locale,
          previewPath,
          assetOrigin: typeof window !== 'undefined' ? window.location.origin : undefined,
        };
        return (
          <SiteBlocksProvider value={contextValue}>
            <SiteLayout
              site={site}
              locale={locale}
              previewPath={previewPath}
              assetOrigin={contextValue.assetOrigin}
              currentPath={pagePath}
            >
              {children}
            </SiteLayout>
          </SiteBlocksProvider>
        );
      },
    },
    categories: Object.fromEntries(
      (Object.keys(BLOCK_CATEGORY_LABELS) as BlockCategory[]).map((category) => [
        category,
        {
          title: BLOCK_CATEGORY_LABELS[category],
          components: BLOCK_CATALOG.filter((b) => b.category === category).map((b) => b.type),
        },
      ]),
    ),
    components: {
      hero: {
        label: label('hero'),
        fields: {
          content: {
            type: 'object',
            label: 'Sisältö',
            objectFields: {
              titleText: { type: 'text', label: 'Otsikko' },
              subtitleText: { type: 'textarea', label: 'Ingressi' },
            },
          },
          image: {
            type: 'object',
            label: 'Kuva',
            objectFields: {
              imageUrl: heroImageField(),
              imageAltText: {
                type: 'text',
                label: 'Kuvan kuvaus (alt-teksti)',
              },
            },
          },
          button: {
            type: 'object',
            label: 'Painike',
            objectFields: {
              ctaLabelText: { type: 'text', label: 'Teksti' },
              ctaHref: { type: 'text', label: 'Linkki (esim. /membership)' },
            },
          },
        },
        defaultProps: {
          id: 'hero-new',
          content: { titleText: 'Uusi otsikko', subtitleText: 'Kerro lyhyesti, mistä on kyse.' },
          image: { imageUrl: '', imageAltText: '' },
          button: { ctaLabelText: 'Lue lisää', ctaHref: '/membership' },
        },
        render: wrapRender('hero'),
      },
      featuredEvent: {
        label: label('featuredEvent'),
        fields: {
          titleText: { type: 'text', label: 'Yläotsikko' },
        },
        defaultProps: { id: 'featured-event-new', titleText: 'Seuraava tapahtuma' },
        render: wrapRender('featuredEvent'),
      },
      membershipBand: {
        label: label('membershipBand'),
        fields: {
          titleText: { type: 'text', label: 'Otsikko' },
          bodyText: { type: 'textarea', label: 'Teksti' },
          buttonLabelText: { type: 'text', label: 'Painikkeen teksti' },
          buttonHref: { type: 'text', label: 'Painikkeen linkki' },
        },
        defaultProps: {
          id: 'membership-band-new',
          titleText: 'Liity jäseneksi',
          bodyText: 'Kerro lyhyesti jäsenyyden eduista.',
          buttonLabelText: 'Hae jäseneksi',
          buttonHref: '/membership',
        },
        render: wrapRender('membershipBand'),
      },
      richText: {
        label: label('richText'),
        fields: {
          titleText: { type: 'text', label: 'Otsikko' },
          bodyText: { type: 'textarea', label: 'Teksti' },
        },
        defaultProps: { id: 'text-new', titleText: 'Otsikko', bodyText: 'Kirjoita tähän tekstiä.' },
        render: wrapRender('richText'),
      },
      eventList: {
        label: label('eventList'),
        fields: {
          titleText: { type: 'text', label: 'Otsikko' },
          limit: { type: 'number', label: 'Näytä enintään' },
        },
        defaultProps: { id: 'events-new', titleText: 'Tapahtumat', limit: 6 },
        render: wrapRender('eventList'),
      },
      newsList: {
        label: label('newsList'),
        fields: {
          titleText: { type: 'text', label: 'Otsikko' },
          limit: { type: 'number', label: 'Näytä enintään' },
        },
        defaultProps: { id: 'news-new', titleText: 'Uutiset', limit: 6 },
        render: wrapRender('newsList'),
      },
      boardGrid: {
        label: label('boardGrid'),
        fields: {
          titleText: { type: 'text', label: 'Otsikko' },
        },
        defaultProps: { id: 'board-new', titleText: 'Hallitus' },
        render: wrapRender('boardGrid'),
      },
      sponsorLogos: {
        label: label('sponsorLogos'),
        fields: {
          titleText: { type: 'text', label: 'Otsikko' },
        },
        defaultProps: { id: 'sponsors-new', titleText: 'Kumppanit' },
        render: wrapRender('sponsorLogos'),
      },
      cta: {
        label: label('cta'),
        fields: {
          titleText: { type: 'text', label: 'Otsikko' },
          bodyText: { type: 'textarea', label: 'Teksti' },
          buttonLabelText: { type: 'text', label: 'Painikkeen teksti' },
          buttonHref: { type: 'text', label: 'Painikkeen linkki' },
        },
        defaultProps: {
          id: 'cta-new',
          titleText: 'Kysyttävää?',
          bodyText: 'Ota yhteyttä hallitukseen — vastaamme mielellämme.',
          buttonLabelText: 'Ota yhteyttä',
          buttonHref: '/contact',
        },
        render: wrapRender('cta'),
      },
      contact: {
        label: label('contact'),
        fields: {
          titleText: { type: 'text', label: 'Otsikko' },
        },
        defaultProps: { id: 'contact-new', titleText: 'Yhteystiedot' },
        render: wrapRender('contact'),
      },
      faq: {
        label: label('faq'),
        fields: {
          titleText: { type: 'text', label: 'Otsikko' },
        },
        defaultProps: { id: 'faq-new', titleText: 'Usein kysyttyä' },
        render: wrapRender('faq'),
      },
      imageGallery: {
        label: label('imageGallery'),
        fields: {
          titleText: { type: 'text', label: 'Otsikko' },
          images: {
            type: 'array',
            label: 'Kuvat',
            arrayFields: {
              url: {
                type: 'custom' as const,
                label: 'Kuva',
                render: ({
                  value,
                  onChange,
                }: {
                  value: unknown;
                  onChange: (v: string) => void;
                }) => <ImageUrlField compact value={String(value ?? '')} onChange={onChange} />,
              },
              alt: { type: 'text', label: 'Kuvaus (alt-teksti)' },
            },
            defaultItemProps: { url: '', alt: '' },
            getItemSummary: (item: { alt?: string; url?: string }, index?: number) =>
              item.alt?.trim() || `Kuva ${(index ?? 0) + 1}`,
          },
        },
        defaultProps: { id: 'gallery-new', titleText: 'Kuvat', images: [] },
        render: wrapRender('imageGallery'),
      },
    },
  };
}
