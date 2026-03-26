import { useState } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email: string, _password: string) => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    setUser({ id: "1", name: "Demo User", email, role: "user" });
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === "admin";

  return { user, isLoading, isAuthenticated, isAdmin, login, logout };
}
