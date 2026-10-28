import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getCurrentUserRequest, logoutRequest } from "../api/auth";
import { clearAuthSession, getRefreshToken, getStoredUser, saveAuthSession, type AuthTokens, type AuthUser } from "../lib/authSession";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  signIn: (user: AuthUser, tokens: AuthTokens) => void;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());

  const signIn = useCallback((nextUser: AuthUser, tokens: AuthTokens) => {
    saveAuthSession(nextUser, tokens);
    setUser(nextUser);
  }, []);

  const signOut = useCallback(async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) await logoutRequest(refreshToken);
    } finally {
      clearAuthSession();
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const accessToken = sessionStorage.getItem("phyverr.accessToken");
    if (!accessToken) return;
    try {
      const current = await getCurrentUserRequest();
      setUser(current);
      sessionStorage.setItem("phyverr.user", JSON.stringify(current));
    } catch {
      // The API interceptor attempts a refresh. Keep browsing public pages if the session expired.
    }
  }, []);

  useEffect(() => {
    if (user) void refreshUser();
  }, []); // Restore the active session once on initial mount.

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    signIn,
    signOut,
    refreshUser,
  }), [user, signIn, signOut, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
