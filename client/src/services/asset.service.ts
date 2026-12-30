import { apiRequest } from "./api";

export interface CampaignAsset {
  id: string;
  campaignId: string;
  type: "ad_copy" | "landing_page" | "registration_form";
  channel: string | null;
  content: Record<string, unknown>;
  status: "draft" | "approved";
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

async function request<T>(endpoint: string, options?: RequestInit) {
  const response = await apiRequest<ApiResponse<T>>(endpoint, options);
  return response.data;
}

export const assetService = {
  getAll: (campaignId: string) =>
    request<CampaignAsset[]>(`/campaigns/${campaignId}/assets`),

  generate: (campaignId: string) =>
    request<CampaignAsset[]>(`/campaigns/${campaignId}/generate-assets`, {
      method: "POST",
    }),

  update: (assetId: string, content: Record<string, unknown>) =>
    request<CampaignAsset>(`/campaigns/assets/${assetId}`, {
      method: "PUT",
      body: JSON.stringify({ content }),
    }),

  regenerate: (assetId: string) =>
    request<CampaignAsset>(`/campaigns/assets/${assetId}/regenerate`, {
      method: "POST",
    }),

  approve: (assetId: string) =>
    request<CampaignAsset>(`/campaigns/assets/${assetId}/approve`, {
      method: "POST",
    }),
};