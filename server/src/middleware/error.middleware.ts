
import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export function errorMiddleware(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error(error);

  // 1. Handle request validation errors
  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  // 2. Handle PostgreSQL errors
  if (typeof error === "object" && error !== null && "code" in error) {
    const dbError = error as { code: string };

    if (dbError.code === "23502") {
      return res.status(400).json({
        success: false,
        message: "A required database field is missing",
      });
    }

    if (dbError.code === "23514") {
      return res.status(400).json({
        success: false,
        message: "Database constraint validation failed",
      });
    }

    if (dbError.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A record with this value already exists",
      });
    }
  }
    // 3. Handle known application errors
  if (error instanceof Error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  // 4. Handle unexpected errors
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });

  // 3. Handle unexpected errors
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}
