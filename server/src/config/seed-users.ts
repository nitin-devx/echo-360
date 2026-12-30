import "dotenv/config";
import bcrypt from "bcryptjs";
import { pool } from "./database.js";

async function seedUsers() {
  try {
    const users = [
      {
        email: "marketing@example.edu",
        password: "Marketing@123",
        role: "marketing",
      },
      {
        email: "advisor@example.edu",
        password: "Advisor@123",
        role: "admissions_advisor",
      },
    ];

    for (const user of users) {
      const passwordHash = await bcrypt.hash(user.password, 12);

      await pool.query(
        `INSERT INTO users (email, password_hash, role)
         VALUES ($1, $2, $3)
         ON CONFLICT (email)
         DO UPDATE SET
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role`,
        [user.email, passwordHash, user.role]
      );

      console.log(`Seeded: ${user.email}`);
    }
  } catch (error) {
    console.error("Failed to seed users:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedUsers();