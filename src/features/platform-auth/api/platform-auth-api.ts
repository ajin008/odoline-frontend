// features/platform-auth/api/platform-auth-api.ts
// Uses platformApiClient ONLY — never the tenant apiClient.
import { platformApiClient } from "@/src/lib/platform-api-client";
import { endpoints } from "@/src/lib/endpoints";
import type {
  PlatformAdmin,
  PlatformLoginPayload,
  PlatformLoginResponse,
  TotpConfirmPayload,
  TotpConfirmResponse,
  TotpSetupResponse,
  TotpVerifyPayload,
  TotpVerifyResponse,
} from "../types/platform-auth-types";

const auth = endpoints.platform.auth;

export const platformAuthApi = {
  async login(payload: PlatformLoginPayload): Promise<PlatformLoginResponse> {
    const res = await platformApiClient.post(auth.login, payload);
    return res.data.data;
  },

  async totpSetup(ticket: string): Promise<TotpSetupResponse> {
    const res = await platformApiClient.post(auth.totpSetup, { ticket });
    return res.data.data;
  },

  async totpConfirm(payload: TotpConfirmPayload): Promise<TotpConfirmResponse> {
    const res = await platformApiClient.post(auth.totpConfirm, payload);
    return res.data.data;
  },

  async totpVerify(payload: TotpVerifyPayload): Promise<TotpVerifyResponse> {
    const res = await platformApiClient.post(auth.totpVerify, payload);
    return res.data.data;
  },

  async me(): Promise<PlatformAdmin> {
    const res = await platformApiClient.get(auth.me);
    return res.data.data.admin;
  },

  async logout(): Promise<void> {
    await platformApiClient.post(auth.logout);
  },
};
