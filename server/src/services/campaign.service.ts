
import type { CreateCampaignInput } from "../types/campaign.types.js";
import { campaignRepository } from "../repositories/campaign.repository.js";
import { recommendationRepository } from "../repositories/recommendation.repository.js";
import { auditService } from "./audit.service.js";

export const campaignService = {
  createCampaign(input: CreateCampaignInput) {
    return campaignRepository.create(input);
  },
  

  getAllCampaigns() {
    return campaignRepository.findAll();
  },

  async getCampaignById(id: string) {
    return campaignRepository.findById(id);
  },

  async approvePlan(campaignId: string, userId: string) {
    const campaign = await campaignRepository.findById(campaignId);

    if (!campaign) {
      throw new Error("Campaign not found");
    }

    if (campaign.status !== "draft") {
      throw new Error("Only draft campaigns can be approved");
    }

    const recommendations =
      await recommendationRepository.findSelectedByCampaignId(campaignId);

    if (recommendations.length === 0) {
      throw new Error("Select at least one marketing channel");
    }

    const totalSelectedBudget = recommendations.reduce(
      (total, recommendation) =>
        total + recommendation.suggestedBudget,
      0
    );

    if (totalSelectedBudget > campaign.paidBudget) {
      throw new Error("Selected budgets exceed campaign budget");
    }

    const approvedCampaign =
      await campaignRepository.approvePlan(campaignId);

    if (!approvedCampaign) {
      throw new Error("Campaign approval failed");
    }

    await auditService.logAction({
      campaignId: approvedCampaign.id,
      userId,
      action: "plan_approved",
      entityType: "campaign",
      entityId: approvedCampaign.id,
      details: {
        status: "planned",
      },
    });

    return approvedCampaign;
  },

  async launchCampaign(campaignId: string, userId: string) {
    const campaign = await campaignRepository.launch(campaignId);

    await auditService.logAction({
      campaignId: campaign.id,
      userId,
      action: "campaign_launched",
      entityType: "campaign",
      entityId: campaign.id,
      details: {
        status: "launched",
        launchStatus: "simulated",
      },
    });

    return {
      campaign,
      message: "Campaign launched successfully",
      launchStatus: "simulated",
    };
  },
};
