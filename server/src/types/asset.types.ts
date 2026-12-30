export type AssetType =
  | "ad_copy"
  | "landing_page"
  | "registration_form";

export type AssetStatus =
  | "draft"
  | "approved";

export interface CampaignAsset {
  id: string;
  campaignId: string;
  type: AssetType;
  channel: string | null;
  content: Record<string, unknown>;
  status: AssetStatus;
  createdAt: Date;
  updatedAt: Date;
}