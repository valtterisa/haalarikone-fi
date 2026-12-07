import type { ReactNode } from 'react';
import type { Config } from '@puckeditor/core';
import { SiteBlockView, SiteBlocksProvider, SiteLayout } from '@haalarikone/sites-blocks';
import type { SiteBlock, SiteContent, SiteLocale } from '@haalarikone/sites-shared';
import { puckPropsToBlock } from '@/lib/sites-visual/puck-adapters';

function blockFromRenderProps(
  type: SiteBlock['type'],
  props: Record<string, unknown>,
  locale: SiteLocale,
) {
  return puckPropsToBlock(type, props, locale);
}

function sharedFields() {
  return {
    id: { type: 'text' as const, label: 'Block ID' },
  };
}

export function createSitesPuckConfig(
  getSite: () => SiteContent,
  locale: SiteLocale,
  previewPath: string,
): Config {
  const wrapRender = (type: SiteBlock['type']) => (props: Record<string, unknown>) => {
    const block = blockFromRenderProps(type, props, locale);
    return (
      <div
        data-puck-block={block.id}
        className="hk-puck-block-outline rounded-lg ring-0 ring-green/0 data-[puck-selected]:ring-2 data-[puck-selected]:ring-green/60"
      >
        <SiteBlockView block={block} />
      </div>
    );
  };

  return {
    root: {
      fields: {},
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
            >
              {children}
            </SiteLayout>
          </SiteBlocksProvider>
        );
      },
    },
    categories: {
      content: { components: ['hero', 'richText', 'cta'] },
      lists: { components: ['eventList', 'newsList', 'boardGrid', 'sponsorLogos'] },
      other: { components: ['contact', 'faq', 'imageGallery'] },
    },
    components: {
      hero: {
        label: 'Hero',
        fields: {
          ...sharedFields(),
          titleText: { type: 'text', label: 'Title', contentEditable: true },
          subtitleText: { type: 'textarea', label: 'Subtitle', contentEditable: true },
          ctaLabelText: { type: 'text', label: 'Button label' },
          ctaHref: { type: 'text', label: 'Button link' },
        },
        defaultProps: {
          id: 'hero-new',
          titleText: 'Otsikko',
          subtitleText: 'Ingressi',
          ctaLabelText: 'Lue lisää',
          ctaHref: '/membership',
        },
        render: wrapRender('hero'),
      },
      richText: {
        label: 'Text',
        fields: {
          ...sharedFields(),
          titleText: { type: 'text', label: 'Title', contentEditable: true },
          bodyText: { type: 'textarea', label: 'Body', contentEditable: true },
        },
        defaultProps: { id: 'text-new', titleText: 'Otsikko', bodyText: 'Sisältö' },
        render: wrapRender('richText'),
      },
      eventList: {
        label: 'Events',
        fields: {
          ...sharedFields(),
          titleText: { type: 'text', label: 'Title', contentEditable: true },
          limit: { type: 'number', label: 'Max items' },
        },
        defaultProps: { id: 'events-new', titleText: 'Tapahtumat', limit: 6 },
        render: wrapRender('eventList'),
      },
      newsList: {
        label: 'News',
        fields: {
          ...sharedFields(),
          titleText: { type: 'text', label: 'Title', contentEditable: true },
          limit: { type: 'number', label: 'Max items' },
        },
        defaultProps: { id: 'news-new', titleText: 'Uutiset', limit: 6 },
        render: wrapRender('newsList'),
      },
      boardGrid: {
        label: 'Board',
        fields: {
          ...sharedFields(),
          titleText: { type: 'text', label: 'Title', contentEditable: true },
        },
        defaultProps: { id: 'board-new', titleText: 'Hallitus' },
        render: wrapRender('boardGrid'),
      },
      sponsorLogos: {
        label: 'Sponsors',
        fields: {
          ...sharedFields(),
          titleText: { type: 'text', label: 'Title', contentEditable: true },
        },
        defaultProps: { id: 'sponsors-new', titleText: 'Kumppanit' },
        render: wrapRender('sponsorLogos'),
      },
      cta: {
        label: 'CTA',
        fields: {
          ...sharedFields(),
          titleText: { type: 'text', label: 'Title', contentEditable: true },
          bodyText: { type: 'textarea', label: 'Body' },
          buttonLabelText: { type: 'text', label: 'Button' },
          buttonHref: { type: 'text', label: 'Link' },
        },
        defaultProps: {
          id: 'cta-new',
          titleText: 'Toimintakehotus',
          bodyText: 'Kuvaus',
          buttonLabelText: 'Jatka',
          buttonHref: '/contact',
        },
        render: wrapRender('cta'),
      },
      contact: {
        label: 'Contact',
        fields: {
          ...sharedFields(),
          titleText: { type: 'text', label: 'Title', contentEditable: true },
        },
        defaultProps: { id: 'contact-new', titleText: 'Yhteystiedot' },
        render: wrapRender('contact'),
      },
      faq: {
        label: 'FAQ',
        fields: {
          ...sharedFields(),
          titleText: { type: 'text', label: 'Title', contentEditable: true },
        },
        defaultProps: { id: 'faq-new', titleText: 'UKK' },
        render: wrapRender('faq'),
      },
      imageGallery: {
        label: 'Gallery',
        fields: {
          ...sharedFields(),
          titleText: { type: 'text', label: 'Title', contentEditable: true },
          imageUrlsText: { type: 'textarea', label: 'Image URLs (one per line)' },
        },
        defaultProps: { id: 'gallery-new', titleText: 'Kuvat', imageUrlsText: '' },
        render: wrapRender('imageGallery'),
      },
    },
  };
}
