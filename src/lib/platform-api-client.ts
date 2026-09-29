// src/lib/platform-api-client.ts
// The axios instance for the PLATFORM-ADMIN API (<backend origin>/platform).
// Completely separate from the tenant `apiClient` (src/lib/api-client.ts):
// own baseURL, own interceptors, own refresh state. Neither client ever
// handles the other's requests.
import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { env } from "../utils/env";
import { endpoints } from "./endpoints";

export const platformApiClient = axios.create({
  baseURL: env.platformApiUrl,
  withCredentials: true, // platform_at / platform_rt httpOnly cookies
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

type PlatformRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _sentAt?: number;
};

const PLATFORM_LOGIN_PATH = "/platform/login";
const REFRESH_LOCK_NAME = "odoline-platform-refresh";

/**
 * 401s from these mean "wrong credentials / bad ticket / no session", never
 * "access token expired" — refreshing would be pointless or loop.
 */
function isAuthFlowRequest(url: string | undefined): boolean {
  if (!url) return false;
  const a = endpoints.platform.auth;
  return (
    url === a.login ||
    url === a.refresh ||
    url === a.logout ||
    url.startsWith("/auth/totp/")
  );
}

/* ------------------------------------------------------------------
 * Single-flight refresh
 *
 * The backend treats two concurrent refreshes with the same token as theft
 * and revokes EVERY session (doc/admin/Adminlogin.MD, rule 8.7). So:
 *  1. In this tab, all 401'd requests share ONE in-flight promise.
 *  2. Across tabs, the refresh runs inside a Web Lock, so tabs refresh one
 *     at a time. The refresh cookie is shared by all tabs, so a tab that
 *     waited sends the already-rotated (new) cookie — not a reused one.
 *  3. A request that was SENT before the last successful refresh finished
 *     (its 401 is stale) is just retried — no second rotation.
 * ------------------------------------------------------------------ */
let refreshInFlight: Promise<void> | null = null;
let lastRefreshAt = 0;

async function doRefresh(): Promise<void> {
  // Bypasses our own interceptor's refresh logic (isAuthFlowRequest).
  await platformApiClient.post(endpoints.platform.auth.refresh);
  lastRefreshAt = Date.now();
}

function refreshSession(): Promise<void> {
  if (!refreshInFlight) {
    const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
    const run = locks ? locks.request(REFRESH_LOCK_NAME, doRefresh) : doRefresh();
    refreshInFlight = Promise.resolve(run).finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

function onRefreshFailed() {
  // Do NOT touch the React Query cache here: the query that triggered this
  // refresh is still in flight, and removing it cancels that fetch silently —
  // its observer would sit in "pending" forever (a stuck spinner on
  // /platform/login). The rejection below reaches the query as a normal error,
  // and the full-page redirect clears memory anyway.

  // Back to the PLATFORM login (never the tenant /login). Don't redirect
  // while already on a login screen — that would wipe the flow in memory.
  if (typeof window !== "undefined" && !window.location.pathname.startsWith(PLATFORM_LOGIN_PATH)) {
    window.location.assign(PLATFORM_LOGIN_PATH);
  }
}

platformApiClient.interceptors.request.use((config: PlatformRequestConfig) => {
  config._sentAt = Date.now();
  return config;
});

platformApiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as PlatformRequestConfig | undefined;

    // Network error / no response → nothing to refresh
    if (!original || !error.response) return Promise.reject(error);

    if (error.response.status !== 401 || isAuthFlowRequest(original.url) || original._retry) {
      return Promise.reject(error);
    }
    original._retry = true; // retry at most ONCE

    // Stale 401: a refresh already completed after this request was sent.
    if (original._sentAt !== undefined && lastRefreshAt > original._sentAt) {
      return platformApiClient(original);
    }

    try {
      await refreshSession();
    } catch (refreshError) {
      onRefreshFailed();
      return Promise.reject(refreshError);
    }
    return platformApiClient(original);
  }
);
