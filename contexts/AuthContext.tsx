
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  AuthContextType,
  AuthSession,
} from "@/types/auth";

import { logoutAction } from "@/lib/auth/actions";

const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);

type AuthProviderProps = {
  children: ReactNode;
  initialSession: AuthSession | null;
};

export function AuthProvider({
  children,
  initialSession,
}: AuthProviderProps) {
  const [session, setSession] =
    useState<AuthSession | null>(initialSession);

  const logout = useCallback(async () => {
    try {
      await logoutAction();
    } finally {
      setSession(null);
    }
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user: session?.user ?? null,
      membership: session?.membership ?? null,
      sessionId: session?.sessionId ?? null,

      isAuthenticated: Boolean(session),
      isLoading: false,

      logout,
    }),
    [session, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider",
    );
  }

  return context;
}
