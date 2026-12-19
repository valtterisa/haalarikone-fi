/**
 * Local stand-in for the Convex site API, for running the server renderer
 * without a backend: serves one content file for any host.
 *
 *   SITE_CONTENT_PATH=var/sites-work/serveri-smoke/content.json pnpm exec tsx scripts/sites-api-mock.ts
 */
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const port = Number(process.env.SITES_API_PORT ?? 4322);
const contentPath = process.env.SITE_CONTENT_PATH;
if (!contentPath) throw new Error('SITE_CONTENT_PATH is required');
const origin = process.env.SITE_ORIGIN ?? 'http://localhost:4321';

createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${port}`);
  const json = (status: number, body: unknown) => {
    res.writeHead(status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  if (url.pathname === '/sites/host') {
    const host = url.searchParams.get('host') ?? '';
    if (host === 'unknown.localhost' || host.endsWith('.invalid')) {
      return json(404, { error: 'not found' });
    }
    if (host.startsWith('pv-')) {
      const port = new URL(origin).port;
      return json(200, {
        siteId: 'local',
        version: 0,
        origin: `http://${host}:${port}`,
        noindex: true,
        preview: true,
      });
    }
    // Version = file mtime-ish: re-read every time so edits show up immediately.
    const raw = readFileSync(contentPath, 'utf8');
    return json(200, { siteId: 'local', version: raw.length, origin, noindex: true });
  }
  if (url.pathname === '/sites/snapshot' || url.pathname === '/sites/draft') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(readFileSync(contentPath, 'utf8'));
  }
  json(404, { error: 'not found' });
}).listen(port, () => console.log(`sites API mock on http://localhost:${port}`));
