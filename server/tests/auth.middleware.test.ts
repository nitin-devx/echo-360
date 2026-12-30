
import { beforeAll, describe, expect, it } from "vitest";
import express, { type Express } from "express";
import jwt from "jsonwebtoken";
import request from "supertest";

describe("Authentication and Authorization Middleware", () => {
  const TEST_SECRET = "test-secret-for-automated-tests";

  let app: Express;

  beforeAll(async () => {
    // Set the secret before importing the middleware.
    process.env.JWT_SECRET = TEST_SECRET;

    const { authenticate, authorize } = await import(
      "../src/middleware/auth.middleware.js"
    );

    app = express();

    app.get("/protected", authenticate, (req, res) => {
      res.status(200).json({
        success: true,
        user: req.user,
      });
    });

    app.post(
      "/marketing",
      authenticate,
      authorize("marketing"),
      (_req, res) => {
        res.status(200).json({ success: true });
      }
    );
  });

  const createToken = (role: string) => {
    return jwt.sign(
      {
        userId: "test-user-id",
        email: "test@example.edu",
        role,
      },
      TEST_SECRET,
      { expiresIn: "1h" }
    );
  };

  it("should reject requests without an authentication token", async () => {
    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe(
      "Authentication token is required"
    );
  });

  it("should reject invalid JWT tokens", async () => {
    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe(
      "Invalid or expired authentication token"
    );
  });

  it("should reject tokens with an invalid payload", async () => {
    const token = jwt.sign(
      { email: "test@example.edu", role: "marketing" },
      TEST_SECRET
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(401);
    expect(response.body.message).toBe(
      "Invalid authentication token payload"
    );
  });

  it("should allow a valid authenticated user", async () => {
    const token = createToken("marketing");

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user.role).toBe("marketing");
  });

  it("should reject admissions advisors from marketing-only routes", async () => {
    const token = createToken("admissions_advisor");

    const response = await request(app)
      .post("/marketing")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe(
      "You do not have permission to perform this action"
    );
  });

  it("should allow marketing users on marketing-only routes", async () => {
    const token = createToken("marketing");

    const response = await request(app)
      .post("/marketing")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
