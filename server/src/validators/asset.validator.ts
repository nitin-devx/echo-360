
import type { CampaignAsset } from "../types/asset.types.js";

export function validateAsset(asset: CampaignAsset): string[] {
  const errors: string[] = [];
  const content = asset.content;

  // 1. Google Ads character limits.
  if (asset.type === "ad_copy" && asset.channel === "google_search") {
    const headline = content.headline;
    const description = content.description;

    if (typeof headline !== "string" || headline.trim().length === 0) {
      errors.push("Google Ads headline is required");
    } else if (headline.length > 30) {
      errors.push("Google Ads headline cannot exceed 30 characters");
    }

    if (
      typeof description !== "string" ||
      description.trim().length === 0
    ) {
      errors.push("Google Ads description is required");
    } else if (description.length > 90) {
      errors.push("Google Ads description cannot exceed 90 characters");
    }
  }

  // 2. Block guaranteed admission or career outcome promises.
  const contentText = JSON.stringify(content);

  const prohibitedPromises = [
    /\b(guarantee[sd]?|assured?|promise[sd]?)\b[^.!?"]{0,30}\b(admissions?|placements?|jobs?|scholarships?|employment|careers?|internships?|salary|success|outcomes?)\b/i,
    /\b(admissions?|placements?|jobs?|scholarships?|employment|careers?|internships?|salary|success|outcomes?)\b[^.!?"]{0,30}\b(guaranteed|assured|promised)\b/i,
    /\b100\s*%\s*(admission|placement|job|employment|success)/i,
    /\byou(['\u2019]ll| will)\s+(be\s+(admitted|accepted|hired)|(get|land|receive|secure)\s+((a|an|your|the)\s+)?(job|admission|scholarship|placement))\b/i,
  ];

  if (prohibitedPromises.some((pattern) => pattern.test(contentText))) {
    errors.push(
      "Content cannot promise guaranteed admission or outcomes"
    );
  }

  // 3. Registration forms must include email consent.
  if (asset.type === "registration_form") {
    const fields = content.fields;

    if (
      !Array.isArray(fields) ||
      !fields.some(
        (field) =>
          typeof field === "object" &&
          field !== null &&
          "name" in field &&
          field.name === "email_consent"
      )
    ) {
      errors.push(
        "Registration form must include an email-consent field"
      );
    }
  }

  return errors;
}

