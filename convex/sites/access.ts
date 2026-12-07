import { getAuthUserId } from '@convex-dev/auth/server';
import type { MutationCtx, QueryCtx } from '../_generated/server';
import type { Id } from '../_generated/dataModel';

export async function requireUserId(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error('UNAUTHORIZED');
  }
  return userId;
}

export async function requireOwnedSite(ctx: MutationCtx | QueryCtx, siteId: Id<'sites'>) {
  const userId = await requireUserId(ctx);
  const site = await ctx.db.get(siteId);
  if (!site || site.userId !== userId) {
    throw new Error('NOT_FOUND');
  }
  return site;
}
