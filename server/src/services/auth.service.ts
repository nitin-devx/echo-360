import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { userRepository } from "../repositories/user.repository.js";
import type {
  AuthTokenPayload,
  LoginInput,
} from "../types/auth.types.js";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from environment variables");
}

export const authService = {
  async login(input: LoginInput) {
    // 1. Find user by email
    const user = await userRepository.findByEmail(input.email);

    if (!user) {
      throw new Error("Invalid email or password");
    }

    // 2. Verify password against stored hash
    const isPasswordValid = await bcrypt.compare(
      input.password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    // 3. Create JWT payload
    const payload: AuthTokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    // 4. Sign JWT
    const token = jwt.sign(payload, JWT_SECRET, {
      expiresIn: "8h",
    });

    // 5. Never return the password hash
    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      token,
    };
  },
};