import { internalQuery } from '../_generated/server';
import { v } from 'convex/values';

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
    };
  },
});
