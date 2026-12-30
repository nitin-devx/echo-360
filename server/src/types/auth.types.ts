export type UserRole = "marketing" | "admissions_advisor";

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}