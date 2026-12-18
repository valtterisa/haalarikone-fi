import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { NextResponse } from 'next/server';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};

async function readSiteFile(root: string, relativePath: string) {
  const candidates = [
    join(root, relativePath),
    join(root, relativePath, 'index.html'),
    join(root, `${relativePath}.html`),
    join(root, 'index.html'),
  ];

  for (const filePath of candidates) {
    try {
      const data = await readFile(filePath);
      return { data, filePath };
    } catch {
      // try next
    }
  }
  return null;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ subdomain: string; path?: string[] }> },
) {
  const { subdomain, path } = await context.params;
  const safeSubdomain = subdomain.replace(/[^a-z0-9-]/gi, '');
  const root = join(process.cwd(), 'var', 'sites-dist', safeSubdomain);
  const relative = (path ?? []).join('/') || 'index.html';

  const found = await readSiteFile(root, relative);
  if (!found) {
    return new NextResponse('Site preview not built yet. Run “Build preview” in the dashboard.', {
      status: 404,
    });
  }

  const ext = extname(found.filePath);
  const type = MIME[ext] ?? 'application/octet-stream';
  return new NextResponse(found.data, {
    headers: {
      'Content-Type': type,
      'Cache-Control': 'no-store',
    },
  });
}
