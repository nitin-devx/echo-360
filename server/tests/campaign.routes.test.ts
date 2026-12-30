import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
  process.env.JWT_SECRET = "test-secret";
});

vi.mock("../src/config/database.js", () => ({
  pool: { query: async () => ({ rows: [] }) },
}));

import app from "../src/app.js";

const bearer = (role: string) =>
  `Bearer ${jwt.sign({ userId: "u1", email: `${role}@example.edu`, role }, "test-secret")}`;

describe("campaign API role access", () => {
  it.each([
    ["get", "/api/campaigns"],
    ["post", "/api/campaigns"],
    ["get", "/api/campaigns/c1/recommendations"],
    ["get", "/api/campaigns/c1/assets"],
    ["post", "/api/campaigns/assets/a1/approve"],
    ["post", "/api/campaigns/c1/launch"],
    ["get", "/api/campaigns/c1/audit-logs"],
  ] as const)("blocks the advisor: %s %s", async (method, path) => {
    const response = await request(app)[method](path).set("Authorization", bearer("admissions_advisor"));
    expect(response.status).toBe(403);
  });

  it("allows the marketing user", async () => {
    const response = await request(app).get("/api/campaigns").set("Authorization", bearer("marketing"));
    expect(response.status).toBe(200);
  });
});
