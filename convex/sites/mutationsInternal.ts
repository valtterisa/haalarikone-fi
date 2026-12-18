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
