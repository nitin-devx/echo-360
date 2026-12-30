
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { AuthTokenPayload, UserRole } from "../types/auth.types.js";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from environment variables");
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthTokenPayload;
    }
  }
}

const isValidPayload = (payload: unknown): payload is AuthTokenPayload => {
  if (!payload || typeof payload !== "object") {
    return false;
  }

  const user = payload as Record<string, unknown>;

  return (
    typeof user.userId === "string" &&
    user.userId.length > 0 &&
    typeof user.email === "string" &&
    user.email.length > 0 &&
    (user.role === "marketing" || user.role === "admissions_advisor")
  );
};

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required",
      });
    }

    const token = authHeader.slice(7);

    const decoded: unknown = jwt.verify(token, JWT_SECRET);

    if (!isValidPayload(decoded)) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token payload",
      });
    }

    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
};

export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action",
      });
    }

    next();
  };
};
