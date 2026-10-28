import axios, { type InternalAxiosRequestConfig } from "axios";
import { clearAuthSession, getAccessToken, getRefreshToken } from "./authSession";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
const baseURL = API_BASE_URL;

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _phyverrRetried?: boolean;
}

export const api = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshInFlight: Promise<string | null> | null = null;

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || !error.config || !error.response) {
      return Promise.reject(error);
    }

    const config = error.config as RetriableRequestConfig;
    const url = config.url || "";
    const isAuthFlow = /\/auth\/(login|register|verify-email|verify-phone|resend-otp|refresh|logout|forgot-password|reset-password)/.test(url);

    if (error.response.status !== 401 || config._phyverrRetried || isAuthFlow) {
      return Promise.reject(error);
    }

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearAuthSession();
      return Promise.reject(error);
    }

    config._phyverrRetried = true;

    try {
      if (!refreshInFlight) {
        refreshInFlight = axios.post(
          `${baseURL}/auth/refresh`,
          { refreshToken },
          { headers: { "Content-Type": "application/json" }, timeout: 15_000 },
        ).then((response) => {
          const result = response.data?.data as { accessToken?: string; refreshToken?: string } | undefined;
          if (!result?.accessToken || !result.refreshToken) throw new Error("Invalid token refresh response");
          sessionStorage.setItem("phyverr.accessToken", result.accessToken);
          sessionStorage.setItem("phyverr.refreshToken", result.refreshToken);
          return result.accessToken;
        }).catch(() => {
          clearAuthSession();
          return null;
        }).finally(() => {
          refreshInFlight = null;
        });
      }

      const newAccessToken = await refreshInFlight;
      if (!newAccessToken) return Promise.reject(error);

      config.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(config);
    } catch {
      clearAuthSession();
      return Promise.reject(error);
    }
  },
);

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; error?: string } | undefined;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (error.code === "ECONNABORTED") return "The request took too long. Please try again.";
    if (!error.response) return `We could not reach PHYVERR at ${baseURL}. Check the API URL and that the backend is running.`;
  }
  return "Something went wrong. Please try again.";
}
