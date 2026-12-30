
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  assetRepository,
  campaignRepository,
  recommendationRepository,
  auditService,
  generateAssetsMock,
} = vi.hoisted(() => ({
  assetRepository: {
    findById: vi.fn(),
    saveMany: vi.fn(),
    findByCampaignId: vi.fn(),
    approveById: vi.fn(),
    updateById: vi.fn(),
  },
  campaignRepository: {
    findById: vi.fn(),
  },
  recommendationRepository: {
    findById: vi.fn(),
    findByCampaignId: vi.fn(),
  },
  auditService: {
    logAction: vi.fn(),
  },
  generateAssetsMock: vi.fn(),
}));

vi.mock("../src/repositories/asset.repository.js", () => ({
  assetRepository,
}));

vi.mock("../src/repositories/campaign.repository.js", () => ({
  campaignRepository,
}));

vi.mock("../src/repositories/recommendation.repository.js", () => ({
  recommendationRepository,
}));

vi.mock("../src/services/audit.service.js", () => ({
  auditService,
}));

vi.mock("../src/generators/template.generator.js", () => ({
  TemplateGenerator: class {
    generateAssets = generateAssetsMock;
  },
}));

import { assetService } from "../src/services/asset.service.js";

describe("Asset Service", () => {
  const campaign = {
    id: "test-campaign-id",
    status: "planned",
    paidBudget: 5000,
  };

  const asset = {
    id: "test-asset-id",
    campaignId: "test-campaign-id",
    type: "ad_copy",
    channel: "meta",
    content: {
      headline: "Explore Information Technology",
      primaryText: "Discover our IT program today.",
    },
    status: "draft",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should reject asset generation when campaign does not exist", async () => {
    campaignRepository.findById.mockResolvedValue(null);

    await expect(
      assetService.generateAssets("test-campaign-id")
    ).rejects.toThrow("Campaign not found");

    expect(generateAssetsMock).not.toHaveBeenCalled();
  });

  it("should reject asset generation before plan approval", async () => {
    campaignRepository.findById.mockResolvedValue({
      ...campaign,
      status: "draft",
    });

    await expect(
      assetService.generateAssets("test-campaign-id")
    ).rejects.toThrow(
      "Approve the campaign plan before generating assets"
    );

    expect(recommendationRepository.findByCampaignId)
      .not.toHaveBeenCalled();
  });

  it("should reject asset generation when no channel is selected", async () => {
    campaignRepository.findById.mockResolvedValue(campaign);

    recommendationRepository.findByCampaignId.mockResolvedValue([
      { channel: "meta", selected: false },
      { channel: "linkedin", selected: false },
    ]);

    await expect(
      assetService.generateAssets("test-campaign-id")
    ).rejects.toThrow("No selected marketing channels found");

    expect(generateAssetsMock).not.toHaveBeenCalled();
  });

  it("should reject approval of an already approved asset", async () => {
    assetRepository.findById.mockResolvedValue({
      ...asset,
      status: "approved",
    });

    campaignRepository.findById.mockResolvedValue(campaign);

    await expect(
      assetService.approveAsset("test-asset-id", "test-user-id")
    ).rejects.toThrow("Asset is already approved");

    expect(assetRepository.approveById).not.toHaveBeenCalled();
  });

  it("should reject approval of an asset after campaign launch", async () => {
    assetRepository.findById.mockResolvedValue(asset);

    campaignRepository.findById.mockResolvedValue({
      ...campaign,
      status: "launched",
    });

    await expect(
      assetService.approveAsset("test-asset-id", "test-user-id")
    ).rejects.toThrow(
      "Cannot approve assets after campaign launch"
    );

    expect(assetRepository.approveById).not.toHaveBeenCalled();
  });

  it("should reject approval when registration form lacks email consent", async () => {
    const invalidAsset = {
      ...asset,
      type: "registration_form",
      channel: null,
      content: {
        title: "Event Registration",
        fields: [
          { name: "full_name", type: "text" },
          { name: "email", type: "email" },
        ],
      },
    };

    assetRepository.findById.mockResolvedValue(invalidAsset);
    campaignRepository.findById.mockResolvedValue(campaign);

    await expect(
      assetService.approveAsset("test-asset-id", "test-user-id")
    ).rejects.toThrow(
      "Asset validation failed: Registration form must include an email-consent field"
    );

    expect(assetRepository.approveById).not.toHaveBeenCalled();
    expect(auditService.logAction).not.toHaveBeenCalled();
  });

  it("should reject editing assets after campaign launch", async () => {
    assetRepository.findById.mockResolvedValue(asset);

    campaignRepository.findById.mockResolvedValue({
      ...campaign,
      status: "launched",
    });

    await expect(
      assetService.updateAsset(
        "test-asset-id",
        { headline: "Updated headline" },
        "test-user-id"
      )
    ).rejects.toThrow(
      "Cannot edit assets after campaign launch"
    );

    expect(assetRepository.updateById).not.toHaveBeenCalled();
  });

  it("should reject empty asset content", async () => {
    assetRepository.findById.mockResolvedValue(asset);
    campaignRepository.findById.mockResolvedValue(campaign);

    await expect(
      assetService.updateAsset(
        "test-asset-id",
        {},
        "test-user-id"
      )
    ).rejects.toThrow("Asset content cannot be empty");

    expect(assetRepository.updateById).not.toHaveBeenCalled();
  });
});
