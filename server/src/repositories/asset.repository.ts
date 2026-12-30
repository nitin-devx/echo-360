
import { pool } from "../config/database.js";
import type { CampaignAsset } from "../types/asset.types.js";

export const assetRepository = {
    async saveMany(assets: CampaignAsset[]): Promise<CampaignAsset[]> {
        if (assets.length === 0) {
            return [];
        }

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            const savedAssets: CampaignAsset[] = [];

            for (const asset of assets) {
                const query = `
          INSERT INTO campaign_assets (
            id,
            campaign_id,
            type,
            channel,
            content,
            status
          )
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING
            id,
            campaign_id AS "campaignId",
            type,
            channel,
            content,
            status,
            created_at AS "createdAt",
            updated_at AS "updatedAt"
        `;

                const result = await client.query(query, [
                    asset.id,
                    asset.campaignId,
                    asset.type,
                    asset.channel,
                    JSON.stringify(asset.content),
                    asset.status,
                ]);

                savedAssets.push(result.rows[0] as CampaignAsset);
            }

            await client.query("COMMIT");

            return savedAssets;
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    },

    async findByCampaignId(
        campaignId: string
    ): Promise<CampaignAsset[]> {
        const query = `
      SELECT
        id,
        campaign_id AS "campaignId",
        type,
        channel,
        content,
        status,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
      FROM campaign_assets
      WHERE campaign_id = $1
      ORDER BY created_at ASC
    `;

        const result = await pool.query(query, [campaignId]);

        return result.rows as CampaignAsset[];
    },

    async findById(id: string): Promise<CampaignAsset | null> {
        const query = `
    SELECT
      id,
      campaign_id AS "campaignId",
      type,
      channel,
      content,
      status,
      created_at AS "createdAt",
      updated_at AS "updatedAt"
    FROM campaign_assets
    WHERE id = $1
  `;

        const result = await pool.query(query, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        return result.rows[0] as CampaignAsset;
    },

    async approveById(id: string): Promise<CampaignAsset | null> {
        const query = `
    UPDATE campaign_assets
    SET
      status = 'approved',
      updated_at = NOW()
    WHERE id = $1
      AND status = 'draft'
    RETURNING
      id,
      campaign_id AS "campaignId",
      type,
      channel,
      content,
      status,
      created_at AS "createdAt",
      updated_at AS "updatedAt"
  `;

        const result = await pool.query(query, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        return result.rows[0] as CampaignAsset;
    },


async updateById(
  id: string,
  content: Record<string, unknown>
): Promise<CampaignAsset | null> {
  const query = `
    UPDATE campaign_assets
    SET
      content = $2,
      status = 'draft',
      updated_at = NOW()
    WHERE id = $1
    RETURNING
      id,
      campaign_id AS "campaignId",
      type,
      channel,
      content,
      status,
      created_at AS "createdAt",
      updated_at AS "updatedAt"
  `;

  const result = await pool.query(query, [
    id,
    JSON.stringify(content),
  ]);

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0] as CampaignAsset;
},


};
