import { api } from "../lib/api";
import type { ApiEnvelope } from "../types/service";

export interface ProviderProfile {
  id: string;
  displayName: string;
  title?: string | null;
  bio?: string | null;
  gender?: string | null;
  providerStatus?: string;
  kycStatus?: string;
}

export interface ProviderProfileInput {
  displayName: string;
  title: string;
  bio: string;
  gender?: string;
}

export async function fetchProviderProfile() {
  const response = await api.get<ApiEnvelope<ProviderProfile>>("/service-providers/profile");
  return response.data.data;
}

export async function createProviderProfile(input: ProviderProfileInput) {
  const response = await api.post<ApiEnvelope<ProviderProfile>>("/service-providers/profile", input);
  return response.data.data;
}

export async function updateProviderProfile(input: Partial<ProviderProfileInput>) {
  const response = await api.patch<ApiEnvelope<ProviderProfile>>("/service-providers/profile", input);
  return response.data.data;
}

export async function fetchProviderDashboard() {
  const response = await api.get<ApiEnvelope<ProviderProfile>>("/service-providers/dashboard");
  return response.data.data;
}
