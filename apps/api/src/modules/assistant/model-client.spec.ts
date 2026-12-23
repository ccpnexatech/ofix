import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnthropicModelClient } from './model-client';

describe('AnthropicModelClient', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubEnv('JWT_SECRET', 'unit-test-secret-with-at-least-32-characters');
    vi.stubEnv('ANTHROPIC_API_KEY', 'unit-test-key-not-real');
    vi.stubEnv('ASSISTANT_MODEL', undefined);
    vi.stubEnv('ASSISTANT_EFFORT', undefined);
    fetchMock.mockResolvedValue(Response.json({ content: [], stop_reason: 'end_turn' }));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('sends only parameters Opus 5.6 accepts, with room for thinking (ADR-014)', async () => {
    await new AnthropicModelClient().complete({
      system: 's',
      messages: [{ role: 'user', content: 'oi' }],
    });

    const body = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string) as unknown;
    expect(body).toEqual({
      model: 'claude-opus-5-6',
      max_tokens: 16_000,
      output_config: { effort: 'medium' },
      system: 's',
      messages: [{ role: 'user', content: 'oi' }],
    });
  });
});
