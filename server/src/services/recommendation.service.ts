import { auditService } from "./audit.service.js";

import { recommendationRepository } from "../repositories/recommendation.repository.js";
import { campaignRepository } from "../repositories/campaign.repository.js";

import type { Campaign } from "../types/campaign.types.js";

import type {
    MarketingChannel,
    Recommendation,
} from "../types/recommendation.types.js";

const channelAudience: Record<MarketingChannel, (audience: string) => string> = {
    meta: (a) => `${a}, reached by interests and location on Facebook and Instagram`,
    linkedin: (a) => `${a}, filtered by education and career interests`,
    google_search: (a) => `${a} who are searching for this program`,
    retargeting: () => "Past visitors to the program and event pages who haven't registered",
    organic: () => "Current followers of Connected University's social accounts",
    email: () => "Opted-in prospective students and past inquirers",
};

// Developer-defined estimated cost per registration for each channel.
const channelConfig: Record<
    MarketingChannel,
    {
        costPerRegistration: number;
        reason: string;
    }
> = {
    meta: {
        costPerRegistration: 150,
        reason:
            "Reach prospective students through targeted social media advertising.",
    },

    linkedin: {
        costPerRegistration: 300,
        reason:
            "Target professionals and students interested in higher education.",
    },

    google_search: {
        costPerRegistration: 200,
        reason:
            "Reach people actively searching for relevant academic programs.",
    },

    retargeting: {
        costPerRegistration: 100,
        reason:
            "Reconnect with visitors who previously showed interest.",
    },

    organic: {
        costPerRegistration: 0,
        reason:
            "Build awareness through organic university social media content.",
    },

    email: {
        costPerRegistration: 25,
        reason:
            "Engage prospective students through targeted email campaigns.",
    },
};

export const recommendationService = {
    async generateRecommendations(
        campaign: Campaign
    ): Promise<Recommendation[]> {
          if (campaign.status !== "draft") {
            throw new Error("The plan is already approved and cannot be changed");
        }
        const channels: MarketingChannel[] = [
            "meta",
            "linkedin",
            "google_search",
            "retargeting",
            "organic",
            "email",
        ];

        // Organic is excluded because it doesn't use paid budget.
        const paidChannels = channels.filter(
            (channel) => channel !== "organic"
        );

        // Divide the campaign's paid budget equally among paid channels.
        const budgetPerChannel =
            campaign.paidBudget / paidChannels.length;

        // Generate recommendations for all six channels.
        const recommendations: Recommendation[] = channels.map(
            (channel) => {
                const config = channelConfig[channel];

                const suggestedBudget =
                    channel === "organic" ? 0 : budgetPerChannel;

                const estimatedRegistrations =
                    config.costPerRegistration === 0
                        ? 0
                        : Math.floor(
                            suggestedBudget / config.costPerRegistration
                        );

                return {
                    id: `${campaign.id}-${channel}`,
                    channel,
                    audience: channelAudience[channel](campaign.audience),
                    reason: config.reason,
                    suggestedBudget,
                    costPerRegistration: config.costPerRegistration,
                    estimatedRegistrations,
                    selected: false,
                };
            }
        );

        // Persist all recommendations in PostgreSQL.
        return recommendationRepository.saveMany(
            campaign.id,
            recommendations
        );
    },
    async getRecommendations(campaignId: string) {
        return recommendationRepository.findByCampaignId(campaignId);
    },
    async updateRecommendations(
  campaignId: string,
  recommendations: Recommendation[], userId: string
): Promise<Recommendation[]> {
  // Get the original campaign budget.
  const campaign = await campaignRepository.findById(campaignId);

  if (!campaign) {
    throw new Error("Campaign not found");
  }
    if (campaign.status !== "draft") {
    throw new Error("The plan is already approved and cannot be changed");
  }


  // Validate individual budgets.
  for (const recommendation of recommendations) {
    if (
      !Number.isFinite(recommendation.suggestedBudget) ||
      recommendation.suggestedBudget < 0
    ) {
      throw new Error("Invalid recommendation budget");
    }
  }

  // Calculate total budget of selected channels.
  const totalSelectedBudget = recommendations
    .filter((recommendation) => recommendation.selected)
    .reduce(
      (total, recommendation) => total + recommendation.suggestedBudget,
      0
    );

  if (totalSelectedBudget > campaign.paidBudget) {
    throw new Error(
      `Selected channel budgets exceed campaign budget of ${campaign.paidBudget}`
    );
  }

  const before = await recommendationRepository.findByCampaignId(campaignId);
  const changed = recommendations.filter((next) =>
    before.some((old) => old.channel === next.channel &&
      (Number(old.suggestedBudget) !== next.suggestedBudget || old.selected !== next.selected))
  );

  const updated = await recommendationRepository.updateMany(campaignId, recommendations);

  if (changed.length > 0) {
    await auditService.logAction({
      campaignId,
      userId,
      action: "budget_edited",
      entityType: "campaign",
      entityId: campaignId,
      details: { type: changed.map((item) => item.channel).join(", ") },
    });
  }

  return updated;
},
};
