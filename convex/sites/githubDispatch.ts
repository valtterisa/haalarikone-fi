'use node';

export async function dispatchSitesBuild(payload: {
  siteId: string;
  subdomain: string;
  mode: 'preview' | 'production';
}) {
  const token = process.env.GITHUB_DISPATCH_TOKEN;
  const repo = process.env.GITHUB_DISPATCH_REPO ?? 'valtterisa/haalarikone-fi';

  if (!token) {
    throw new Error(
      'GITHUB_DISPATCH_TOKEN is not set. Configure a GitHub PAT with repo dispatch scope on the Convex deployment.',
    );
  }

  const response = await fetch(`https://api.github.com/repos/${repo}/dispatches`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'haalarikone-sites-convex',
    },
    body: JSON.stringify({
      event_type: 'sites-publish',
      client_payload: {
        siteId: payload.siteId,
        subdomain: payload.subdomain,
        mode: payload.mode,
      },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub dispatch failed (${response.status}): ${text}`);
  }

  return { dispatched: true as const, repo, mode: payload.mode };
}
