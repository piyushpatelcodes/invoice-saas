
"use client";

import { AuthProvider } from "@/contexts/AuthContext";
import type { AuthSession } from "@/types/auth";

type Props = {
  children: React.ReactNode;
  initialSession: AuthSession | null;
};

export default function AuthProviders({
  children,
  initialSession,
}: Props) {
  return ( 
    <AuthProvider initialSession={initialSession}>
      {children}
    </AuthProvider>
  );
}
