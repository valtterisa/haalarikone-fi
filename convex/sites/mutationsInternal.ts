import { internalMutation } from '../_generated/server';
import { v } from 'convex/values';

export const markBuildQueuedInternal = internalMutation({
  args: {
    siteId: v.id('sites'),
    message: v.string(),
  },
  handler: async (ctx, { siteId, message }) => {
    await ctx.db.patch(siteId, {
      updatedAt: Date.now(),
      lastBuildMessage: message,
    });
  },
});

export const markPublishedInternal = internalMutation({
  args: {
    siteId: v.id('sites'),
    publishOutputDir: v.string(),
  },
  handler: async (ctx, { siteId, publishOutputDir }) => {
    const site = await ctx.db.get(siteId);
    if (!site) throw new Error('NOT_FOUND');
    await ctx.db.patch(siteId, {
      lastPublishedAt: Date.now(),
      publishOutputDir,
      updatedAt: Date.now(),
    });
  },
});

export const setCustomDomainStatusInternal = internalMutation({
  args: {
    siteId: v.id('sites'),
    domain: v.string(),
    status: v.union(v.literal('pending'), v.literal('active'), v.literal('error')),
    message: v.optional(v.string()),
  },
  handler: async (ctx, { siteId, domain, status, message }) => {
    const site = await ctx.db.get(siteId);
    // Ignore stale results if the owner changed the domain meanwhile.
    if (!site || site.customDomain !== domain) return;
    await ctx.db.patch(siteId, {
      customDomainStatus: status,
      customDomainMessage: message,
      updatedAt: Date.now(),
    });
  },
});
