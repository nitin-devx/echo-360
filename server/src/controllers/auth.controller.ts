import type { Request, Response, NextFunction } from "express";
import { authService } from "../services/auth.service.js";
import { loginSchema } from "../validators/auth.validator.js";

export const authController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      // 1. Validate request body
      const input = loginSchema.parse(req.body);

      // 2. Authenticate user
      const result = await authService.login(input);

      // 3. Return token and user details
      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
};