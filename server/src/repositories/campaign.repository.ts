
import { pool } from "../config/database.js";
import type {
  Campaign,
  CreateCampaignInput,
} from "../types/campaign.types.js";

export const campaignRepository = {
  async create(input: CreateCampaignInput): Promise<Campaign> {
    const query = `
      INSERT INTO campaigns (
        event_type,
        program,
        title,
        event_date,
        audience,
        registration_goal,
        paid_budget
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING
        id,
        event_type AS "eventType",
        program,
        title,
        event_date AS "eventDate",
        audience,
        registration_goal AS "registrationGoal",
        paid_budget AS "paidBudget",
        status,
        created_at AS "createdAt"
    `;

    const values = [
      input.eventType,
      input.program,
      input.title,
      input.eventDate,
      input.audience,
      input.registrationGoal,
      input.paidBudget,
    ];

    const result = await pool.query(query, values);
    const row = result.rows[0];

    return {
      ...row,
      paidBudget: Number(row.paidBudget),
    } as Campaign;
  },

  async findAll(): Promise<Campaign[]> {
    const query = `
      SELECT
        id,
        event_type AS "eventType",
        program,
        title,
        event_date AS "eventDate",
        audience,
        registration_goal AS "registrationGoal",
        paid_budget AS "paidBudget",
        status,
        created_at AS "createdAt"
      FROM campaigns
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query);

    return result.rows.map((row) => ({
      ...row,
      paidBudget: Number(row.paidBudget),
    })) as Campaign[];
  },

async findById(id: string): Promise<Campaign | null> {
  const query = `
    SELECT
      id,
      event_type AS "eventType",
      program,
      title,
      event_date AS "eventDate",
      audience,
      registration_goal AS "registrationGoal",
      paid_budget AS "paidBudget",
      status,
      created_at AS "createdAt"
    FROM campaigns
    WHERE id = $1
  `;

  const result = await pool.query(query, [id]);

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];

  return {
    ...row,
    paidBudget: Number(row.paidBudget),
  } as Campaign;
},
async approvePlan(id: string): Promise<Campaign | null> {
  const query = `
    UPDATE campaigns
    SET status = 'planned'
    WHERE id = $1
      AND status = 'draft'
    RETURNING
      id,
      event_type AS "eventType",
      program,
      title,
      event_date AS "eventDate",
      audience,
      registration_goal AS "registrationGoal",
      paid_budget AS "paidBudget",
      status,
      created_at AS "createdAt"
  `;

  const result = await pool.query(query, [id]);

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];

  return {
    ...row,
    paidBudget: Number(row.paidBudget),
  } as Campaign;
},

async launch(campaignId: string) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Lock the campaign so two launch requests
    // cannot launch it simultaneously.
    const campaignResult = await client.query(
      `SELECT id, status
       FROM campaigns
       WHERE id = $1
       FOR UPDATE`,
      [campaignId]
    );

    if (campaignResult.rows.length === 0) {
      throw new Error("Campaign not found");
    }

    const campaign = campaignResult.rows[0];

    if (campaign.status !== "planned") {
      throw new Error(
        "Only planned campaigns can be launched"
      );
    }

    // 2. Check whether assets exist and all are approved.
    const assetResult = await client.query(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (
           WHERE status <> 'approved'
         )::int AS pending
       FROM campaign_assets
       WHERE campaign_id = $1`,
      [campaignId]
    );

    const { total, pending } = assetResult.rows[0];

    if (total === 0) {
      throw new Error("Generate campaign assets before launch");
    }

    if (pending > 0) {
      throw new Error(
        `${pending} campaign asset(s) are still awaiting approval`
      );
    }

    // 3. Mark campaign as launched.
    const updateResult = await client.query(
      `UPDATE campaigns
       SET status = 'launched'
       WHERE id = $1
       RETURNING *`,
      [campaignId]
    );

    await client.query("COMMIT");

    return updateResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
},



};
