export type CampaignStatus = "draft" | "planned" | "launched";

export interface Campaign {
  id: string;
  eventType: string;
  program: string;
  title: string;
  eventDate: string;
  audience: string;
  registrationGoal: number;
  paidBudget: number;
  status: CampaignStatus;
  createdAt?: string;
}

export interface CreateCampaignInput {
  eventType: string;
  program: string;
  title: string;
  eventDate: string;
  audience: string;
  registrationGoal: number;
  paidBudget: number;
}

export interface CampaignListResponse {
  success: boolean;
  message: string;
  data: Campaign[];
}