import { query } from '../_generated/server';
import { v } from 'convex/values';
import { requireOwnedSite, requireUserId } from './access';

export const listMySites = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    return await ctx.db
      .query('sites')
      .withIndex('by_user', (q) => q.eq('userId', userId))
      .order('desc')
      .collect();
  },
});

export const getSite = query({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const site = await requireOwnedSite(ctx, siteId);
    const pages = await ctx.db
      .query('sitePages')
      .withIndex('by_site', (q) => q.eq('siteId', siteId))
      .collect();
    const blocks = await ctx.db
      .query('siteBlocks')
      .withIndex('by_site', (q) => q.eq('siteId', siteId))
      .collect();
    return { site, pages, blocks };
  },
});

export const getSiteContentJson = query({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const site = await requireOwnedSite(ctx, siteId);
    return site.contentJson;
  },
});
