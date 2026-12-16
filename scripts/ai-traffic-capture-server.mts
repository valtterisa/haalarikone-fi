import http from 'node:http';

const port = Number(process.env.CAPTURE_PORT ?? 18765);
export const posts: { at: string; body: unknown }[] = [];

const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/ai-traffic') {
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(chunk as Buffer);
    }
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    posts.push({ at: new Date().toISOString(), body });
    res.writeHead(204);
    res.end();
    return;
  }
  if (req.method === 'GET' && req.url === '/posts') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(posts, null, 2));
    return;
  }
  if (req.method === 'POST' && req.url === '/reset') {
    posts.length = 0;
    res.writeHead(204);
    res.end();
    return;
  }
  res.writeHead(404);
  res.end();
});

server.listen(port, '127.0.0.1', () => {
  console.log(`capture listening http://127.0.0.1:${port} (GET /posts, POST /reset)`);
});