import { beforeEach, describe, expect, it, vi } from "vitest";

const client = vi.hoisted(() => ({ query: vi.fn(), release: vi.fn() }));

vi.mock("../src/config/database.js", () => ({
  pool: { connect: async () => client },
}));

import { campaignRepository } from "../src/repositories/campaign.repository.js";

function database(status: string, total: number, pending: number) {
  client.query.mockImplementation(async (sql: string) => {
    if (sql.includes("FOR UPDATE")) return { rows: [{ id: "c1", status }] };
    if (sql.includes("COUNT(*)")) return { rows: [{ total, pending }] };
    return { rows: [{ id: "c1", status: "launched" }] };
  });
}

const launched = () =>
  client.query.mock.calls.some(([sql]) => String(sql).includes("SET status = 'launched'"));

describe("launch gate", () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    ["draft", 3, 0, "Only planned campaigns"],
    ["planned", 0, 0, "Generate campaign assets"],
    ["planned", 3, 1, "awaiting approval"],
  ])("refuses: %s campaign, %i assets, %i pending", async (status, total, pending, message) => {
    database(status, total, pending);
    await expect(campaignRepository.launch("c1")).rejects.toThrow(message);
    expect(launched()).toBe(false);
  });

  it("launches when every asset is approved", async () => {
    database("planned", 3, 0);
    await campaignRepository.launch("c1");
    expect(launched()).toBe(true);
  });
});
