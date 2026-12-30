import { apiRequest } from "./api";

import type {
  Recommendation,
  RecommendationResponse,
  UpdateRecommendationInput,
} from "../types/recommendation.types";

interface ApprovePlanResponse {
  success: boolean;
  message: string;
  data: unknown;
}

export const recommendationService = {
  async generate(
    campaignId: string
  ): Promise<Recommendation[]> {
    const response = await apiRequest<RecommendationResponse>(
      `/campaigns/${campaignId}/recommendations`,
      {
        method: "POST",
      }
    );

    return response.data;
  },

  async getAll(
    campaignId: string
  ): Promise<Recommendation[]> {
    const response = await apiRequest<RecommendationResponse>(
      `/campaigns/${campaignId}/recommendations`
    );

    return response.data;
  },

  async update(
    campaignId: string,
    input: UpdateRecommendationInput
  ): Promise<Recommendation[]> {
    const response = await apiRequest<RecommendationResponse>(
      `/campaigns/${campaignId}/recommendations`,
      {
        method: "PUT",
        body: JSON.stringify(input),
      }
    );

    return response.data;
  },

  async approvePlan(
    campaignId: string
  ): Promise<ApprovePlanResponse> {
    return apiRequest<ApprovePlanResponse>(
      `/campaigns/${campaignId}/approve-plan`,
      {
        method: "POST",
      }
    );
  },
};