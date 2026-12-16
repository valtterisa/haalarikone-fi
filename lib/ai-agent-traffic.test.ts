import { AI_AGENT_USER_AGENT } from '@/lib/databuddy-agent-hit';
import { describe, expect, it } from 'vitest';
import {
  buildAiTrafficPayload,
  canonicalAgentPath,
  isAgentsideInternalFetch,
} from '@/lib/ai-agent-traffic';
import { classifyServedAs as classifyFromHit, isMarkdownResponse } from '@/lib/databuddy-agent-hit';

const WEBSITE = 'test-website-id';

describe('databuddy-agent-hit', () => {
  it('classifies markdown responses', () => {
    expect(
      isMarkdownResponse(
        new Response('', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } }),
      ),
    ).toBe(true);
  });
});

describe('classifyServedAs', () => {
  it('returns null for normal browsers', () => {
    const request = new Request('https://haalarikone.fi/', {
      headers: { 'user-agent': 'Mozilla/5.0' },
    });
    expect(
      classifyFromHit(
        request,
        new Response('', { headers: { 'content-type': 'text/html' } }),
        AI_AGENT_USER_AGENT,
      ),
    ).toBeNull();
  });

  it('returns null for Googlebot', () => {
    const request = new Request('https://haalarikone.fi/', {
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      },
    });
    expect(
      classifyFromHit(
        request,
        new Response('', { headers: { 'content-type': 'text/html' } }),
        AI_AGENT_USER_AGENT,
      ),
    ).toBeNull();
  });

  it('returns markdown when GPTBot gets markdown', () => {
    const request = new Request('https://haalarikone.fi/', {
      headers: { 'user-agent': 'GPTBot/1.0' },
    });
    const response = new Response('# Hi', {
      headers: { 'content-type': 'text/markdown; charset=utf-8' },
    });
    expect(classifyFromHit(request, response, AI_AGENT_USER_AGENT)).toBe('markdown');
  });

  it('returns html_fallback when GPTBot gets HTML', () => {
    const request = new Request('https://haalarikone.fi/', {
      headers: { 'user-agent': 'GPTBot/1.0' },
    });
    expect(
      classifyFromHit(
        request,
        new Response('', { headers: { 'content-type': 'text/html' } }),
        AI_AGENT_USER_AGENT,
      ),
    ).toBe('html_fallback');
  });

  it('returns html for agent redirects (not html_fallback)', () => {
    const request = new Request('https://haalarikone.fi/haalari/1', {
      headers: { 'user-agent': 'GPTBot/1.0' },
    });
    expect(classifyFromHit(request, new Response(null, { status: 308 }), AI_AGENT_USER_AGENT)).toBe(
      'html',
    );
  });
});

describe('canonicalAgentPath', () => {
  it('strips locale prefix', () => {
    expect(canonicalAgentPath('/fi/foo')).toBe('/foo');
    expect(canonicalAgentPath('/no-such')).toBe('/no-such');
  });
});

describe('isAgentsideInternalFetch', () => {
  it('skips agentside sub-fetches', () => {
    const request = new Request('https://haalarikone.fi/', {
      headers: { 'x-agentside-fetch': 'html', 'user-agent': 'GPTBot/1.0' },
    });
    expect(isAgentsideInternalFetch(request)).toBe(true);
    expect(buildAiTrafficPayload(request, new Response(), WEBSITE)).toBeNull();
  });
});

describe('buildAiTrafficPayload', () => {
  it('sets format markdown when response is markdown on /', () => {
    const request = new Request('https://haalarikone.fi/', {
      headers: { 'user-agent': 'GPTBot/1.0', host: 'haalarikone.fi' },
    });
    const response = new Response('# Title', {
      headers: {
        'content-type': 'text/markdown; charset=utf-8',
        'x-agentside-variant': 'control',
      },
    });
    const payload = buildAiTrafficPayload(request, response, WEBSITE);
    expect(payload).toMatchObject({
      websiteId: WEBSITE,
      path: '/',
      format: 'markdown',
      servedAs: 'markdown',
      agentsideVariant: 'control',
    });
    expect(payload?.userAgent).toContain('GPTBot');
  });

  it('returns null for browsers (no double-count path)', () => {
    const request = new Request('https://haalarikone.fi/', {
      headers: { 'user-agent': 'Mozilla/5.0' },
    });
    expect(buildAiTrafficPayload(request, new Response(), WEBSITE)).toBeNull();
  });
});
