import { mutation, type MutationCtx } from '../_generated/server';
import { v } from 'convex/values';
import { internal } from '../_generated/api';
import type { Doc, Id } from '../_generated/dataModel';
import { addPathRedirects, validatePagePaths } from '@haalarikone/sites-shared';
import { parseSiteContent } from './syncContent';
import { randomLabelToken, requireSiteAccess, requireUserId } from './access';
import {
  customDomainError,
  normalizeHostname,
  normalizeSubdomain,
  previewHost,
  subdomainError,
} from './hosting';
import { adminEmails, dashboardUrl } from './email';

/** Bump when the terms or the data processing agreement change materially. */
export const TERMS_VERSION = '2026-12';

const PREVIEW_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export const createSite = mutation({
  args: {
    orgSlug: v.string(),
    subdomain: v.string(),
    contentJson: v.string(),
    /** The user accepted the terms of service and the data processing agreement. */
    acceptTerms: v.optional(v.boolean()),
  },
  handler: async (ctx, { orgSlug, subdomain, contentJson, acceptTerms }) => {
    const userId = await requireUserId(ctx);
    if (acceptTerms !== true) throw new Error('TERMS_REQUIRED');
    const content = parseSiteContent(contentJson);
    const cleanSubdomain = normalizeSubdomain(subdomain);
    const invalid = subdomainError(cleanSubdomain);
    if (invalid) throw new Error(invalid);
    content.subdomain = cleanSubdomain;
    content.orgSlug = orgSlug.trim();

    const existing = await ctx.db
      .query('sites')
      .withIndex('by_subdomain', (q) => q.eq('subdomain', cleanSubdomain))
      .first();
    if (existing) {
      throw new Error('SUBDOMAIN_TAKEN');
    }

    const now = Date.now();
    const siteId = await ctx.db.insert('sites', {
      userId,
      orgSlug: content.orgSlug,
      subdomain: cleanSubdomain,
      planStatus: 'trial',
      contentJson: JSON.stringify(content),
      verification: 'unverified',
      draftRevision: 1,
      termsAcceptedAt: now,
      termsVersion: TERMS_VERSION,
      updatedAt: now,
      createdAt: now,
    });
    return siteId;
  },
});

/**
 * Save the draft. `baseRevision` is the revision the editor started from; if someone else
 * saved in between, the save is refused (CONFLICT) instead of silently overwriting them.
 */
export const saveSiteContent = mutation({
  args: {
    siteId: v.id('sites'),
    contentJson: v.string(),
    baseRevision: v.optional(v.number()),
  },
  handler: async (ctx, { siteId, contentJson, baseRevision }) => {
    const { site, userId } = await requireSiteAccess(ctx, siteId);
    const current = site.draftRevision ?? 0;
    if (baseRevision !== undefined && baseRevision !== current) {
      throw new Error(`CONFLICT:${current}`);
    }
    const content = parseSiteContent(contentJson);
    // The address is routing data owned by the server, never by editable content:
    // taking it from the client would let one site claim another site's subdomain.
    content.subdomain = site.subdomain;
    content.orgSlug = site.orgSlug;
    // Keep old URLs working when a page moves (server-side, so MCP/API edits get it too).
    const withRedirects = addPathRedirects(parseSiteContent(site.contentJson), content);

    const revision = current + 1;
    await ctx.db.patch(siteId, {
      contentJson: JSON.stringify(withRedirects),
      draftRevision: revision,
      lastEditedBy: userId,
      updatedAt: Date.now(),
    });
    return { revision };
  },
});

export const activatePlan = mutation({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    await requireSiteAccess(ctx, siteId, 'owner');
    // TODO(Valtteri): Replace with real payment confirmation via Stripe/invoice webhook.
    await ctx.db.patch(siteId, {
      planStatus: 'active',
      updatedAt: Date.now(),
    });
  },
});

export const generateLogoUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireUserId(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

export const attachLogoToSite = mutation({
  args: {
    siteId: v.id('sites'),
    storageId: v.id('_storage'),
  },
  handler: async (ctx, { siteId, storageId }) => {
    const { site } = await requireSiteAccess(ctx, siteId);
    const url = await checkedImageUrl(ctx, storageId);
    const content = parseSiteContent(site.contentJson);
    content.theme.logoUrl = url;
    await ctx.db.patch(siteId, {
      logoStorageId: storageId,
      contentJson: JSON.stringify(content),
      draftRevision: (site.draftRevision ?? 0) + 1,
      updatedAt: Date.now(),
    });
  },
});

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/svg+xml',
]);

async function checkedImageUrl(ctx: MutationCtx, storageId: Id<'_storage'>): Promise<string> {
  const meta = await ctx.db.system.get(storageId);
  if (!meta) throw new Error('NOT_FOUND');
  if (meta.size > MAX_IMAGE_BYTES || !IMAGE_TYPES.has(meta.contentType ?? '')) {
    await ctx.storage.delete(storageId);
    throw new Error('IMAGE_INVALID');
  }
  const url = await ctx.storage.getUrl(storageId);
  if (!url) throw new Error('NOT_FOUND');
  return url;
}

