import { mutation, query } from '../_generated/server';
import { v } from 'convex/values';
import { internal } from '../_generated/api';
import { memberRoleValidator } from '../schema';
import { randomToken, requireSiteAccess, requireUserId, sha256Hex } from './access';
import { dashboardUrl } from './email';

const INVITE_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const MAX_MEMBERS = 30;

/** Everyone with access, plus pending invites (owner sees both; editors see members). */
export const listMembers = query({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const { site, userId, role } = await requireSiteAccess(ctx, siteId);
    const owner = await ctx.db.get(site.userId);
    const rows = await ctx.db
      .query('siteMembers')
      .withIndex('by_site', (q) => q.eq('siteId', siteId))
      .collect();
    const members = await Promise.all(
      rows.map(async (m) => {
        const user = await ctx.db.get(m.userId);
        return {
          userId: m.userId,
          email: user?.email ?? '—',
          role: m.role,
          addedAt: m.addedAt,
          isYou: m.userId === userId,
        };
      }),
    );
    const now = Date.now();
    const invites =
      role === 'owner'
        ? (
            await ctx.db
              .query('siteInvites')
              .withIndex('by_site', (q) => q.eq('siteId', siteId))
              .collect()
          )
            .filter((i) => !i.acceptedAt && i.expiresAt > now)
            .map((i) => ({ id: i._id, email: i.email, role: i.role, expiresAt: i.expiresAt }))
        : [];
    return {
      yourRole: role,
      owner: { userId: site.userId, email: owner?.email ?? '—', isYou: site.userId === userId },
      members,
      invites,
    };
  },
});

/** Email an invite link. The raw token only exists in the email. */
export const inviteMember = mutation({
  args: { siteId: v.id('sites'), email: v.string(), role: v.optional(memberRoleValidator) },
  handler: async (ctx, { siteId, email, role = 'editor' }) => {
    const { site, userId } = await requireSiteAccess(ctx, siteId, 'owner');
    if (role === 'owner') throw new Error('USE_TRANSFER');
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) throw new Error('EMAIL_INVALID');
    const members = await ctx.db
      .query('siteMembers')
      .withIndex('by_site', (q) => q.eq('siteId', siteId))
      .collect();
    if (members.length >= MAX_MEMBERS) throw new Error('TOO_MANY_MEMBERS');
    // Replace an earlier pending invite to the same address.
    const pending = await ctx.db
      .query('siteInvites')
      .withIndex('by_site', (q) => q.eq('siteId', siteId))
      .collect();
    for (const inv of pending) {
      if (inv.email === clean && !inv.acceptedAt) await ctx.db.delete(inv._id);
    }
    const token = randomToken(24);
    const now = Date.now();
    await ctx.db.insert('siteInvites', {
      siteId,
      email: clean,
      role,
      tokenHash: await sha256Hex(token),
      invitedBy: userId,
      createdAt: now,
      expiresAt: now + INVITE_TTL_MS,
    });
    const inviter = await ctx.db.get(userId);
    const link = dashboardUrl(`/invite?token=${encodeURIComponent(token)}`);
    await ctx.scheduler.runAfter(0, internal.sites.email.send, {
      to: clean,
      subject: `Kutsu muokkaamaan sivustoa ${site.subdomain}`,
      text: `Hei!\n\n${inviter?.email ?? 'Hallituksen jäsen'} kutsui sinut muokkaamaan yhdistyksen sivustoa ${site.subdomain} Haalarikone Sitesissa.\n\nHyväksy kutsu (voimassa 14 päivää):\n${link}\n\nJos et odottanut tätä viestiä, voit jättää sen huomiotta.`,
      replyTo: inviter?.email,
    });
    return { ok: true };
  },
});

export const revokeInvite = mutation({
  args: { inviteId: v.id('siteInvites') },
  handler: async (ctx, { inviteId }) => {
    const invite = await ctx.db.get(inviteId);
    if (!invite) return;
    await requireSiteAccess(ctx, invite.siteId, 'owner');
    await ctx.db.delete(inviteId);
  },
});

