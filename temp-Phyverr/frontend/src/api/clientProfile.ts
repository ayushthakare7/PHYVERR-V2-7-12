import { api } from "../lib/api";
import type { ApiEnvelope } from "../types/service";

export interface ClientProfile {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  profileImage?: string | null;
  bio?: string | null;
  gender?: "MALE" | "FEMALE" | "OTHER" | "PREFER_NOT_TO_SAY";
  city?: string | null;
  state?: string | null;
  country?: string | null;
}

export interface ClientLocationInput {
  locationName?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode?: string;
  country: string;
}

export async function fetchClientProfile() {
  const response = await api.get<ApiEnvelope<{ profile: ClientProfile }>>("/client-profile");
  return response.data.data.profile;
}

export async function createClientProfile(input: {
  firstName: string;
  lastName?: string;
  gender?: ClientProfile["gender"];
}) {
  const response = await api.post<ApiEnvelope<{ profile: ClientProfile }>>("/client-profile", input);
  return response.data.data.profile;
}

export async function fetchClientLocation() {
  const response = await api.get<ApiEnvelope<{ location: ClientLocationInput & {
    id: string;
    latitude: string | number;
    longitude: string | number;
  } }>>("/client-profile/location");
  return response.data.data.location;
}

export async function saveClientLocation(input: ClientLocationInput) {
  const response = await api.put<ApiEnvelope<{ location: ClientLocationInput }>>("/client-profile/location", input);
  return response.data.data.location;
}
