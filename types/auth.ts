export type AuthUser = {
  id: string;
  name: string;
  email: string;
  // avatar?: string | null;
};

export type AuthMembership = {
  id: string;
  shopId: string;
  role: string;
};

export type AuthSession = {
  user: AuthUser;
  membership: AuthMembership;
  sessionId: string;
};

export type AuthContextType = {
  user: AuthUser | null;
  membership: AuthMembership | null;
  sessionId: string | null;

  isAuthenticated: boolean;
  isLoading: boolean;

  logout: () => Promise<void>;
};