import { mutation, query } from '../_generated/server';
import { v } from 'convex/values';
import { internal } from '../_generated/api';
import { getAuthUserId } from '@convex-dev/auth/server';
import { isAdminUser, requireAdmin } from './access';
import { adminEmails, dashboardUrl } from './email';
import { findSiteByHost, normalizeHostname, siteOrigin } from './hosting';

export const amIAdmin = query({
  args: {},
  handler: async (ctx) => isAdminUser(await getAuthUserId(ctx)),
});

/** Verification queue, suspended sites and open abuse reports. */
export const overview = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const pending = await ctx.db
      .query('sites')
      .withIndex('by_verification', (q) => q.eq('verification', 'pending'))
      .collect();
    const suspended = await ctx.db
      .query('sites')
      .withIndex('by_verification', (q) => q.eq('verification', 'suspended'))
      .collect();
    const reports = await ctx.db
      .query('siteReports')
      .withIndex('by_status', (q) => q.eq('status', 'open'))
      .order('desc')
      .take(100);
    const describe = async (s: (typeof pending)[number]) => {
      const owner = await ctx.db.get(s.userId);
      return {
        siteId: s._id,
        subdomain: s.subdomain,
        orgSlug: s.orgSlug,
        origin: siteOrigin(s),
        ownerEmail: owner?.email ?? '—',
        note: s.verificationNote ?? '',
        requestedAt: s.verificationRequestedAt ?? s.updatedAt,
        published: Boolean(s.publishedVersion),
      };
    };
    return {
      pending: await Promise.all(pending.map(describe)),
      suspended: await Promise.all(suspended.map(describe)),
      reports: reports.map((r) => ({
        id: r._id,
        host: r.host,
        siteId: r.siteId,
        reason: r.reason,
        details: r.details,
        reporterEmail: r.reporterEmail,
        createdAt: r.createdAt,
      })),
    };
  },
});

const decisionValidator = v.union(
  v.literal('verified'),
  v.literal('rejected'),
  v.literal('suspended'),
  v.literal('unverified'),
);

/**
 * Approve, reject or suspend a site. Suspending takes it offline immediately (published
 * site and preview links); reinstating with `verified` brings the last version back.
 */
export const setVerification = mutation({
  args: { siteId: v.id('sites'), decision: decisionValidator, message: v.optional(v.string()) },
  handler: async (ctx, { siteId, decision, message }) => {
    await requireAdmin(ctx);
    const site = await ctx.db.get(siteId);
    if (!site) throw new Error('NOT_FOUND');
    await ctx.db.patch(siteId, {
      verification: decision,
      ...(decision === 'suspended' ? { previewToken: undefined } : {}),
      updatedAt: Date.now(),
    });
    const owner = await ctx.db.get(site.userId);
    if (!owner?.email) return;
    const extra = message?.trim() ? `\n\n${message.trim()}` : '';
    const texts: Record<typeof decision, [string, string] | null> = {
      verified: [
        `Sivusto ${site.subdomain} on vahvistettu`,
        `Sivustosi ${site.subdomain} on vahvistettu, ja voit nyt julkaista sen.${extra}\n\n${dashboardUrl(`/sites/${siteId}`)}`,
      ],
      rejected: [
        `Sivuston ${site.subdomain} vahvistus`,
        `Emme voineet vahvistaa, että edustat yhdistystä ${site.orgSlug}.${extra}\n\nVoit lähettää uuden pyynnön lisätiedoilla: ${dashboardUrl(`/sites/${siteId}/settings`)}`,
      ],
      suspended: [
        `Sivusto ${site.subdomain} on poistettu käytöstä`,
        `Sivusto ${site.subdomain} on poistettu julkisesta käytöstä väärinkäytösilmoituksen tai käyttöehtojen rikkomisen vuoksi.${extra}\n\nVastaa tähän viestiin, jos kyseessä on virhe.`,
      ],
      unverified: null,
    };
    const mail = texts[decision];
    if (mail) {
      await ctx.scheduler.runAfter(0, internal.sites.email.send, {
        to: owner.email,
        subject: mail[0],
        text: mail[1],
        replyTo: adminEmails()[0],
      });
    }
  },
});

export const closeReport = mutation({
  args: { reportId: v.id('siteReports') },
  handler: async (ctx, { reportId }) => {
    await requireAdmin(ctx);
    await ctx.db.patch(reportId, { status: 'closed' });
  },
});

/**
 * Public abuse report ("Ilmoita väärinkäytöstä" link on every org site). No login.
 * Throttled per host so a flood can't bury the queue or our mailbox.
 */
export const submitReport = mutation({
  args: {
    host: v.string(),
    reason: v.string(),
    details: v.string(),
    reporterEmail: v.optional(v.string()),
  },
  handler: async (ctx, { host, reason, details, reporterEmail }) => {
    const cleanHost = normalizeHostname(host).slice(0, 253);
    if (!cleanHost) throw new Error('HOST_REQUIRED');
    const text = details.trim().slice(0, 4000);
    if (text.length < 10) throw new Error('DETAILS_TOO_SHORT');
    const email = reporterEmail?.trim().toLowerCase().slice(0, 254);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('EMAIL_INVALID');

    const hourAgo = Date.now() - 60 * 60 * 1000;
    const recent = await ctx.db
      .query('siteReports')
      .withIndex('by_host', (q) => q.eq('host', cleanHost))
      .order('desc')
      .take(20);
    if (recent.filter((r) => r.createdAt > hourAgo).length >= 10) throw new Error('RATE_LIMITED');

    const site = await findSiteByHost(ctx, cleanHost);
    await ctx.db.insert('siteReports', {
      host: cleanHost,
      siteId: site?._id,
      reason: reason.slice(0, 60),
      details: text,
      reporterEmail: email || undefined,
      status: 'open',
      createdAt: Date.now(),
    });
    const admins = adminEmails();
    // One mail per host per hour is enough to get someone to look.
    if (admins.length && recent.filter((r) => r.createdAt > hourAgo).length === 0) {
      await ctx.scheduler.runAfter(0, internal.sites.email.send, {
        to: admins,
        subject: `Väärinkäytösilmoitus: ${cleanHost} (${reason.slice(0, 60)})`,
        text: `${text}\n\nIlmoittaja: ${email ?? 'nimetön'}\n\nKäsittele: ${dashboardUrl('/admin')}`,
        replyTo: email || undefined,
      });
    }
    return { ok: true };
  },
});
