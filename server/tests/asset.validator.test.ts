
import { describe, it, expect } from "vitest";
import { validateAsset } from "../src/validators/asset.validator.js";
import type { CampaignAsset } from "../src/types/asset.types.js";

const createAsset = (
  overrides: Partial<CampaignAsset> = {}
): CampaignAsset => ({
  id: "test-asset-id",
  campaignId: "test-campaign-id",
  type: "ad_copy",
  channel: "google_search",
  content: {
    headline: "Study Information Technology",
    description: "Explore our Information Technology program today.",
  },
  status: "draft",
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

describe("Asset Validator", () => {
  it("should accept valid Google Ads content", () => {
    const errors = validateAsset(createAsset());
    expect(errors).toHaveLength(0);
  });

  it("should reject a Google headline longer than 30 characters", () => {
    const errors = validateAsset(
      createAsset({
        content: {
          headline: "Explore Information Technology Programs",
          description: "Register today.",
        },
      })
    );

    expect(errors).toContain(
      "Google Ads headline cannot exceed 30 characters"
    );
  });

  it("should reject a Google description longer than 90 characters", () => {
    const errors = validateAsset(
      createAsset({
        content: {
          headline: "Explore IT Today",
          description: "A".repeat(91),
        },
      })
    );

    expect(errors).toContain(
      "Google Ads description cannot exceed 90 characters"
    );
  });

  it("should reject missing Google Ads headline", () => {
    const errors = validateAsset(
      createAsset({
        content: {
          description: "Register today.",
        },
      })
    );

    expect(errors).toContain("Google Ads headline is required");
  });

  it("should reject missing Google Ads description", () => {
    const errors = validateAsset(
      createAsset({
        content: {
          headline: "Explore IT Today",
        },
      })
    );

    expect(errors).toContain("Google Ads description is required");
  });

  it("should reject guaranteed admission promises", () => {
    const errors = validateAsset(
      createAsset({
        content: {
          headline: "Guaranteed admission",
          description: "Register today.",
        },
      })
    );

    expect(errors).toContain(
      "Content cannot promise guaranteed admission or outcomes"
    );
  });

  it("should reject guaranteed placement promises", () => {
    const errors = validateAsset(
      createAsset({
        content: {
          headline: "Explore IT Today",
          description: "Guaranteed placement for every student.",
        },
      })
    );

    expect(errors).toContain(
      "Content cannot promise guaranteed admission or outcomes"
    );
  });

  it("should reject registration forms without email consent", () => {
    const errors = validateAsset(
      createAsset({
        type: "registration_form",
        channel: null,
        content: {
          title: "Event Registration",
          fields: [
            { name: "full_name", type: "text" },
            { name: "email", type: "email" },
          ],
        },
      })
    );

    expect(errors).toContain(
      "Registration form must include an email-consent field"
    );
  });

  it("should accept registration forms with email consent", () => {
    const errors = validateAsset(
      createAsset({
        type: "registration_form",
        channel: null,
        content: {
          title: "Event Registration",
          fields: [
            { name: "full_name", type: "text" },
            { name: "email", type: "email" },
            { name: "email_consent", type: "checkbox" },
          ],
        },
      })
    );

    expect(errors).toHaveLength(0);
  });
});
