// src/context/AuthContext.tsx




import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { AuthUser } from "../services/authService";
import * as authService from "../services/authService"; // ✅ import everything

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  signup: (payload: {
    name: string;
    email: string;
    password: string;
    charityId: string;
    contributionPercent: number;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSession = async () => {
      setIsLoading(true);
      const session = await authService.getSession();
      setUser(session?.user ?? null);
      setIsLoading(false);
    };
    loadSession();
  }, []);

  const login = async (payload: { email: string; password: string }) => {
    const session = await authService.login(payload);
    setUser(session.user);
  };

  const signup = async (payload: {
    name: string;
    email: string;
    password: string;
    charityId: string;
    contributionPercent: number;
  }) => {
    const session = await authService.signup(payload);
    setUser(session.user);
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === "admin",
        isLoading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};