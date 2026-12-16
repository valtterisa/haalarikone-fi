import { AI_AGENT_USER_AGENT, trackAgents } from '@databuddy/sdk/agents';

export type AgentServedAs = 'markdown' | 'html' | 'html_fallback';

const DEFAULT_API_URL = 'https://basket.databuddy.cc';
const DEFAULT_TIMEOUT_MS = 3000;

function websiteId(): string | undefined {
  return process.env.DATABUDDY_WEBSITE_ID ?? process.env.NEXT_PUBLIC_DATABUDDY_CLIENT_ID;
}

function isMarkdownResponse(response: Response): boolean {
  const type = response.headers.get('content-type') ?? '';
  return /text\/(?:x-)?markdown/i.test(type);
}

function parseAgentUserAgent(userAgent: string): string | undefined {
  if (!userAgent) return undefined;
  const match = userAgent.slice(0, 512);
  return AI_AGENT_USER_AGENT.test(match) ? match : undefined;
}

/**
 * Records AI/agent requests and how they were ultimately served (markdown vs HTML).
 * Baseline: Databuddy public dashboard → AI / agent traffic (existing trackAgents hits).
 */
export async function trackAiAgentRequest(
  request: Request,
  response: Response,
  options?: { htmlFallback?: boolean },
): Promise<void> {
  await trackAgents(request);

  const id = websiteId();
  const userAgent = request.headers.get('user-agent') ?? '';
  if (!id || !parseAgentUserAgent(userAgent)) return;

  const url = new URL(request.url);
  const servedAs: AgentServedAs = isMarkdownResponse(response)
    ? 'markdown'
    : options?.htmlFallback
      ? 'html_fallback'
      : 'html';

  try {
    await fetch(`${DEFAULT_API_URL}/ai-traffic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        websiteId: id,
        path: url.pathname,
        userAgent: userAgent.slice(0, 512),
        accept: (request.headers.get('accept') ?? '').slice(0, 512) || undefined,
        format: servedAs === 'markdown' ? 'markdown' : 'html',
        servedAs,
        agentsideVariant: response.headers.get('x-agentside-variant') ?? undefined,
      }),
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
    });
  } catch {
    // ignore
  }
}
