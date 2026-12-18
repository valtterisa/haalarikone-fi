import { query } from '../_generated/server';
import { v } from 'convex/values';
import { requireOwnedSite, requireUserId } from './access';
import { siteOrigin, sitesRootDomain } from './hosting';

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
    const versions = await ctx.db
      .query('siteVersions')
      .withIndex('by_site_version', (q) => q.eq('siteId', siteId))
      .order('desc')
      .take(20);
    return {
      site,
      /** Public address (custom domain once active, otherwise the subdomain). */
      origin: siteOrigin(site),
      subdomainOrigin: `https://${site.subdomain}.${sitesRootDomain()}`,
      cnameTarget: process.env.SITES_CNAME_TARGET ?? `sites.${sitesRootDomain()}`,
      versions: versions.map((v) => ({ version: v.version, publishedAt: v.publishedAt })),
    };
  },
});

export const getSiteContentJson = query({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const site = await requireOwnedSite(ctx, siteId);
    return site.contentJson;
  },
});
