/**
 * Captures exact Databuddy /ai-traffic payloads (one POST per scenario).
 * Run: node --import tsx scripts/prove-ai-agent-traffic.mts
 */
import http from 'node:http';
import { recordAgentTraffic } from '../lib/ai-agent-traffic.ts';

const CAPTURE_PORT = Number(process.env.CAPTURE_PORT ?? 18765);
const WEBSITE = 'capture-test-website';

const captured: { label: string; payload: Record<string, unknown> | null }[] = [];

const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/ai-traffic') {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(chunk as Buffer);
    }
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>;
  res.writeHead(204);
    res.end();
    (server as http.Server & { lastBody?: Record<string, unknown> }).lastBody = body;
    return;
  }
  res.writeHead(404);
  res.end();
});

await new Promise<void>((resolve) => server.listen(CAPTURE_PORT, resolve));
const apiUrl = `http://127.0.0.1:${CAPTURE_PORT}`;

async function capture(label: string, request: Request, response: Response) {
  const payload = await recordAgentTraffic(request, response, {
    apiUrl,
    websiteId: WEBSITE,
  });
  captured.push({ label, payload });
}

await capture(
  'GPTBot → markdown',
  new Request('http://haalarikone.fi/', {
    method: 'GET',
    headers: { 'user-agent': 'GPTBot/1.0', host: 'haalarikone.fi', accept: '*/*' },
  }),
  new Response('# Haalarikone\n\nBody', {
    status: 200,
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'x-agentside-variant': 'control',
    },
  }),
);

await capture(
  'GPTBot → html_fallback',
  new Request('http://haalarikone.fi/oppilaitos/foo', {
    method: 'GET',
    headers: { 'user-agent': 'GPTBot/1.0', host: 'haalarikone.fi' },
  }),
  new Response('<html></html>', {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  }),
);

await capture(
  'Browser → no event',
  new Request('http://haalarikone.fi/', {
    headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0)', host: 'haalarikone.fi' },
  }),
  new Response('<html></html>', { headers: { 'content-type': 'text/html' } }),
);

await capture(
  'Googlebot → no event',
  new Request('http://haalarikone.fi/', {
    headers: {
      'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      host: 'haalarikone.fi',
    },
  }),
  new Response('<html></html>', { headers: { 'content-type': 'text/html' } }),
);

console.log(JSON.stringify({ capturePort: CAPTURE_PORT, captured }, null, 2));

server.close();