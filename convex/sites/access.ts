import { getAuthUserId } from '@convex-dev/auth/server';
import type { MutationCtx, QueryCtx } from '../_generated/server';
import type { Doc, Id } from '../_generated/dataModel';

export type SiteRole = 'owner' | 'editor';

export async function requireUserId(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error('UNAUTHORIZED');
  }
  return userId;
}

/** The caller's role on a site, or null. The owner is `sites.userId`. */
export async function siteRole(
  ctx: QueryCtx | MutationCtx,
  site: Doc<'sites'>,
  userId: Id<'users'>,
): Promise<SiteRole | null> {
  if (site.userId === userId) return 'owner';
  const member = await ctx.db
    .query('siteMembers')
    .withIndex('by_site_user', (q) => q.eq('siteId', site._id).eq('userId', userId))
    .unique();
  return member?.role ?? null;
}

/**
 * Load a site the caller may work on. `editor` (default) admits owners and editors;
 * `owner` is for members, domains, deletion and other account-level changes.
 * Admins (SITES_ADMIN_USER_IDS) are not let in here: admin actions use `requireAdmin`.
 */
export async function requireSiteAccess(
  ctx: QueryCtx | MutationCtx,
  siteId: Id<'sites'>,
  need: SiteRole = 'editor',
) {
  const userId = await requireUserId(ctx);
  const site = await ctx.db.get(siteId);
  if (!site) throw new Error('NOT_FOUND');
  const role = await siteRole(ctx, site, userId);
  if (!role || (need === 'owner' && role !== 'owner')) throw new Error('NOT_FOUND');
  return { site, userId, role };
}

/** Back-compat helper: owner or editor. */
export async function requireOwnedSite(ctx: MutationCtx | QueryCtx, siteId: Id<'sites'>) {
  return (await requireSiteAccess(ctx, siteId)).site;
}

/**
 * Platform admins by Convex user id (not email: Password sign-up does not verify email
 * addresses, so an email allow-list could be claimed by whoever signs up first).
 */
export function isAdminUser(userId: Id<'users'> | null): boolean {
  if (!userId) return false;
  return (process.env.SITES_ADMIN_USER_IDS ?? '')
    .split(',')
    .map((s) => s.trim())
    .includes(userId);
}

export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const userId = await requireUserId(ctx);
  if (!isAdminUser(userId)) throw new Error('FORBIDDEN');
  return userId;
}

/** Random URL-safe token (Convex runtime has Web Crypto). */
export function randomToken(bytes = 24): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(36).padStart(2, '0'))
    .join('')
    .slice(0, Math.ceil(bytes * 1.6));
}

/** Lowercase base-36 token, valid as part of a DNS label. */
export function randomLabelToken(length = 26): string {
  const buf = new Uint8Array(length);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => '0123456789abcdefghijklmnopqrstuvwxyz'[b % 36]).join('');
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}
