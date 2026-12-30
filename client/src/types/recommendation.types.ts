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

export interface RecommendationResponse {
  success: boolean;
  message: string;
  data: Recommendation[];
}

export interface UpdateRecommendationInput {
  recommendations: {
    channel: MarketingChannel;
    suggestedBudget: number;
    selected: boolean;
  }[];
}