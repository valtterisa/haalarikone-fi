import { describe, expect, it } from 'vitest';

function isMarkdownResponse(response: Response): boolean {
  const type = response.headers.get('content-type') ?? '';
  return /text\/(?:x-)?markdown/i.test(type);
}

describe('isMarkdownResponse', () => {
  it('detects markdown content types', () => {
    expect(
      isMarkdownResponse(
        new Response('', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } }),
      ),
    ).toBe(true);
    expect(isMarkdownResponse(new Response('', { headers: { 'Content-Type': 'text/html' } }))).toBe(
      false,
    );
  });
});
