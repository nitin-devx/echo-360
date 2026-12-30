
export type MarketingChannel =
  | "meta"
  | "linkedin"
  | "google_search"
  | "retargeting"
  | "organic"
  | "email";

export interface Recommendation {
  id: string;
  channel: MarketingChannel;
  audience: string;
  reason: string;
  suggestedBudget: number;
  costPerRegistration: number;
  estimatedRegistrations: number;
  selected: boolean;
}
