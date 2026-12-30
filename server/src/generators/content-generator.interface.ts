import type { Campaign } from "../types/campaign.types.js";
import type { Recommendation } from "../types/recommendation.types.js";
import type { CampaignAsset } from "../types/asset.types.js";

export interface ContentGenerator {
  generateAssets(
    campaign: Campaign,
    recommendations: Recommendation[],
    previousCta?: unknown
  ): Promise<CampaignAsset[]>;
}