
import type {
  AIProvider,
  CustomerOptions,
  ProviderResult,
} from './types';

export class AIProviderRouter {
  private providers: AIProvider[] = [];

  register(provider: AIProvider): void {
    const alreadyRegistered = this.providers.some(
      item => item.name === provider.name
    );

    if (alreadyRegistered) {
      throw new Error(
        `Provider "${provider.name}" is already registered.`
      );
    }

    this.providers.push(provider);
  }

  private getCompatibleProviders(
    options: CustomerOptions
  ): AIProvider[] {
    return this.providers.filter(provider => {
      const capabilities = provider.capabilities;

      return (
        capabilities.videoTypes.includes(options.type) &&
        capabilities.qualityTiers.includes(options.quality) &&
        capabilities.formats.includes(options.format) &&
        options.durationSeconds >= capabilities.minDurationSeconds &&
        options.durationSeconds <= capabilities.maxDurationSeconds
      );
    });
  }

  async generate(
    options: CustomerOptions
  ): Promise<ProviderResult> {
    const candidates = this.getCompatibleProviders(options);

    if (candidates.length === 0) {
      throw new Error(
        'No provider supports the requested options.'
      );
    }

    let lastResult: ProviderResult | undefined;

    for (const provider of candidates) {
      try {
        const result = await provider.generate(options);

        if (result.success) {
          return result;
        }

        lastResult = result;

        // Do not retry if the provider may have started generation.
        if (result.taskId || result.videoUrl) {
          return result;
        }
      } catch (error) {
        // An unknown network error may mean generation started.
        // Stop here to prevent duplicate generations and charges.
        throw new Error(
          `Provider "${provider.name}" failed with an unknown outcome. ` +
          'Fallback stopped to prevent duplicate generation.'
        );
      }
    }

    return lastResult ?? {
      success: false,
      providerName: 'AI Engine',
      error: 'All compatible providers failed.',
    };
  }

  getRegisteredProviders(): string[] {
    return this.providers.map(provider => provider.name);
  }
}
