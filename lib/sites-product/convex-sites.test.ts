// @vitest-environment edge-runtime
/**
 * Backend behaviour of Haalarikone Sites, run against the real Convex functions with
 * convex-test (in-memory database): roles, invites, ownership transfer, edit conflicts,
 * verification gate, preview links, redirects, renderer lookups and site deletion.
 */
import { convexTest } from 'convex-test';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDefaultSiteContent } from '@haalarikone/sites-shared';
import schema from '../../convex/schema';
import { api, internal } from '../../convex/_generated/api';
import type { Id } from '../../convex/_generated/dataModel';

const modules = (
  import.meta as ImportMeta & { glob: (pattern: string) => Record<string, () => Promise<unknown>> }
).glob('../../convex/**/!(*.*.*)*.*s');

const content = () =>
  JSON.stringify(
    createDefaultSiteContent({
      orgSlug: 'testi',
      subdomain: 'testi',
      orgName: { fi: 'Testi ry', en: 'Testi ry', sv: 'Testi ry' },
      primaryHex: '#ff0000',
    }),
  );

async function setup() {
  const t = convexTest(schema, modules);
  const ids = await t.run(async (ctx) => ({
    owner: await ctx.db.insert('users', { email: 'pj@kilta.fi' }),
    member: await ctx.db.insert('users', { email: 'hallitus@kilta.fi' }),
    stranger: await ctx.db.insert('users', { email: 'outsider@example.com' }),
    admin: await ctx.db.insert('users', { email: 'admin@haalarikone.fi' }),
  }));
  const as = (id: Id<'users'>) => t.withIdentity({ subject: `${id}|session` });
  const siteId = await as(ids.owner).mutation(api.sites.mutations.createSite, {
    orgSlug: 'testi',
    subdomain: 'testi',
    contentJson: content(),
    acceptTerms: true,
  });
  return { t, ids, as, siteId };
}

