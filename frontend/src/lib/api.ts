import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

// Auth integration will be added against the existing backend contract.
// Keep token storage and refresh behavior aligned with the current auth implementation.
export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; error?: string } | undefined;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (error.code === "ECONNABORTED") return "The request took too long. Please try again.";
    if (!error.response) return "We could not reach PHYVERR. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}
