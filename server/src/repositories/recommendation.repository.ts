
import { pool } from "../config/database.js";
import type { Recommendation } from "../types/recommendation.types.js";

export const recommendationRepository = {
    async saveMany(
        campaignId: string,
        recommendations: Recommendation[]
    ): Promise<Recommendation[]> {
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            const savedRecommendations: Recommendation[] = [];

            for (const recommendation of recommendations) {
                const query = `
          INSERT INTO recommendations (
            campaign_id,
            channel,
            audience,
            reason,
            suggested_budget,
            cost_per_registration,
            estimated_registrations,
            selected
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)

          ON CONFLICT (campaign_id, channel)
          DO UPDATE SET
            audience = EXCLUDED.audience,
            reason = EXCLUDED.reason,
            suggested_budget = EXCLUDED.suggested_budget,
            cost_per_registration = EXCLUDED.cost_per_registration,
            estimated_registrations = EXCLUDED.estimated_registrations,
            updated_at = NOW()

          RETURNING
            id,
            campaign_id AS "campaignId",
            channel,
            audience,
            reason,
            suggested_budget AS "suggestedBudget",
            cost_per_registration AS "costPerRegistration",
            estimated_registrations AS "estimatedRegistrations",
            selected
        `;

                const values = [
                    campaignId,
                    recommendation.channel,
                    recommendation.audience,
                    recommendation.reason,
                    recommendation.suggestedBudget,
                    recommendation.costPerRegistration,
                    recommendation.estimatedRegistrations,
                    recommendation.selected,
                ];

                const result = await client.query(query, values);
                const row = result.rows[0];

                savedRecommendations.push({
                    ...row,
                    suggestedBudget: Number(row.suggestedBudget),
                    costPerRegistration: Number(row.costPerRegistration),
                });
            }

            await client.query("COMMIT");

            return savedRecommendations;
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    },
    async findByCampaignId(campaignId: string): Promise<Recommendation[]> {
        const query = `
    SELECT
      id,
      channel,
      audience,
      reason,
      suggested_budget AS "suggestedBudget",
      cost_per_registration AS "costPerRegistration",
      estimated_registrations AS "estimatedRegistrations",
      selected
    FROM recommendations
    WHERE campaign_id = $1
    ORDER BY created_at ASC
  `;

        const result = await pool.query(query, [campaignId]);

        return result.rows.map((row) => ({
            id: row.id,
            channel: row.channel,
            audience: row.audience,
            reason: row.reason,
            suggestedBudget: Number(row.suggestedBudget),
            costPerRegistration: Number(row.costPerRegistration),
            estimatedRegistrations: Number(row.estimatedRegistrations),
            selected: row.selected,
        }));
    },
    async updateMany(
        campaignId: string,
        recommendations: Recommendation[]
    ): Promise<Recommendation[]> {
        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            // Lock all recommendations for this campaign.
            const existingResult = await client.query(
                `
      SELECT
        id,
        channel,
        audience,
        reason,
        suggested_budget AS "suggestedBudget",
        cost_per_registration AS "costPerRegistration",
        estimated_registrations AS "estimatedRegistrations",
        selected
      FROM recommendations
      WHERE campaign_id = $1
      FOR UPDATE
      `,
                [campaignId]
            );

            const existing = existingResult.rows.map((row) => ({
                ...row,
                suggestedBudget: Number(row.suggestedBudget),
                costPerRegistration: Number(row.costPerRegistration),
                estimatedRegistrations: Number(row.estimatedRegistrations),
            }));

            // Apply incoming updates to the saved recommendations.
            const updates = new Map(
                recommendations.map((item) => [item.channel, item])
            );

            const merged = existing.map((item) => {
                const update = updates.get(item.channel);

                if (!update) return item;

                const budget = update.suggestedBudget;

                return {
                    ...item,
                    suggestedBudget: budget,
                    selected: update.selected,
                    estimatedRegistrations:
                        item.costPerRegistration === 0
                            ? 0
                            : Math.floor(budget / item.costPerRegistration),
                };
            });

            // Calculate the complete selected budget.
            const totalSelectedBudget = merged
                .filter((item) => item.selected)
                .reduce((total, item) => total + item.suggestedBudget, 0);

            const campaignResult = await client.query(
                `SELECT paid_budget FROM campaigns WHERE id = $1`,
                [campaignId]
            );

            if (campaignResult.rows.length === 0) {
                throw new Error("Campaign not found");
            }

            const campaignBudget = Number(campaignResult.rows[0].paid_budget);

            if (totalSelectedBudget > campaignBudget) {
                throw new Error(
                    `Selected budget ${totalSelectedBudget} exceeds campaign budget ${campaignBudget}`
                );
            }

            // Save the complete merged plan.
            const saved: Recommendation[] = [];

            for (const item of merged) {
                const result = await client.query(
                    `
        UPDATE recommendations
        SET
          suggested_budget = $1,
          estimated_registrations = $2,
          selected = $3,
          updated_at = NOW()
        WHERE id = $4
        RETURNING
          id,
          channel,
          audience,
          reason,
          suggested_budget AS "suggestedBudget",
          cost_per_registration AS "costPerRegistration",
          estimated_registrations AS "estimatedRegistrations",
          selected
        `,
                    [
                        item.suggestedBudget,
                        item.estimatedRegistrations,
                        item.selected,
                        item.id,
                    ]
                );

                const row = result.rows[0];

                saved.push({
                    ...row,
                    suggestedBudget: Number(row.suggestedBudget),
                    costPerRegistration: Number(row.costPerRegistration),
                    estimatedRegistrations: Number(row.estimatedRegistrations),
                });
            }

            await client.query("COMMIT");
            return saved;
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    },
    async findSelectedByCampaignId(
  campaignId: string
): Promise<
  Array<{
    channel: Recommendation["channel"];
    suggestedBudget: number;
    selected: boolean;
  }>
> {
  const query = `
    SELECT
      channel,
      suggested_budget AS "suggestedBudget",
      selected
    FROM recommendations
    WHERE campaign_id = $1
      AND selected = TRUE
  `;

  const result = await pool.query(query, [campaignId]);

  return result.rows.map((row) => ({
    channel: row.channel,
    suggestedBudget: Number(row.suggestedBudget),
    selected: row.selected,
  }));
},
};
