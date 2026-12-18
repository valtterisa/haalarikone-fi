import { mutation } from '../_generated/server';
import { v } from 'convex/values';
import { internal } from '../_generated/api';
import { validatePagePaths } from '@haalarikone/sites-shared';
import { parseSiteContent } from './syncContent';
import { requireOwnedSite, requireUserId } from './access';
import {
  customDomainError,
  normalizeHostname,
  normalizeSubdomain,
  subdomainError,
} from './hosting';

export const createSite = mutation({
  args: {
    orgSlug: v.string(),
    subdomain: v.string(),
    contentJson: v.string(),
  },
  handler: async (ctx, { orgSlug, subdomain, contentJson }) => {
    const userId = await requireUserId(ctx);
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
      updatedAt: now,
      createdAt: now,
    });
    return siteId;
  },
});

export const saveSiteContent = mutation({
  args: {
    siteId: v.id('sites'),
    contentJson: v.string(),
  },
  handler: async (ctx, { siteId, contentJson }) => {
    const site = await requireOwnedSite(ctx, siteId);
    const content = parseSiteContent(contentJson);
    // The address is routing data owned by the server, never by editable content:
    // taking it from the client would let one site claim another site's subdomain.
    content.subdomain = site.subdomain;
    content.orgSlug = site.orgSlug;

    await ctx.db.patch(siteId, {
      contentJson: JSON.stringify(content),
      updatedAt: Date.now(),
    });
  },
});

export const activatePlan = mutation({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    await requireOwnedSite(ctx, siteId);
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
    await requireOwnedSite(ctx, siteId);
    const url = await ctx.storage.getUrl(storageId);
    const site = await ctx.db.get(siteId);
    if (!site) throw new Error('NOT_FOUND');
    const content = parseSiteContent(site.contentJson);
    if (url) {
      content.theme.logoUrl = url;
    }
    await ctx.db.patch(siteId, {
      logoStorageId: storageId,
      contentJson: JSON.stringify(content),
      updatedAt: Date.now(),
    });
  },
});

export const requestPreviewBuild = mutation({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    await requireOwnedSite(ctx, siteId);
    await ctx.scheduler.runAfter(0, internal.sites.publish.runPreviewBuild, { siteId });
  },
});

/**
 * Publish = freeze the current draft as an immutable version and point the site at it.
 * The renderer picks the new version up within seconds; no build runs.
 */
export const requestPublish = mutation({
  args: { siteId: v.id('sites') },
  handler: async (ctx, { siteId }) => {
    const site = await requireOwnedSite(ctx, siteId);
    if (site.planStatus !== 'active') {
      throw new Error('PLAN_INACTIVE');
    }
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
      publishedBy: site.userId,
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
    const site = await requireOwnedSite(ctx, siteId);
    if (site.planStatus !== 'active') throw new Error('PLAN_INACTIVE');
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
      publishedBy: site.userId,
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
    await requireOwnedSite(ctx, siteId);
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
    const site = await requireOwnedSite(ctx, siteId);
    if (domain === null || domain.trim() === '') {
      await ctx.db.patch(siteId, {
        customDomain: undefined,
        customDomainStatus: undefined,
        customDomainMessage: undefined,
        updatedAt: Date.now(),
      });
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
    await ctx.scheduler.runAfter(0, internal.sites.publish.registerCustomDomain, { siteId });
    return clean;
  },
});
