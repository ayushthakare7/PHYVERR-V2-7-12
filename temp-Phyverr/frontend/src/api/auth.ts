import { api } from "../lib/api";
import type { ApiEnvelope } from "../types/service";
import type { AuthTokens, AuthUser } from "../lib/authSession";

interface AuthResult {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export async function loginRequest(identifier: string, password: string) {
  const response = await api.post<ApiEnvelope<AuthResult>>("/auth/login", { identifier, password });
  return response.data.data;
}

export async function registerRequest(input: {
  username: string;
  email: string;
  phone: string;
  password: string;
}) {
  const response = await api.post<ApiEnvelope<{ emailVerificationRequired: boolean }>>("/auth/register", {
    ...input,
    role: "CLIENT",
  });
  return response.data;
}

export async function verifyEmailRequest(email: string, otp: string) {
  const response = await api.post<ApiEnvelope<{
    user: AuthUser;
    emailVerified: boolean;
    phoneVerified: boolean;
    phoneVerificationRequired: boolean;
  }>>("/auth/verify-email", { email, otp });
  return response.data.data;
}

export async function verifyPhoneRequest(phone: string, otp: string) {
  const response = await api.post<ApiEnvelope<{
    user: AuthUser;
    emailVerified: boolean;
    phoneVerified: boolean;
    verificationComplete: boolean;
    tokens: AuthTokens;
  }>>("/auth/verify-phone", { phone, otp });
  return response.data.data;
}

export async function resendEmailOtpRequest(email: string) {
  const response = await api.post<ApiEnvelope<{ sent: boolean }>>("/auth/resend-otp", { email });
  return response.data;
}

export async function logoutRequest(refreshToken: string) {
  const response = await api.post<ApiEnvelope<{ loggedOut: boolean }>>("/auth/logout", { refreshToken });
  return response.data;
}

export async function getCurrentUserRequest() {
  // The existing backend returns { data: { user: ... } } for /auth/me.
  const response = await api.get<ApiEnvelope<{ user: AuthUser }>>("/auth/me");
  return response.data.data.user;
}
