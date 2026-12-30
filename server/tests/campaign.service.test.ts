
import { beforeEach, describe, expect, it, vi } from "vitest";

const { campaignRepository, recommendationRepository, auditService } =
  vi.hoisted(() => ({
    campaignRepository: {
      findById: vi.fn(),
      approvePlan: vi.fn(),
      launch: vi.fn(),
    },
    recommendationRepository: {
      findSelectedByCampaignId: vi.fn(),
    },
    auditService: {
      logAction: vi.fn(),
    },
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

import { campaignService } from "../src/services/campaign.service.js";

describe("Campaign Service", () => {
  const campaign = {
    id: "test-campaign-id",
    paidBudget: 5000,
    status: "draft",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should reject approval when campaign does not exist", async () => {
    campaignRepository.findById.mockResolvedValue(null);

    await expect(
      campaignService.approvePlan("test-campaign-id", "test-user-id")
    ).rejects.toThrow("Campaign not found");

    expect(recommendationRepository.findSelectedByCampaignId)
      .not.toHaveBeenCalled();
  });

  it("should reject approval when campaign is not in draft status", async () => {
    campaignRepository.findById.mockResolvedValue({
      ...campaign,
      status: "planned",
    });

    await expect(
      campaignService.approvePlan("test-campaign-id", "test-user-id")
    ).rejects.toThrow("Only draft campaigns can be approved");
  });

  it("should reject approval when no channel is selected", async () => {
    campaignRepository.findById.mockResolvedValue(campaign);
    recommendationRepository.findSelectedByCampaignId.mockResolvedValue([]);

    await expect(
      campaignService.approvePlan("test-campaign-id", "test-user-id")
    ).rejects.toThrow("Select at least one marketing channel");
  });

  it("should reject selected budgets exceeding campaign budget", async () => {
    campaignRepository.findById.mockResolvedValue(campaign);

    recommendationRepository.findSelectedByCampaignId.mockResolvedValue([
      { channel: "meta", suggestedBudget: 3000 },
      { channel: "linkedin", suggestedBudget: 2500 },
    ]);

    await expect(
      campaignService.approvePlan("test-campaign-id", "test-user-id")
    ).rejects.toThrow("Selected budgets exceed campaign budget");

    expect(campaignRepository.approvePlan).not.toHaveBeenCalled();
  });

  it("should approve a valid campaign and create an audit log", async () => {
    campaignRepository.findById.mockResolvedValue(campaign);

    recommendationRepository.findSelectedByCampaignId.mockResolvedValue([
      { channel: "meta", suggestedBudget: 3000 },
      { channel: "linkedin", suggestedBudget: 2000 },
    ]);

    const approvedCampaign = {
      ...campaign,
      status: "planned",
    };

    campaignRepository.approvePlan.mockResolvedValue(approvedCampaign);
    auditService.logAction.mockResolvedValue({});

    const result = await campaignService.approvePlan(
      "test-campaign-id",
      "test-user-id"
    );

    expect(result).toEqual(approvedCampaign);

    expect(campaignRepository.approvePlan)
      .toHaveBeenCalledWith("test-campaign-id");

    expect(auditService.logAction).toHaveBeenCalledWith(
      expect.objectContaining({
        campaignId: "test-campaign-id",
        userId: "test-user-id",
        action: "plan_approved",
      })
    );
  });

  it("should reject approval when repository approval fails", async () => {
    campaignRepository.findById.mockResolvedValue(campaign);

    recommendationRepository.findSelectedByCampaignId.mockResolvedValue([
      { channel: "meta", suggestedBudget: 3000 },
    ]);

    campaignRepository.approvePlan.mockResolvedValue(null);

    await expect(
      campaignService.approvePlan("test-campaign-id", "test-user-id")
    ).rejects.toThrow("Campaign approval failed");

    expect(auditService.logAction).not.toHaveBeenCalled();
  });
});
