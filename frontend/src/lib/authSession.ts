export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: "CLIENT" | "HOST" | "ADMIN" | string;
  phone?: string | null;
  emailVerified?: boolean;
  phoneVerified?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

const ACCESS_KEY = "phyverr.accessToken";
const REFRESH_KEY = "phyverr.refreshToken";
const USER_KEY = "phyverr.user";
const PENDING_KEY = "phyverr.pendingRegistration";

export function saveAuthSession(user: AuthUser, tokens: AuthTokens) {
  sessionStorage.setItem(ACCESS_KEY, tokens.accessToken);
  sessionStorage.setItem(REFRESH_KEY, tokens.refreshToken);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  sessionStorage.removeItem(PENDING_KEY);
}

export function clearAuthSession() {
  sessionStorage.removeItem(ACCESS_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function getAccessToken() {
  return sessionStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
  return sessionStorage.getItem(REFRESH_KEY);
}

export function getStoredUser(): AuthUser | null {
  const raw = sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as AuthUser; } catch { return null; }
}

export function savePendingRegistration(email: string, phone: string) {
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ email, phone }));
}

export function getPendingRegistration(): { email: string; phone: string } | null {
  const raw = sessionStorage.getItem(PENDING_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as { email: string; phone: string }; } catch { return null; }
}