let sent: string[] = [];
beforeEach(() => {
  vi.useFakeTimers();
  sent = [];
  vi.stubEnv('SITES_ADMIN_EMAILS', 'admin@haalarikone.fi');
  vi.stubEnv('SITES_ROOT_DOMAIN', 'haalarikone.fi');
  const log = console.log;
  vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => {
    const line = String(args[0]);
    if (line.startsWith('[mail:dry-run]')) sent.push(line);
    else log(...args);
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('sites backend', () => {
  it('requires accepting the terms and rejects reserved subdomains', async () => {
    const { as, ids } = await setup();
    await expect(
      as(ids.member).mutation(api.sites.mutations.createSite, {
        orgSlug: 'x',
        subdomain: 'toinen',
        contentJson: content(),
      }),
    ).rejects.toThrow(/TERMS_REQUIRED/);
    for (const subdomain of ['www', 'pv-abc', 'admin']) {
      await expect(
        as(ids.member).mutation(api.sites.mutations.createSite, {
          orgSlug: 'x',
          subdomain,
          contentJson: content(),
          acceptTerms: true,
        }),
      ).rejects.toThrow(/SUBDOMAIN_RESERVED/);
    }
  });

  it('keeps other users out and lets invited members edit', async () => {
    const { t, as, ids, siteId } = await setup();
    await expect(as(ids.stranger).query(api.sites.queries.getSite, { siteId })).rejects.toThrow(
      /NOT_FOUND/,
    );

    await as(ids.owner).mutation(api.sites.members.inviteMember, {
      siteId,
      email: 'Hallitus@Kilta.fi',
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const mail = sent.find((m) => m.includes('to=hallitus@kilta.fi'));
    expect(mail).toBeDefined();
    const token = /token=([^\s&]+)/.exec(mail!)![1];

    // Members can't invite; strangers still can't read.
    expect(
      await t.query(api.sites.members.peekInvite, { token: decodeURIComponent(token) }),
    ).toMatchObject({
      subdomain: 'testi',
    });
    await as(ids.member).mutation(api.sites.members.acceptInvite, {
      token: decodeURIComponent(token),
    });
    const doc = await as(ids.member).query(api.sites.queries.getSite, { siteId });
    expect(doc.role).toBe('editor');
    await expect(
      as(ids.member).mutation(api.sites.members.inviteMember, { siteId, email: 'x@y.fi' }),
    ).rejects.toThrow(/NOT_FOUND/);
    await expect(
      as(ids.member).mutation(api.sites.mutations.setCustomDomain, { siteId, domain: 'kilta.fi' }),
    ).rejects.toThrow(/NOT_FOUND/);
    // Token is single use.
    await expect(
      as(ids.stranger).mutation(api.sites.members.acceptInvite, {
        token: decodeURIComponent(token),
      }),
    ).rejects.toThrow(/INVITE_INVALID/);

    const mine = await as(ids.member).query(api.sites.queries.listMySites, {});
    expect(mine.map((s) => [s.subdomain, s.role])).toEqual([['testi', 'editor']]);
  });

  it('transfers ownership to a member and keeps the old owner as editor', async () => {
    const { t, as, ids, siteId } = await setup();
    await t.run((ctx) =>
      ctx.db.insert('siteMembers', {
        siteId,
        userId: ids.member,
        role: 'editor',
        addedAt: 0,
        addedBy: ids.owner,
      }),
    );
    await as(ids.owner).mutation(api.sites.members.transferOwnership, {
      siteId,
      toUserId: ids.member,
    });
    expect((await as(ids.member).query(api.sites.queries.getSite, { siteId })).role).toBe('owner');
    expect((await as(ids.owner).query(api.sites.queries.getSite, { siteId })).role).toBe('editor');
    await expect(
      as(ids.owner).mutation(api.sites.members.transferOwnership, {
        siteId,
        toUserId: ids.stranger,
      }),
    ).rejects.toThrow(/NOT_FOUND/);
  });

  it('refuses a save based on a stale revision instead of overwriting', async () => {
    const { as, ids, siteId } = await setup();
    const site = await as(ids.owner).query(api.sites.queries.getSite, { siteId });
    const base = site.site.draftRevision!;
    const first = await as(ids.owner).mutation(api.sites.mutations.saveSiteContent, {
      siteId,
      contentJson: site.site.contentJson,
      baseRevision: base,
    });
    expect(first.revision).toBe(base + 1);
    await expect(
      as(ids.owner).mutation(api.sites.mutations.saveSiteContent, {
        siteId,
        contentJson: site.site.contentJson,
        baseRevision: base,
      }),
    ).rejects.toThrow(/CONFLICT/);
  });

  it('records a redirect when a page moves and ignores a forged subdomain', async () => {
    const { as, ids, siteId } = await setup();
    const site = await as(ids.owner).query(api.sites.queries.getSite, { siteId });
    const draft = JSON.parse(site.site.contentJson);
    const page = draft.pages.find((p: { key: string }) => p.key === 'organization');
    const oldPath = page.path;
    page.path = '/meista';
    draft.subdomain = 'someone-else';
    await as(ids.owner).mutation(api.sites.mutations.saveSiteContent, {
      siteId,
      contentJson: JSON.stringify(draft),
    });
    const saved = JSON.parse(
      (await as(ids.owner).query(api.sites.queries.getSite, { siteId })).site.contentJson,
    );
    expect(saved.subdomain).toBe('testi');
    expect(saved.redirects).toContainEqual({ from: oldPath, to: '/meista' });
  });

  it('gates the first publish on verification and serves it once verified', async () => {
    const { t, as, ids, siteId } = await setup();
    vi.stubEnv('SITES_ADMIN_USER_IDS', ids.admin);
    await as(ids.owner).mutation(api.sites.mutations.activatePlan, { siteId });
    await expect(
      as(ids.owner).mutation(api.sites.mutations.requestPublish, { siteId }),
    ).rejects.toThrow(/NOT_VERIFIED/);

    await as(ids.owner).mutation(api.sites.mutations.requestVerification, {
      siteId,
      role: 'puheenjohtaja',
      contactEmail: 'hallitus@kilta.fi',
    });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(
      sent.some((m) => m.includes('to=admin@haalarikone.fi') && m.includes('Vahvistuspyyntö')),
    ).toBe(true);

    // Only admins decide.
    await expect(
      as(ids.owner).mutation(api.sites.admin.setVerification, { siteId, decision: 'verified' }),
    ).rejects.toThrow(/FORBIDDEN/);
    const queue = await as(ids.admin).query(api.sites.admin.overview, {});
    expect(queue.pending.map((p) => p.subdomain)).toEqual(['testi']);
    await as(ids.admin).mutation(api.sites.admin.setVerification, { siteId, decision: 'verified' });

    const { version } = await as(ids.owner).mutation(api.sites.mutations.requestPublish, {
      siteId,
    });
    expect(version).toBe(1);
    const pointer = await t.query(internal.sites.internalQueries.resolveHost, {
      host: 'testi.haalarikone.fi',
    });
    expect(pointer).toMatchObject({ version: 1, preview: false });
    expect(
      await t.query(internal.sites.internalQueries.getSnapshot, { siteId, version: 1 }),
    ).toBeTruthy();

    // Suspension takes it offline everywhere.
    await as(ids.admin).mutation(api.sites.admin.setVerification, {
      siteId,
      decision: 'suspended',
    });
    expect(
      await t.query(internal.sites.internalQueries.resolveHost, { host: 'testi.haalarikone.fi' }),
    ).toBeNull();
    expect(
      await t.query(internal.sites.internalQueries.getSnapshot, { siteId, version: 1 }),
    ).toBeNull();
  });

  it('serves the live draft on a preview host until the link is rotated', async () => {
    const { t, as, ids, siteId } = await setup();
    const { url } = await as(ids.owner).mutation(api.sites.mutations.createPreviewLink, { siteId });
    const host = new URL(url).host;
    expect(host).toMatch(/^pv-[a-z0-9]{26}\.haalarikone\.fi$/);
    const pointer = await t.query(internal.sites.internalQueries.resolveHost, { host });
    expect(pointer).toMatchObject({ preview: true, noindex: true });
    const token = host.slice(3, 29);
    expect(
      await t.query(internal.sites.internalQueries.getDraftByPreviewToken, { token }),
    ).toBeTruthy();

    await as(ids.owner).mutation(api.sites.mutations.createPreviewLink, { siteId, rotate: true });
    expect(await t.query(internal.sites.internalQueries.resolveHost, { host })).toBeNull();
  });

  it('rate-limits abuse reports per host', async () => {
    const { t } = await setup();
    for (let i = 0; i < 10; i++) {
      await t.mutation(api.sites.admin.submitReport, {
        host: 'testi.haalarikone.fi',
        reason: 'phishing',
        details: 'Kysyy pankkitunnuksia etusivulla.',
      });
    }
    await expect(
      t.mutation(api.sites.admin.submitReport, {
        host: 'testi.haalarikone.fi',
        reason: 'phishing',
        details: 'Kysyy pankkitunnuksia etusivulla.',
      }),
    ).rejects.toThrow(/RATE_LIMITED/);
  });

  it('exports everything and deletes the site completely', async () => {
    const { t, as, ids, siteId } = await setup();
    const data = await as(ids.owner).query(api.sites.queries.exportSite, { siteId });
    expect(data.format).toBe('haalarikone-sites-export@1');
    expect(data.site.owner).toBe('pj@kilta.fi');
    await expect(
      as(ids.owner).mutation(api.sites.mutations.deleteSite, { siteId, confirmSubdomain: 'väärä' }),
    ).rejects.toThrow(/CONFIRM_MISMATCH/);
    await as(ids.owner).mutation(api.sites.mutations.deleteSite, {
      siteId,
      confirmSubdomain: 'testi',
    });
    expect(await t.run((ctx) => ctx.db.get(siteId))).toBeNull();
    // The subdomain is free again.
    await as(ids.member).mutation(api.sites.mutations.createSite, {
      orgSlug: 'testi',
      subdomain: 'testi',
      contentJson: content(),
      acceptTerms: true,
    });
  });
});
