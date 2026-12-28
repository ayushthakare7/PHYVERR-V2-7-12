import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);
const ACCESS_KEY = 'phyverr_access_token';
const REFRESH_KEY = 'phyverr_refresh_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem(ACCESS_KEY));
  const [ready, setReady] = useState(false);

  const saveSession = useCallback((data) => {
    if (data.accessToken) { localStorage.setItem(ACCESS_KEY, data.accessToken); setAccessToken(data.accessToken); }
    if (data.refreshToken) localStorage.setItem(REFRESH_KEY, data.refreshToken);
    if (data.user) setUser(data.user);
  }, []);
  const clearSession = useCallback(() => {
    localStorage.removeItem(ACCESS_KEY); localStorage.removeItem(REFRESH_KEY);
    setAccessToken(null); setUser(null);
  }, []);

  const loadUser = useCallback(async (token = accessToken) => {
    if (!token) return null;
    try {
      const result = await authApi.me(token);
      const current = result.data?.user || result.user || null; setUser(current); return current;
    } catch (error) {
      if (error.status === 401) {
        const refreshToken = localStorage.getItem(REFRESH_KEY);
        if (refreshToken) {
          try {
            const refreshed = await authApi.refresh(refreshToken);
            const data = refreshed.data || refreshed; saveSession(data);
            const me = await authApi.me(data.accessToken);
            const current = me.data?.user || me.user || null; setUser(current); return current;
          } catch { clearSession(); }
        } else clearSession();
      }
      return null;
    }
  }, [accessToken, clearSession, saveSession]);

  useEffect(() => {
    let active = true;
    (async () => { if (accessToken) await loadUser(accessToken); if (active) setReady(true); })();
    return () => { active = false; };
  }, []);

  const signIn = useCallback(async (credentials) => {
    const result = await authApi.login(credentials); const data = result.data || result;
    saveSession(data); if (!data.user) await loadUser(data.accessToken); return data;
  }, [loadUser, saveSession]);
  const signOut = useCallback(async () => {
    const refreshToken = localStorage.getItem(REFRESH_KEY);
    try { if (refreshToken) await authApi.logout(refreshToken); } finally { clearSession(); }
  }, [clearSession]);

  const value = useMemo(() => ({
    user, ready, isAuthenticated: Boolean(user && accessToken), accessToken,
    isProvider: user?.providerStatus === 'ACTIVE' || user?.role === 'HOST',
    isProviderPending: user?.providerStatus === 'PENDING',
    signIn, signOut, saveSession, clearSession, loadUser, setUser,
  }), [user, ready, accessToken, signIn, signOut, saveSession, clearSession, loadUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
