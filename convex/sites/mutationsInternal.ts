import { internalMutation } from '../_generated/server';
import { v } from 'convex/values';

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
