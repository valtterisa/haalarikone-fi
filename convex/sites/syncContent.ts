import type { MutationCtx } from '../_generated/server';
import type { Id } from '../_generated/dataModel';
import { siteContentSchema, type SiteContent } from '@haalarikone/sites-shared';

export function parseSiteContent(raw: string): SiteContent {
  return siteContentSchema.parse(JSON.parse(raw));
}

export async function replacePagesAndBlocks(
  ctx: MutationCtx,
  siteId: Id<'sites'>,
  content: SiteContent,
) {
  const existingPages = await ctx.db
    .query('sitePages')
    .withIndex('by_site', (q) => q.eq('siteId', siteId))
    .collect();
  for (const page of existingPages) {
    const blocks = await ctx.db
      .query('siteBlocks')
      .withIndex('by_page', (q) => q.eq('pageId', page._id))
      .collect();
    for (const block of blocks) {
      await ctx.db.delete(block._id);
    }
    await ctx.db.delete(page._id);
  }

  let sortOrder = 0;
  for (const page of content.pages) {
    const pageId = await ctx.db.insert('sitePages', {
      siteId,
      key: page.key,
      path: page.path,
      navLabelFi: page.navLabel.fi,
      navLabelEn: page.navLabel.en,
      navLabelSv: page.navLabel.sv,
      sortOrder,
    });
    sortOrder += 1;

    let blockOrder = 0;
    for (const block of page.blocks) {
      const { type, id, ...rest } = block;
      await ctx.db.insert('siteBlocks', {
        siteId,
        pageId,
        blockId: id,
        sortOrder: blockOrder,
        type,
        payloadJson: JSON.stringify(rest),
      });
      blockOrder += 1;
    }
  }
}
