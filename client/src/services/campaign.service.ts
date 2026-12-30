import { apiRequest } from "./api";

import type {
  Campaign,
  CampaignListResponse,
  CreateCampaignInput,
} from "../types/campaign.types";

interface CampaignResponse {
  success: boolean;
  message: string;
  data: Campaign;
}

export const campaignService = {
  async getAll(): Promise<Campaign[]> {
    const response =
      await apiRequest<CampaignListResponse>("/campaigns");

    return response.data;
  },

  async getById(id: string): Promise<Campaign> {
    const response = await apiRequest<CampaignResponse>(
      `/campaigns/${id}`
    );

    return response.data;
  },

  async create(input: CreateCampaignInput): Promise<Campaign> {
    const response = await apiRequest<CampaignResponse>(
      "/campaigns",
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    );

    return response.data;
  },

  async launch(id: string): Promise<void> {
    await apiRequest(`/campaigns/${id}/launch`, { method: "POST" });
  },
};