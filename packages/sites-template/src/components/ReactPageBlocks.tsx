import {
  EventDetail,
  NewsDetail,
  NotFoundView,
  SiteBlocksProvider,
  SiteLayout,
  SitePageBlocks,
} from '@haalarikone/sites-blocks';
import type { SiteBlock, SiteContent, SiteLocale } from '@haalarikone/sites-shared';

type Props = {
  site: SiteContent;
  locale: SiteLocale;
  basePath: string;
  assetOrigin: string;
  /** Locale-neutral path of this page, e.g. `/events` (keeps language links on the same page). */
  currentPath: string;
  reportHref?: string;
  preview?: boolean;
} & (
  | { kind: 'blocks'; blocks: SiteBlock[] }
  | { kind: 'event'; slug: string }
  | { kind: 'news'; slug: string }
  | { kind: 'notFound' }
);

/** Renders a full page (header, content, footer) with the shared React blocks. */
export function ReactPageBlocks(props: Props) {
  const { site, locale, basePath, assetOrigin, currentPath, reportHref, preview } = props;
  return (
    <SiteBlocksProvider
      value={{
        site,
        locale,
        previewPath: basePath,
        assetOrigin: assetOrigin || undefined,
      }}
    >
      <SiteLayout
        site={site}
        locale={locale}
        previewPath={basePath}
        assetOrigin={assetOrigin || undefined}
        currentPath={currentPath}
        reportHref={reportHref}
        preview={preview}
      >
        {props.kind === 'blocks' ? (
          <SitePageBlocks blocks={props.blocks} />
        ) : props.kind === 'event' ? (
          <EventDetail slug={props.slug} />
        ) : props.kind === 'news' ? (
          <NewsDetail slug={props.slug} />
        ) : (
          <NotFoundView />
        )}
      </SiteLayout>
    </SiteBlocksProvider>
  );
}
