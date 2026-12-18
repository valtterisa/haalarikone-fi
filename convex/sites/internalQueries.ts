import { internalQuery } from '../_generated/server';
import { v } from 'convex/values';
import { findSiteByHost, siteOrigin } from './hosting';

export const getBuildPayload = internalQuery({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const site = await ctx.db.get(siteId);
    if (!site) {
      throw new Error('NOT_FOUND');
    }
    return {
      contentJson: site.contentJson,
      subdomain: site.subdomain,
      planStatus: site.planStatus,
      customDomain: site.customDomain,
    };
  },
});

/** Host → published version. Unpublished or unpaid sites resolve to nothing. */
export const resolveHost = internalQuery({
  args: { host: v.string() },
  handler: async (ctx, { host }) => {
    const site = await findSiteByHost(ctx, host);
    if (!site || !site.publishedVersion || site.planStatus === 'past_due') return null;
    return {
      siteId: site._id,
      version: site.publishedVersion,
      origin: siteOrigin(site),
      noindex: false,
    };
  },
});

export const getSnapshot = internalQuery({
  args: { siteId: v.string(), version: v.number() },
  handler: async (ctx, { siteId, version }) => {
    const id = ctx.db.normalizeId('sites', siteId);
    if (!id) return null;
    // Only published sites expose snapshots (unpublished drafts/history stay private).
    const site = await ctx.db.get(id);
    if (!site?.publishedVersion || version > site.publishedVersion) return null;
    const row = await ctx.db
      .query('siteVersions')
      .withIndex('by_site_version', (q) => q.eq('siteId', id).eq('version', version))
      .unique();
    return row?.contentJson ?? null;
  },
});