/** Upload URL for site images (hero, gallery, …). */
export const generateImageUploadUrl = mutation({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    await requireSiteAccess(ctx, siteId);
    return await ctx.storage.generateUploadUrl();
  },
});

/** Validate an uploaded image (type, ≤ 8 MB) and return its public URL. */
export const registerImage = mutation({
  args: { siteId: v.id('sites'), storageId: v.id('_storage') },
  handler: async (ctx, { siteId, storageId }) => {
    await requireSiteAccess(ctx, siteId);
    return { url: await checkedImageUrl(ctx, storageId) };
  },
});

/** Kept for the static export / CI path; the dashboard uses `createPreviewLink`. */
export const requestPreviewBuild = mutation({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    await requireSiteAccess(ctx, siteId);
    await ctx.scheduler.runAfter(0, internal.sites.publish.runPreviewBuild, { siteId });
  },
});

/**
 * Private link to the current draft, rendered live at `pv-<token>.<root>`.
 * Valid 14 days from the last request; `rotate` invalidates the old link.
 */
export const createPreviewLink = mutation({
  args: { siteId: v.id('sites'), rotate: v.optional(v.boolean()) },
  handler: async (ctx, { siteId, rotate }) => {
    const { site } = await requireSiteAccess(ctx, siteId);
    if (site.verification === 'suspended') throw new Error('SUSPENDED');
    const now = Date.now();
    let token = site.previewToken;
    if (!token || rotate || (site.previewTokenExpiresAt ?? 0) < now) {
      token = randomLabelToken(26);
    }
    const expiresAt = now + PREVIEW_TTL_MS;
    await ctx.db.patch(siteId, { previewToken: token, previewTokenExpiresAt: expiresAt });
    return { url: `https://${previewHost(token)}/`, expiresAt };
  },
});

function assertCanPublish(site: Doc<'sites'>) {
  if (site.planStatus !== 'active') throw new Error('PLAN_INACTIVE');
  if (site.verification === 'suspended') throw new Error('SUSPENDED');
  // Sites created before verification existed (undefined) were already public.
  if (site.verification !== undefined && site.verification !== 'verified') {
    throw new Error('NOT_VERIFIED');
  }
}

/**
 * Publish = freeze the current draft as an immutable version and point the site at it.
 * The renderer picks the new version up within seconds; no build runs.
 */
export const requestPublish = mutation({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const { site, userId } = await requireSiteAccess(ctx, siteId);
    assertCanPublish(site);
    const content = parseSiteContent(site.contentJson);
    const problems = validatePagePaths(content);
    if (problems.length) throw new Error(`INVALID_PAGES: ${problems.join('; ')}`);

    const version = (site.publishedVersion ?? 0) + 1;
    const now = Date.now();
    await ctx.db.insert('siteVersions', {
      siteId,
      version,
      contentJson: JSON.stringify(content),
      publishedAt: now,
      publishedBy: userId,
    });
    await ctx.db.patch(siteId, {
      publishedVersion: version,
      lastPublishedAt: now,
      lastBuildMessage: `Julkaistu versio ${version}`,
      updatedAt: now,
    });
    return { version };
  },
});

/** Roll back by republishing an earlier snapshot as a new version (history stays linear). */
export const restoreVersion = mutation({
  args: { siteId: v.id('sites'), version: v.number() },
  handler: async (ctx, { siteId, version }) => {
    const { site, userId } = await requireSiteAccess(ctx, siteId);
    assertCanPublish(site);
    const old = await ctx.db
      .query('siteVersions')
      .withIndex('by_site_version', (q) => q.eq('siteId', siteId).eq('version', version))
      .unique();
    if (!old) throw new Error('NOT_FOUND');
    const next = (site.publishedVersion ?? 0) + 1;
    const now = Date.now();
    await ctx.db.insert('siteVersions', {
      siteId,
      version: next,
      contentJson: old.contentJson,
      publishedAt: now,
      publishedBy: userId,
    });
    await ctx.db.patch(siteId, {
      publishedVersion: next,
      lastPublishedAt: now,
      lastBuildMessage: `Palautettu versio ${version} (julkaistu versiona ${next})`,
      updatedAt: now,
    });
    return { version: next };
  },
});

/** Take the site offline (the renderer answers 404) without deleting anything. */
export const unpublish = mutation({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    await requireSiteAccess(ctx, siteId);
    await ctx.db.patch(siteId, {
      publishedVersion: undefined,
      lastBuildMessage: 'Sivusto poistettu julkaisusta',
      updatedAt: Date.now(),
    });
  },
});

