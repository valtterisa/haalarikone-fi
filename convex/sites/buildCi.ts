import { query } from '../_generated/server';
import { v } from 'convex/values';

export const getContentForCiBuild = query({
  args: {
    siteId: v.id('sites'),
    secret: v.string(),
  },
  handler: async (ctx, { siteId, secret }) => {
    const expected = process.env.SITES_CI_BUILD_SECRET;
    if (!expected || secret !== expected) {
      throw new Error('Unauthorized');
    }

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
