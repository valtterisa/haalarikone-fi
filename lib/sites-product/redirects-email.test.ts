import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  addPathRedirects,
  createDefaultSiteContent,
  resolveRedirect,
  resolveRoute,
  type SiteContent,
} from '@haalarikone/sites-shared';
import { sendMail } from '../../convex/sites/email';

const site = (): SiteContent => ({
  ...createDefaultSiteContent({
    orgSlug: 't',
    subdomain: 't',
    orgName: { fi: 'T', en: 'T', sv: 'T' },
    primaryHex: '#000000',
  }),
  locales: ['fi', 'en'],
});

const movePage = (s: SiteContent, key: string, path: string): SiteContent => ({
  ...s,
  pages: s.pages.map((p) => (p.key === key ? { ...p, path } : p)),
});

describe('redirects', () => {
  it('collapses chains and resolves per language', () => {
    const a = site();
    const org = a.pages.find((p) => p.key === 'organization')!.path;
    const b = addPathRedirects(a, movePage(a, 'organization', '/meista'));
    const c = addPathRedirects(b, movePage(b, 'organization', '/yhdistys-info'));
    expect(c.redirects).toEqual([
      { from: org, to: '/yhdistys-info' },
      { from: '/meista', to: '/yhdistys-info' },
    ]);
    expect(resolveRedirect(c, `${org}/`)).toBe('/yhdistys-info/');
    expect(resolveRedirect(c, '/en/meista/')).toBe('/en/yhdistys-info/');
    expect(resolveRedirect(c, '/sv/meista/')).toBeNull(); // Swedish is not published
  });

  it('drops a redirect once a page lives at its source again', () => {
    const a = site();
    const org = a.pages.find((p) => p.key === 'organization')!.path;
    const b = addPathRedirects(a, movePage(a, 'organization', '/meista'));
    const back = addPathRedirects(b, movePage(b, 'organization', org));
    expect(back.redirects?.some((r) => r.from === org)).toBe(false);
    expect(resolveRoute(back, `${org}/`)?.kind).toBe('page');
  });

  it('follows renamed event slugs', () => {
    const a = site();
    const ev = a.events[0];
    const next = {
      ...a,
      events: a.events.map((e) => (e.id === ev.id ? { ...e, slug: 'uusi-nimi' } : e)),
    };
    const out = addPathRedirects(a, next);
    expect(resolveRedirect(out, `/events/${ev.slug}/`)).toBe('/events/uusi-nimi/');
  });
});

describe('Cloudflare email', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('posts the Email Service payload', async () => {
    vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'acc123');
    vi.stubEnv('CLOUDFLARE_EMAIL_TOKEN', 'tok');
    vi.stubEnv('SITES_MAIL_FROM', 'Haalarikone Sites <sites@mail.haalarikone.fi>');
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify({ success: true, result: { message_id: 'm1' } })),
    );
    vi.stubGlobal('fetch', fetchMock);
    const res = await sendMail({
      to: 'a@b.fi',
      subject: 'Hei',
      text: 'Linkki: https://x.fi/a',
      replyTo: 'c@d.fi',
    });
    expect(res).toEqual({ sent: true, id: 'm1' });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.cloudflare.com/client/v4/accounts/acc123/email/sending/send');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok');
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({
      from: { address: 'sites@mail.haalarikone.fi', name: 'Haalarikone Sites' },
      to: 'a@b.fi',
      subject: 'Hei',
      text: 'Linkki: https://x.fi/a',
      reply_to: 'c@d.fi',
    });
    expect(body.html).toContain('<a href="https://x.fi/a"');
  });

  it('throws with the API error and dry-runs without credentials', async () => {
    vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'acc123');
    vi.stubEnv('CLOUDFLARE_EMAIL_TOKEN', 'tok');
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              success: false,
              errors: [{ code: 10001, message: 'sender not verified' }],
            }),
            {
              status: 400,
            },
          ),
      ),
    );
    await expect(sendMail({ to: 'a@b.fi', subject: 's', text: 't' })).rejects.toThrow(
      /sender not verified/,
    );
    vi.stubEnv('CLOUDFLARE_EMAIL_TOKEN', '');
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
    expect(await sendMail({ to: 'a@b.fi', subject: 's', text: 't' })).toEqual({ sent: false });
  });
});
