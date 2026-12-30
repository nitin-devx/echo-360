
import { pool } from "../config/database.js";

interface CreateAuditLogInput {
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

export const auditRepository = {
  async create(data: CreateAuditLogInput) {
    const result = await pool.query(
      `INSERT INTO audit_logs (
        campaign_id,
        user_id,
        action,
        entity_type,
        entity_id,
        details
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING
        id,
        campaign_id AS "campaignId",
        user_id AS "userId",
        action,
        entity_type AS "entityType",
        entity_id AS "entityId",
        details,
        created_at AS "createdAt"`,
      [
        data.campaignId,
        data.userId,
        data.action,
        data.entityType,
        data.entityId ?? null,
        JSON.stringify(data.details ?? {}),
      ]
    );

    return result.rows[0];
  },

  async findByCampaignId(campaignId: string) {
    const result = await pool.query(
      `SELECT
  a.id,
  a.action,
  a.details,
  a.created_at AS "createdAt",
  u.email AS "userEmail"
FROM audit_logs a
LEFT JOIN users u ON u.id::text = a.user_id::text
WHERE a.campaign_id = $1
ORDER BY a.created_at DESC`,
      [campaignId]
    );

    return result.rows;
  },
};
