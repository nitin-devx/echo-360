import { pool } from "../config/database.js";
import type { User } from "../types/auth.types.js";

export const userRepository = {
  async findByEmail(email: string): Promise<User | null> {
    const result = await pool.query(
      `SELECT
        id,
        email,
        password_hash AS "passwordHash",
        role
      FROM users
      WHERE email = $1
      LIMIT 1`,
      [email]
    );

    return result.rows[0] ?? null;
  },

  async findById(id: string): Promise<User | null> {
    const result = await pool.query(
      `SELECT
        id,
        email,
        password_hash AS "passwordHash",
        role
      FROM users
      WHERE id = $1
      LIMIT 1`,
      [id]
    );

    return result.rows[0] ?? null;
  },
};