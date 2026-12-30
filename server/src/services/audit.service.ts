
import { auditRepository } from "../repositories/audit.repository.js";

interface LogActionInput {
  campaignId: string;
  userId: string;
  action:
    | "plan_approved" | "budget_edited"
    | "asset_edited"
    | "asset_approved"
    | "asset_regenerated"
    | "campaign_launched";
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
}

export const auditService = {
  async logAction(data: LogActionInput) {
    return auditRepository.create(data);
  },

  async getCampaignLogs(campaignId: string) {
    return auditRepository.findByCampaignId(campaignId);
  },
};
