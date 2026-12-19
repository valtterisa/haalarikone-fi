import { httpRouter } from 'convex/server';
import { httpAction } from './_generated/server';
import { internal } from './_generated/api';
import { auth } from './auth';

const http = httpRouter();
auth.addHttpRoutes(http);

/*
 * Public read API for the multi-tenant site renderer (packages/sites-template, server mode).
 * Only published data is exposed. Pointers are short-lived; snapshots never change.
 */

const json = (body: unknown, status: number, cacheControl: string) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': cacheControl },
  });

http.route({
  path: '/sites/host',
  method: 'GET',
  handler: httpAction(async (ctx, request) => {
    const host = new URL(request.url).searchParams.get('host');
    if (!host || host.length > 253) return json({ error: 'host required' }, 400, 'no-store');
    const pointer = await ctx.runQuery(internal.sites.internalQueries.resolveHost, { host });
    // Unknown hosts are cached longer so random-subdomain floods don't reach the database.
    if (!pointer) return json({ error: 'not found' }, 404, 'public, max-age=60');
    return json(pointer, 200, pointer.preview ? 'no-store' : 'public, max-age=5');
  }),
});

http.route({
  path: '/sites/snapshot',
  method: 'GET',
  handler: httpAction(async (ctx, request) => {
    const params = new URL(request.url).searchParams;
    const siteId = params.get('siteId');
    const version = Number(params.get('version'));
    if (!siteId || !Number.isInteger(version) || version < 1) {
      return json({ error: 'siteId and version required' }, 400, 'no-store');
    }
    const content = await ctx.runQuery(internal.sites.internalQueries.getSnapshot, {
      siteId,
      version,
    });
    if (!content) return json({ error: 'not found' }, 404, 'no-store');
    return json(content, 200, 'public, max-age=31536000, immutable');
  }),
});

http.route({
  path: '/sites/draft',
  method: 'GET',
  handler: httpAction(async (ctx, request) => {
    const token = new URL(request.url).searchParams.get('token') ?? '';
    const content = await ctx.runQuery(internal.sites.internalQueries.getDraftByPreviewToken, {
      token,
    });
    if (!content) return json({ error: 'not found' }, 404, 'no-store');
    return new Response(content, {
      status: 200,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    });
  }),
});

export default http;
