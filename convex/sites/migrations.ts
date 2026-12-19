import { internalMutation } from '../_generated/server';

/**
 * One-off: sites published by the old build pipeline have `lastPublishedAt` but no
 * snapshot, so the renderer would 404 them. Freeze their current draft as version 1
 * and mark them verified (they were already public). Safe to run repeatedly.
 *
 *   npx convex run sites/migrations:backfillPublishedSnapshots
 */
export const backfillPublishedSnapshots = internalMutation({
  args: {},
  handler: async (ctx) => {
    let migrated = 0;
    for await (const site of ctx.db.query('sites')) {
      if (site.publishedVersion || !site.lastPublishedAt) continue;
      await ctx.db.insert('siteVersions', {
        siteId: site._id,
        version: 1,
        contentJson: site.contentJson,
        publishedAt: site.lastPublishedAt,
        publishedBy: site.userId,
      });
      await ctx.db.patch(site._id, {
        publishedVersion: 1,
        verification: site.verification ?? 'verified',
        draftRevision: site.draftRevision ?? 1,
      });
      migrated++;
    }
    return { migrated };
  },
});
