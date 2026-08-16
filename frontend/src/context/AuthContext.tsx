"use client";

import React, { createContext, useContext, useState } from "react";

interface UserProfile {
  id: string;
  name: string;
  phone: string;
}

interface AuthContextType {
  user: UserProfile | null;
  login: (phone: string, name?: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>({
    id: "default_user",
    name: "Rajesh Patil",
    phone: "+91 9876543210",
  });

  const login = (phone: string, name: string = "Rajesh Patil") => {
    setUser({
      id: `user-${phone.replace(/\D/g, "") || "101"}`,
      name,
      phone,
    });
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
