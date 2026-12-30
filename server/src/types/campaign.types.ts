
export interface Campaign {
  id: string;
  eventType: string;
  program: string;
  title: string;
  eventDate: string;
  audience: string;
  registrationGoal: number;
  paidBudget: number;
  status: "draft" | "planned" | "launched";
  createdAt: Date;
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