/** What an invite link points to (shown before accepting). */
export const peekInvite = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const hash = await sha256Hex(token);
    const row = await ctx.db
      .query('siteInvites')
      .withIndex('by_token_hash', (q) => q.eq('tokenHash', hash))
      .unique();
    if (!row || row.acceptedAt || row.expiresAt < Date.now()) return null;
    const site = await ctx.db.get(row.siteId);
    if (!site) return null;
    return { subdomain: site.subdomain, email: row.email, role: row.role };
  },
});

export const acceptInvite = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const userId = await requireUserId(ctx);
    const hash = await sha256Hex(token);
    const invite = await ctx.db
      .query('siteInvites')
      .withIndex('by_token_hash', (q) => q.eq('tokenHash', hash))
      .unique();
    if (!invite || invite.acceptedAt || invite.expiresAt < Date.now()) {
      throw new Error('INVITE_INVALID');
    }
    const site = await ctx.db.get(invite.siteId);
    if (!site) throw new Error('INVITE_INVALID');
    const existing = await ctx.db
      .query('siteMembers')
      .withIndex('by_site_user', (q) => q.eq('siteId', site._id).eq('userId', userId))
      .unique();
    if (site.userId !== userId && !existing) {
      await ctx.db.insert('siteMembers', {
        siteId: site._id,
        userId,
        role: invite.role,
        addedAt: Date.now(),
        addedBy: invite.invitedBy,
      });
    }
    await ctx.db.patch(invite._id, { acceptedAt: Date.now(), acceptedBy: userId });
    return { siteId: site._id };
  },
});

/** Owner removes a member, or a member leaves (userId = self). */
export const removeMember = mutation({
  args: { siteId: v.id('sites'), userId: v.id('users') },
  handler: async (ctx, { siteId, userId: target }) => {
    const self = await requireUserId(ctx);
    const { role } = await requireSiteAccess(ctx, siteId);
    if (target !== self && role !== 'owner') throw new Error('FORBIDDEN');
    const row = await ctx.db
      .query('siteMembers')
      .withIndex('by_site_user', (q) => q.eq('siteId', siteId).eq('userId', target))
      .unique();
    if (row) await ctx.db.delete(row._id);
  },
});

/**
 * Hand the site to another member (e.g. the new board chair). The previous owner stays
 * on as an editor so nothing is lost mid-handover; they can leave afterwards.
 */
export const transferOwnership = mutation({
  args: { siteId: v.id('sites'), toUserId: v.id('users') },
  handler: async (ctx, { siteId, toUserId }) => {
    const { site, userId } = await requireSiteAccess(ctx, siteId, 'owner');
    if (toUserId === userId) return;
    const target = await ctx.db
      .query('siteMembers')
      .withIndex('by_site_user', (q) => q.eq('siteId', siteId).eq('userId', toUserId))
      .unique();
    if (!target) throw new Error('NOT_A_MEMBER');
    await ctx.db.delete(target._id);
    await ctx.db.insert('siteMembers', {
      siteId,
      userId,
      role: 'editor',
      addedAt: Date.now(),
      addedBy: toUserId,
    });
    await ctx.db.patch(siteId, { userId: toUserId, updatedAt: Date.now() });
    const [from, to] = await Promise.all([ctx.db.get(userId), ctx.db.get(toUserId)]);
    if (to?.email) {
      await ctx.scheduler.runAfter(0, internal.sites.email.send, {
        to: to.email,
        subject: `Olet nyt sivuston ${site.subdomain} omistaja`,
        text: `${from?.email ?? 'Edellinen omistaja'} siirsi sivuston ${site.subdomain} omistajuuden sinulle.\n\nVoit nyt hallita jäseniä, domainia ja pakettia:\n${dashboardUrl(`/sites/${siteId}/settings`)}`,
      });
    }
  },
});
