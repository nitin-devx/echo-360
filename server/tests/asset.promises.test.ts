import { describe, expect, it } from "vitest";
import { validateAsset } from "../src/validators/asset.validator.js";
import type { CampaignAsset } from "../src/types/asset.types.js";

const check = (title: string) =>
  validateAsset({ type: "landing_page", content: { title } } as unknown as CampaignAsset);

describe("promise wording", () => {
  it.each([
    "Guaranteed admission",
    "Admission guaranteed",
    "Guaranteed admissions for all",
    "You are guaranteed a job",
    "100% placement",
    "You will be admitted",
  ])("blocks: %s", (text) => {
    expect(check(text)).toHaveLength(1);
  });

  it.each(["Explore admission options", "Ask about scholarships"])("allows: %s", (text) => {
    expect(check(text)).toHaveLength(0);
  });
});
