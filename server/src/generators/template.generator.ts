import { randomUUID } from "node:crypto";

import type { Campaign } from "../types/campaign.types.js";
import type { Recommendation } from "../types/recommendation.types.js";
import type { AssetType, CampaignAsset } from "../types/asset.types.js";
import type { ContentGenerator } from "./content-generator.interface.js";

const VARIANTS = [
  {
    cta: "Register now",
    verb: "Explore",
    headline: "Explore Your Future",
    description: "Join our university event. Explore programs and ask questions.",
    formTitle: "Event Registration",
  },
  {
    cta: "Save your spot",
    verb: "Discover",
    headline: "Discover Your Next Step",
    description: "Meet Connected University and get your program questions answered.",
    formTitle: "Save Your Spot",
  },
  {
    cta: "Reserve a seat",
    verb: "Learn about",
    headline: "Meet Our Programs",
    description: "Learn about programs, campus life and how to apply.",
    formTitle: "Reserve Your Seat",
  },
];

export class TemplateGenerator implements ContentGenerator {
  async generateAssets(
    campaign: Campaign,
    recommendations: Recommendation[],
    previousCta?: unknown
  ): Promise<CampaignAsset[]> {
    // First generation uses variant 0. Regeneration moves to the next one.
    const next = VARIANTS.findIndex((v) => v.cta === previousCta) + 1;
    const text = VARIANTS[next % VARIANTS.length]!;
    const now = new Date();

    const asset = (
      type: AssetType,
      channel: string | null,
      content: Record<string, unknown>
    ): CampaignAsset => ({
      id: randomUUID(),
      campaignId: campaign.id,
      type,
      channel,
      content,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    });

    const ads = recommendations
      .filter((r) => r.selected)
      .map((r) =>
        asset(
          "ad_copy",
          r.channel,
          r.channel === "google_search"
            ? { headline: text.headline, description: text.description, cta: text.cta }
            : {
                headline: `${text.verb} ${campaign.program}`,
                primaryText: `Join us for ${campaign.title}. ${text.verb} ${campaign.program} at Connected University.`,
                description: text.description,
                cta: text.cta,
              }
        )
      );

    const landingPage = asset("landing_page", null, {
      title: campaign.title,
      subtitle: `${text.verb} ${campaign.program} at Connected University.`,
      eventType: campaign.eventType,
      audience: campaign.audience,
      eventDate: campaign.eventDate,
      sections: [
        { heading: "About this event", description: text.description },
        { heading: "Who should attend?", description: campaign.audience },
      ],
      cta: text.cta,
      registrationUrl: "https://connected-university.example.edu/register",
    });

    const registrationForm = asset("registration_form", null, {
      title: text.formTitle,
      fields: [
        { name: "full_name", label: "Full Name", type: "text", required: true },
        { name: "email", label: "Email Address", type: "email", required: true },
        {
          name: "email_consent",
          label: "I agree to receive event-related emails.",
          type: "checkbox",
          required: true,
        },
      ],
      cta: text.cta,
    });

    return [...ads, landingPage, registrationForm];
  }
}