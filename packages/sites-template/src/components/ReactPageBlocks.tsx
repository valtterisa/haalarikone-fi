import { SiteBlocksProvider, SiteLayout, SitePageBlocks } from '@haalarikone/sites-blocks';
import type { SiteBlock, SiteContent, SiteLocale } from '@haalarikone/sites-shared';

type Props = {
  site: SiteContent;
  locale: SiteLocale;
  blocks: SiteBlock[];
  basePath: string;
  assetOrigin: string;
};

export function ReactPageBlocks({ site, locale, blocks, basePath, assetOrigin }: Props) {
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
      >
        <SitePageBlocks blocks={blocks} />
      </SiteLayout>
    </SiteBlocksProvider>
  );
}
