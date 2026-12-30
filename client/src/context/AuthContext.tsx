import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import type {
  User,
  LoginCredentials,
  LoginResponse,
} from "../types/auth.types";

import { apiRequest } from "../services/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("edmo_token")
  );

  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem("edmo_user");
    return savedUser ? JSON.parse(savedUser) as User : null;
  });

  async function login(credentials: LoginCredentials) {
    const response = await apiRequest<LoginResponse>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify(credentials),
        token: "",
      }
    );

    setToken(response.data.token);
    setUser(response.data.user);

    localStorage.setItem("edmo_token", response.data.token);
    localStorage.setItem(
      "edmo_user",
      JSON.stringify(response.data.user)
    );
  }

  function logout() {
    setToken(null);
    setUser(null);

    localStorage.removeItem("edmo_token");
    localStorage.removeItem("edmo_user");
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}