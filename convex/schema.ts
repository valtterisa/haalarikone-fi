import { authTables } from '@convex-dev/auth/server';
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export const planStatusValidator = v.union(
  v.literal('trial'),
  v.literal('active'),
  v.literal('past_due'),
);

export const verificationValidator = v.union(
  v.literal('unverified'),
  v.literal('pending'),
  v.literal('verified'),
  v.literal('rejected'),
  v.literal('suspended'),
);

export const memberRoleValidator = v.union(v.literal('owner'), v.literal('editor'));

export default defineSchema({
  ...authTables,

  sites: defineTable({
    userId: v.id('users'),
    orgSlug: v.string(),
    subdomain: v.string(),
    planStatus: planStatusValidator,
    contentJson: v.string(),
    logoStorageId: v.optional(v.id('_storage')),
    lastPublishedAt: v.optional(v.number()),
    /** Latest published snapshot in `siteVersions`; the renderer serves this. */
    publishedVersion: v.optional(v.number()),
    /** Optional own domain, e.g. `serveri.fi`, served once `customDomainStatus` is active. */
    customDomain: v.optional(v.string()),
    customDomainStatus: v.optional(
      v.union(v.literal('pending'), v.literal('active'), v.literal('error')),
    ),
    customDomainMessage: v.optional(v.string()),
    /**
     * Who may publish on our domain. A site must be verified (by an admin) before its first
     * publish; `suspended` takes it offline (renderer 404) including preview links.
     */
    verification: v.optional(verificationValidator),
    verificationNote: v.optional(v.string()),
    verificationRequestedAt: v.optional(v.number()),
    /** Secret for the draft preview host `pv-<token>.<root>`; rotatable. */
    previewToken: v.optional(v.string()),
    previewTokenExpiresAt: v.optional(v.number()),
    /** Bumped on every draft save; editors send the revision they edited (conflict check). */
    draftRevision: v.optional(v.number()),
    lastEditedBy: v.optional(v.id('users')),
    termsAcceptedAt: v.optional(v.number()),
    termsVersion: v.optional(v.string()),
    publishOutputDir: v.optional(v.string()),
    lastBuildMessage: v.optional(v.string()),
    updatedAt: v.number(),
    createdAt: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_subdomain', ['subdomain'])
    .index('by_custom_domain', ['customDomain'])
    .index('by_preview_token', ['previewToken'])
    .index('by_verification', ['verification']),

  /** Board members with access to a site. The owner is `sites.userId` (no row needed). */
  siteMembers: defineTable({
    siteId: v.id('sites'),
    userId: v.id('users'),
    role: memberRoleValidator,
    addedAt: v.number(),
    addedBy: v.id('users'),
  })
    .index('by_site', ['siteId'])
    .index('by_user', ['userId'])
    .index('by_site_user', ['siteId', 'userId']),

  /** Pending email invites; the token itself is only in the email, we store its hash. */
  siteInvites: defineTable({
    siteId: v.id('sites'),
    email: v.string(),
    role: memberRoleValidator,
    tokenHash: v.string(),
    invitedBy: v.id('users'),
    createdAt: v.number(),
    expiresAt: v.number(),
    acceptedAt: v.optional(v.number()),
    acceptedBy: v.optional(v.id('users')),
  })
    .index('by_site', ['siteId'])
    .index('by_token_hash', ['tokenHash']),

  /** Abuse reports from the public "Ilmoita väärinkäytöstä" form. */
  siteReports: defineTable({
    host: v.string(),
    siteId: v.optional(v.id('sites')),
    reason: v.string(),
    details: v.string(),
    reporterEmail: v.optional(v.string()),
    status: v.union(v.literal('open'), v.literal('closed')),
    createdAt: v.number(),
  })
    .index('by_status', ['status'])
    .index('by_host', ['host']),

  /** Immutable published snapshots. Publishing = insert + bump `sites.publishedVersion`. */
  siteVersions: defineTable({
    siteId: v.id('sites'),
    version: v.number(),
    contentJson: v.string(),
    publishedAt: v.number(),
    publishedBy: v.id('users'),
  }).index('by_site_version', ['siteId', 'version']),

  /** Deprecated: normalized mirror of contentJson. Nothing reads it; no longer written. */
  sitePages: defineTable({
    siteId: v.id('sites'),
    key: v.string(),
    path: v.string(),
    navLabelFi: v.string(),
    navLabelEn: v.string(),
    navLabelSv: v.string(),
    sortOrder: v.number(),
  }).index('by_site', ['siteId']),

  /** Deprecated, see sitePages. */
  siteBlocks: defineTable({
    siteId: v.id('sites'),
    pageId: v.id('sitePages'),
    blockId: v.string(),
    sortOrder: v.number(),
    type: v.string(),
    payloadJson: v.string(),
  })
    .index('by_page', ['pageId'])
    .index('by_site', ['siteId']),
});
