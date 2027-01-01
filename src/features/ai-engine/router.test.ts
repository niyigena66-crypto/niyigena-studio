
import { describe, it, expect, vi } from 'vitest';
import { AIProviderRouter } from './router';
import type {
  AIProvider,
  CustomerOptions,
} from './types';

const options: CustomerOptions = {
  type: 'short',
  genre: 'drama',
  language: 'en',
  format: '9:16',
  durationSeconds: 10,
  quality: 'balanced',
  visualStyle: 'cinematic',
};

function createProvider(
  name: string,
  generate: AIProvider['generate'] = vi.fn().mockResolvedValue({
    success: true,
    providerName: name,
    taskId: `${name}-task`,
  })
): AIProvider {
  return {
    name,
    capabilities: {
      videoTypes: ['short', 'episode'],
      qualityTiers: ['fast', 'balanced'],
      formats: ['9:16', '16:9'],
      minDurationSeconds: 4,
      maxDurationSeconds: 30,
    },
    generate,
  };
}

describe('AIProviderRouter', () => {
  it('selects a compatible provider', async () => {
    const router = new AIProviderRouter();
    const provider = createProvider('Provider A');

    router.register(provider);

    const result = await router.generate(options);

    expect(result.success).toBe(true);
    expect(result.providerName).toBe('Provider A');
    expect(provider.generate).toHaveBeenCalledWith(options);
  });

  it('rejects duplicate provider registration', () => {
    const router = new AIProviderRouter();
    const provider = createProvider('Provider A');

    router.register(provider);

    expect(() => router.register(provider)).toThrow(
      'already registered'
    );
  });

  it('rejects requests with no compatible provider', async () => {
    const router = new AIProviderRouter();
    const provider = createProvider('Provider A');

    router.register(provider);

    const unsupportedOptions = {
      ...options,
      quality: 'quality' as const,
    };

    await expect(
      router.generate(unsupportedOptions)
    ).rejects.toThrow('No provider supports');
  });

  it('uses the next provider after a confirmed failure', async () => {
    const router = new AIProviderRouter();

    const first = createProvider(
      'Provider A',
      vi.fn().mockResolvedValue({
        success: false,
        providerName: 'Provider A',
        error: 'Generation rejected before starting',
      })
    );

    const second = createProvider('Provider B');

    router.register(first);
    router.register(second);

    const result = await router.generate(options);

    expect(first.generate).toHaveBeenCalledTimes(1);
    expect(second.generate).toHaveBeenCalledTimes(1);
    expect(result.success).toBe(true);
    expect(result.providerName).toBe('Provider B');
  });

  it('does not fallback when the first provider returns a task ID', async () => {
    const router = new AIProviderRouter();

    const first = createProvider(
      'Provider A',
      vi.fn().mockResolvedValue({
        success: false,
        providerName: 'Provider A',
        taskId: 'possibly-started-task',
        error: 'Status uncertain',
      })
    );

    const second = createProvider('Provider B');

    router.register(first);
    router.register(second);

    const result = await router.generate(options);

    expect(result.taskId).toBe('possibly-started-task');
    expect(second.generate).not.toHaveBeenCalled();
  });

  it('stops fallback when the provider throws an unknown error', async () => {
    const router = new AIProviderRouter();

    const first = createProvider(
      'Provider A',
      vi.fn().mockRejectedValue(new Error('Network error'))
    );

    const second = createProvider('Provider B');

    router.register(first);
    router.register(second);

    await expect(
      router.generate(options)
    ).rejects.toThrow('unknown outcome');
    expect(second.generate).not.toHaveBeenCalled();
  });

  it('returns the last failure when all compatible providers fail', async () => {
    
  
    const router = new AIProviderRouter();

    const first = createProvider(
      'Provider A',
      vi.fn().mockResolvedValue({
        success: false,
        providerName: 'Provider A',
        error: 'First provider failed',
      })
    );

    const second = createProvider(
      'Provider B',
      vi.fn().mockResolvedValue({
        success: false,
        providerName: 'Provider B',
        error: 'Second provider failed',
      })
    );

    router.register(first);
    router.register(second);

    const result = await router.generate(options);

    expect(first.generate).toHaveBeenCalledTimes(1);
    expect(second.generate).toHaveBeenCalledTimes(1);
    expect(result.success).toBe(false);
    expect(result.providerName).toBe('Provider B');
    expect(result.error).toBe('Second provider failed');
  });
});
