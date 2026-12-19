/**
 * Pre-deploy smoke test for the multi-tenant renderer.
 *
 * Builds nothing itself: run `pnpm --dir packages/sites-template build:renderer:node` first.
 * Starts that build locally against the given Convex API (real data), requests a few
 * pages per host via the Host header and fails if anything is not as expected. Run it
 * before `wrangler versions upload` so a bad renderer never reaches every org at once.
 *
 *   SITES_API_URL=https://<deployment>.convex.site \
 *   SITES_CHECK_HOSTS=serveri.haalarikone.fi,tek.haalarikone.fi \
 *   pnpm sites:check-renderer
 */
import { spawn } from 'node:child_process';
import { request } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

const api = process.env.SITES_API_URL;
const hosts = (process.env.SITES_CHECK_HOSTS ?? '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);
const port = Number(process.env.SITES_CHECK_PORT ?? 4390);
if (!api || hosts.length === 0) {
  console.error('Set SITES_API_URL and SITES_CHECK_HOSTS (comma-separated published hosts).');
  process.exit(2);
}

const server = spawn('node', ['packages/sites-template/dist-server/server/entry.mjs'], {
  env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', SITES_API_URL: api },
  stdio: ['ignore', 'inherit', 'inherit'],
});

const base = `http://127.0.0.1:${port}`;
const failures: string[] = [];

type Res = { status: number; headers: { get(name: string): string | null } };

/** node:http, because fetch() does not let us set the Host header. */
function get(host: string, path: string): Promise<{ res: Res; body: string }> {
  return new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port, path, headers: { host } }, (r) => {
      let body = '';
      r.setEncoding('utf8');
      r.on('data', (c) => (body += c));
      r.on('end', () =>
        resolve({
          res: {
            status: r.statusCode ?? 0,
            headers: { get: (n) => [r.headers[n.toLowerCase()]].flat()[0] ?? null },
          },
          body,
        }),
      );
    });
    req.on('error', reject);
    req.end();
  });
}

async function expect(
  host: string,
  path: string,
  check: (res: Res, body: string) => string | null,
) {
  const { res, body } = await get(host, path);
  const problem = check(res, body);
  console.log(
    `${problem ? '✗' : '✓'} ${host}${path} ${res.status}${problem ? ` — ${problem}` : ''}`,
  );
  if (problem) failures.push(`${host}${path}: ${problem}`);
}

async function main() {
  try {
    for (let i = 0; i < 50; i++) {
      const ok = await fetch(`${base}/__hk/health`)
        .then((r) => r.ok)
        .catch(() => false);
      if (ok) break;
      if (i === 49) throw new Error('renderer did not start');
      await sleep(200);
    }
    for (const host of hosts) {
      await expect(host, '/', (res, body) => {
        if (res.status === 301) return null; // custom domain is canonical; checked below
        if (res.status !== 200) return `expected 200`;
        if (!/<title>[^<]{2,}<\/title>/.test(body)) return 'missing <title>';
        if (!body.includes('rel="canonical"')) return 'missing canonical';
        if (!res.headers.get('x-site-version')) return 'missing x-site-version';
        return null;
      });
      await expect(host, '/sitemap.xml', (res, body) =>
        res.status === 301 || (res.status === 200 && body.includes('<urlset'))
          ? null
          : 'bad sitemap',
      );
      await expect(host, '/robots.txt', (res) =>
        res.status === 200 || res.status === 301 ? null : 'bad robots',
      );
      await expect(host, '/this-page-should-not-exist-hk/', (res) =>
        res.status === 404 || res.status === 301 ? null : 'expected 404',
      );
    }
    await expect('does-not-exist-hk-check.invalid', '/', (res) =>
      res.status === 404 ? null : 'expected 404',
    );
  } catch (error) {
    failures.push(String(error));
  } finally {
    server.kill();
  }

  if (failures.length) {
    console.error(`\n${failures.length} check(s) failed:\n- ${failures.join('\n- ')}`);
    process.exit(1);
  }
  console.log('\nRenderer checks passed.');
}

void main();
