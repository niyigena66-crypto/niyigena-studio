
// NIYIGENA STUDIO — AI ENGINE CORE TYPES

export type QualityTier = 'fast' | 'balanced' | 'quality';

export type VideoType =
  | 'full-movie'
  | 'trailer'
  | 'episode'
  | 'short'
  | 'commercial'
  | 'music-video'
  | 'business';

export type VideoFormat = '9:16' | '16:9' | '1:1';

export type CustomerOptions = {
  type: VideoType;
  genre: string;
  language: string;
  format: VideoFormat;
  durationSeconds: number;
  quality: QualityTier;
  visualStyle: string;
  story?: string;
  characters?: string[];
  voices?: string[];
  subtitles?: boolean;
};

export type EngineRequest = {
  userId: string;
  options: CustomerOptions;
  idempotencyKey: string;
};

export type CostEstimate = {
  providerName: string;
  providerCostCents: number;
  customerPriceCents: number;
  additionalExpensesCents: number;
  studioMarginCents: number;
  creditsNeeded: number;
  canProceed: boolean;
  reason?: string;
};

export type ProviderResult = {
  success: boolean;
  providerName: string;
  taskId?: string;
  videoUrl?: string;
  actualCostCents?: number;
  error?: string;
};

export type ProviderCapabilities = {
  videoTypes: VideoType[];
  qualityTiers: QualityTier[];
  formats: VideoFormat[];
  minDurationSeconds: number;
  maxDurationSeconds: number;
};

export interface AIProvider {
  name: string;
  capabilities: ProviderCapabilities;

  generate(
    options: CustomerOptions
  ): Promise<ProviderResult>;
}
