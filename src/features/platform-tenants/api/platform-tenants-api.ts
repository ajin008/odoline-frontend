// features/platform-tenants/api/platform-tenants-api.ts
// Uses platformApiClient ONLY — never mix with tenant apiClient.
import { platformApiClient } from "@/src/lib/platform-api-client";
import { endpoints } from "@/src/lib/endpoints";
import type {
  CreateTenantRequest,
  CreateTenantResponse,
  ListTenantsResponse,
  PlatformDashboardKpis,
  PlatformTenantDetailResponse,
  RecordPaymentRequest,
  TenantTab,
} from "../types/platform-tenant-types";

export async function getPlatformDashboard(): Promise<PlatformDashboardKpis> {
  const { data } = await platformApiClient.get<{ data: PlatformDashboardKpis }>(
    endpoints.platform.dashboard
  );
  return data.data;
}

export async function listPlatformTenants(params: {
  tab: TenantTab;
  search?: string;
}): Promise<ListTenantsResponse> {
  const { data } = await platformApiClient.get<{ data: ListTenantsResponse }>(
    endpoints.platform.tenants.list,
    {
      params: {
        tab: params.tab,
        ...(params.search ? { search: params.search } : {}),
      },
    }
  );
  return data.data;
}

export async function createPlatformTenant(
  payload: CreateTenantRequest
): Promise<CreateTenantResponse> {
  const { data } = await platformApiClient.post<{ data: CreateTenantResponse }>(
    endpoints.platform.tenants.create,
    payload,
    { timeout: 60000 } // DB creation + migrations can take several seconds
  );
  return data.data;
}

export async function getPlatformTenantDetail(
  id: string
): Promise<PlatformTenantDetailResponse> {
  const { data } = await platformApiClient.get<{ data: PlatformTenantDetailResponse }>(
    endpoints.platform.tenants.detail(id)
  );
  return data.data;
}

export async function suspendPlatformTenant(
  id: string,
  reason: string | null
): Promise<void> {
  await platformApiClient.post(endpoints.platform.tenants.suspend(id), { reason });
}

export async function reactivatePlatformTenant(id: string): Promise<void> {
  await platformApiClient.post(endpoints.platform.tenants.reactivate(id));
}

export async function recordPlatformTenantPayment(
  id: string,
  payload: RecordPaymentRequest
): Promise<void> {
  await platformApiClient.post(endpoints.platform.tenants.payments(id), payload);
}

export async function resetPlatformTenantOwnerPin(
  id: string,
  ownerId: string,
  newPin: string
): Promise<void> {
  await platformApiClient.post(endpoints.platform.tenants.resetOwnerPin(id, ownerId), {
    new_pin: newPin,
  });
}
