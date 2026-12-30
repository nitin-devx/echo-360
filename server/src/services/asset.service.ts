import { assetRepository } from "../repositories/asset.repository.js";
import { campaignRepository } from "../repositories/campaign.repository.js";
import { recommendationRepository } from "../repositories/recommendation.repository.js";
import { TemplateGenerator } from "../generators/template.generator.js";
import { validateAsset } from "../validators/asset.validator.js";
import { auditService } from "./audit.service.js";

const contentGenerator = new TemplateGenerator();

export const assetService = {
  async generateAssets(campaignId: string) {
    const campaign = await campaignRepository.findById(campaignId);

    if (!campaign) {
      throw new Error("Campaign not found");
    }

    if (campaign.status !== "planned") {
      throw new Error("Approve the campaign plan before generating assets");
    }

    const existing = await assetRepository.findByCampaignId(campaignId);

    if (existing?.length) {
      return existing;
    }

    const recommendations =
      await recommendationRepository.findByCampaignId(campaignId);

    const selectedRecommendations = recommendations.filter(
      (recommendation) => recommendation.selected
    );

    if (selectedRecommendations.length === 0) {
      throw new Error("No selected marketing channels found");
    }

    const generatedAssets = await contentGenerator.generateAssets(
      campaign,
      selectedRecommendations
    );

    return assetRepository.saveMany(generatedAssets);
  },

  async getAssets(campaignId: string) {
    const campaign = await campaignRepository.findById(campaignId);

    if (!campaign) {
      throw new Error("Campaign not found");
    }

    return assetRepository.findByCampaignId(campaignId);
  },

  async approveAsset(assetId: string, userId: string) {
    const asset = await assetRepository.findById(assetId);

    if (!asset) {
      throw new Error("Asset not found");
    }

    const campaign = await campaignRepository.findById(asset.campaignId);

    if (!campaign) {
      throw new Error("Campaign not found");
    }

    if (campaign.status === "launched") {
      throw new Error("Cannot approve assets after campaign launch");
    }

    if (asset.status === "approved") {
      throw new Error("Asset is already approved");
    }

    const validationErrors = validateAsset(asset);

    if (validationErrors.length > 0) {
      throw new Error(
        `Asset validation failed: ${validationErrors.join("; ")}`
      );
    }

    const approvedAsset = await assetRepository.approveById(assetId);

    if (!approvedAsset) {
      throw new Error("Asset approval failed");
    }

    await auditService.logAction({
      campaignId: approvedAsset.campaignId,
      userId,
      action: "asset_approved",
      entityType: "asset",
      entityId: approvedAsset.id,
      details: {
        type: approvedAsset.type,
        channel: approvedAsset.channel,
      },
    });

    return approvedAsset;
  },

  async updateAsset(
    assetId: string,
    content: Record<string, unknown>,
    userId: string
  ) {
    const asset = await assetRepository.findById(assetId);

    if (!asset) {
      throw new Error("Asset not found");
    }

    const campaign = await campaignRepository.findById(asset.campaignId);

    if (!campaign) {
      throw new Error("Campaign not found");
    }

    if (campaign.status === "launched") {
      throw new Error("Cannot edit assets after campaign launch");
    }

    if (!content || Object.keys(content).length === 0) {
      throw new Error("Asset content cannot be empty");
    }

    const updatedAsset = await assetRepository.updateById(assetId, content);

    if (!updatedAsset) {
      throw new Error("Asset update failed");
    }

    await auditService.logAction({
      campaignId: updatedAsset.campaignId,
      userId,
      action: "asset_edited",
      entityType: "asset",
      entityId: updatedAsset.id,
      details: {
        type: updatedAsset.type,
        channel: updatedAsset.channel,
        approvalReset: true,
      },
    });

    return updatedAsset;
  },

  async regenerateAsset(assetId: string, userId: string) {
    const asset = await assetRepository.findById(assetId);

    if (!asset) {
      throw new Error("Asset not found");
    }

    const campaign = await campaignRepository.findById(asset.campaignId);

    if (!campaign) {
      throw new Error("Campaign not found");
    }

    if (campaign.status === "launched") {
      throw new Error("Cannot regenerate assets after campaign launch");
    }

    const recommendations =
      await recommendationRepository.findByCampaignId(asset.campaignId);

    const selectedRecommendations = recommendations.filter(
      (recommendation) => recommendation.selected
    );

    const generatedAssets = await contentGenerator.generateAssets(
      campaign,
      selectedRecommendations,
      asset.content?.cta
    );

    const regeneratedAsset = generatedAssets.find(
      (generated) =>
        generated.type === asset.type &&
        generated.channel === asset.channel
    );

    if (!regeneratedAsset) {
      throw new Error("Unable to regenerate this asset");
    }

    const updatedAsset = await assetRepository.updateById(
      assetId,
      regeneratedAsset.content
    );

    if (!updatedAsset) {
      throw new Error("Asset regeneration failed");
    }

    await auditService.logAction({
      campaignId: updatedAsset.campaignId,
      userId,
      action: "asset_regenerated",
      entityType: "asset",
      entityId: updatedAsset.id,
      details: {
        type: updatedAsset.type,
        channel: updatedAsset.channel,
        approvalReset: true,
      },
    });

    return updatedAsset;
  },
};