/** Set or clear the site's own domain. DNS/TLS is set up by `registerCustomDomain`. */
export const setCustomDomain = mutation({
  args: { siteId: v.id('sites'), domain: v.union(v.string(), v.null()) },
  handler: async (ctx, { siteId, domain }) => {
    const { site } = await requireSiteAccess(ctx, siteId, 'owner');
    const old = site.customDomain;
    if (domain === null || domain.trim() === '') {
      await ctx.db.patch(siteId, {
        customDomain: undefined,
        customDomainStatus: undefined,
        customDomainMessage: undefined,
        updatedAt: Date.now(),
      });
      if (old) {
        await ctx.scheduler.runAfter(0, internal.sites.publish.removeCustomDomain, { domain: old });
      }
      return null;
    }
    const clean = normalizeHostname(domain).replace(/^www\./, '');
    const invalid = customDomainError(clean);
    if (invalid) throw new Error(invalid);
    const taken = await ctx.db
      .query('sites')
      .withIndex('by_custom_domain', (q) => q.eq('customDomain', clean))
      .first();
    if (taken && taken._id !== site._id) throw new Error('DOMAIN_TAKEN');
    await ctx.db.patch(siteId, {
      customDomain: clean,
      customDomainStatus: 'pending',
      customDomainMessage: undefined,
      updatedAt: Date.now(),
    });
    if (old && old !== clean) {
      await ctx.scheduler.runAfter(0, internal.sites.publish.removeCustomDomain, { domain: old });
    }
    await ctx.scheduler.runAfter(0, internal.sites.publish.registerCustomDomain, { siteId });
    return clean;
  },
});

/* ── Verification ───────────────────────────────────────────── */

/**
 * Ask an admin to confirm the user represents the organisation. Needed once per site
 * before the first publish, because published sites live on our domain.
 */
export const requestVerification = mutation({
  args: {
    siteId: v.id('sites'),
    role: v.string(),
    contactEmail: v.string(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, { siteId, role, contactEmail, note }) => {
    const { site, userId } = await requireSiteAccess(ctx, siteId, 'owner');
    if (site.verification === 'verified' || site.verification === undefined) {
      return { status: 'verified' as const };
    }
    if (site.verification === 'suspended') throw new Error('SUSPENDED');
    const email = contactEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('EMAIL_INVALID');
    if (!role.trim()) throw new Error('ROLE_REQUIRED');
    const summary = [
      `Rooli: ${role.trim().slice(0, 120)}`,
      `Yhteys: ${email}`,
      note?.trim() ? `Lisätiedot: ${note.trim().slice(0, 1000)}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    await ctx.db.patch(siteId, {
      verification: 'pending',
      verificationNote: summary,
      verificationRequestedAt: Date.now(),
      updatedAt: Date.now(),
    });
    const user = await ctx.db.get(userId);
    const admins = adminEmails();
    if (admins.length) {
      await ctx.scheduler.runAfter(0, internal.sites.email.send, {
        to: admins,
        subject: `Vahvistuspyyntö: ${site.orgSlug} (${site.subdomain})`,
        text: `${user?.email ?? 'Käyttäjä'} pyytää vahvistusta sivustolle ${site.subdomain}.\n\n${summary}\n\nKäsittele: ${dashboardUrl('/admin')}`,
        replyTo: email,
      });
    }
    return { status: 'pending' as const };
  },
});

/* ── Offboarding ─────────────────────────────────────────────── */

/**
 * Delete a site and everything stored for it (versions, members, invites, preview link,
 * custom hostname). The subdomain becomes available again. Owner only.
 */
export const deleteSite = mutation({
  args: { siteId: v.id('sites'), confirmSubdomain: v.string() },
  handler: async (ctx, { siteId, confirmSubdomain }) => {
    const { site } = await requireSiteAccess(ctx, siteId, 'owner');
    if (confirmSubdomain.trim().toLowerCase() !== site.subdomain) {
      throw new Error('CONFIRM_MISMATCH');
    }
    const versions = await ctx.db
      .query('siteVersions')
      .withIndex('by_site_version', (q) => q.eq('siteId', siteId))
      .collect();
    const members = await ctx.db
      .query('siteMembers')
      .withIndex('by_site', (q) => q.eq('siteId', siteId))
      .collect();
    const invites = await ctx.db
      .query('siteInvites')
      .withIndex('by_site', (q) => q.eq('siteId', siteId))
      .collect();
    for (const row of [...versions, ...members, ...invites]) await ctx.db.delete(row._id);
    if (site.logoStorageId) {
      const meta = await ctx.db.system.get(site.logoStorageId);
      if (meta) await ctx.storage.delete(site.logoStorageId);
    }
    if (site.customDomain) {
      await ctx.scheduler.runAfter(0, internal.sites.publish.removeCustomDomain, {
        domain: site.customDomain,
      });
    }
    await ctx.db.delete(siteId);
  },
});
