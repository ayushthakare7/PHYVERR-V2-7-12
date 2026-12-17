import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children, initialUser = null }) {
  const [user, setUser] = useState(initialUser);

  const value = useMemo(() => ({
    user,
    isAuthenticated: Boolean(user),
    isProvider: user?.providerStatus === 'ACTIVE',
    isProviderPending: user?.providerStatus === 'PENDING',
    setUser,
    signOut: () => setUser(null),
  }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
