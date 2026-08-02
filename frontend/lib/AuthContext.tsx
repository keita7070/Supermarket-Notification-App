"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { StoredAuth, getStoredAuth, setStoredAuth, clearStoredAuth } from "@/lib/auth";

interface AuthContextValue {
  store: StoredAuth | null;
  ready: boolean;
  loginStore: (auth: StoredAuth) => void;
  logoutStore: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<StoredAuth | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setStore(getStoredAuth());
    setReady(true);
  }, []);

  const loginStore = (auth: StoredAuth) => {
    setStoredAuth(auth);
    setStore(auth);
  };
  const logoutStore = () => {
    clearStoredAuth();
    setStore(null);
  };

  return (
    <AuthContext.Provider value={{ store, ready, loginStore, logoutStore }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
