"use client";

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { api } from "@/lib/api";
import type { User, LoginRequest, RegisterRequest } from "@/lib/types";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const token = localStorage.getItem("taskflow_token");
    const load = async () => {
      if (token) {
        try {
          const u = await api.get<User>("/api/v1/auth/me");
          if (!cancelled) setUser(u);
        } catch {
          if (!cancelled) localStorage.removeItem("taskflow_token");
        }
      }
      if (!cancelled) setIsLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async (data: LoginRequest) => {
    const res = await api.post<{ access_token: string }>("/api/v1/auth/login", data);
    localStorage.setItem("taskflow_token", res.access_token);
    const me = await api.get<User>("/api/v1/auth/me");
    setUser(me);
  }, []);

  const register = useCallback(async (data: RegisterRequest) => {
    await api.post("/api/v1/auth/register", data);
    await login({ email: data.email, password: data.password });
  }, [login]);

  const logout = useCallback(() => {
    localStorage.removeItem("taskflow_token");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
