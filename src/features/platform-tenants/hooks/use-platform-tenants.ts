// features/platform-tenants/hooks/use-platform-tenants.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/src/lib/query-keys";
import {
  createPlatformTenant,
  getPlatformDashboard,
  getPlatformTenantDetail,
  listPlatformTenants,
  reactivatePlatformTenant,
  recordPlatformTenantPayment,
  resetPlatformTenantOwnerPin,
  suspendPlatformTenant,
} from "../api/platform-tenants-api";
import type {
  CreateTenantRequest,
  RecordPaymentRequest,
  TenantTab,
} from "../types/platform-tenant-types";

export function usePlatformDashboard() {
  return useQuery({
    queryKey: queryKeys.platform.dashboard,
    queryFn: getPlatformDashboard,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
}

export function usePlatformTenants(params: { tab: TenantTab; search?: string }) {
  return useQuery({
    queryKey: queryKeys.platform.tenants.list(params),
    queryFn: () => listPlatformTenants(params),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
}

export function usePlatformTenantDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.platform.tenants.detail(id),
    queryFn: () => getPlatformTenantDetail(id),
    staleTime: 15_000,
    refetchOnWindowFocus: false,
  });
}

/**
 * Onboards a new showroom. `gcTime: 0` keeps initial owner PINs out of the
 * React Query cache (separation & security rule).
 */
export function useCreatePlatformTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTenantRequest) => createPlatformTenant(payload),
    gcTime: 0,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.tenants.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.dashboard });
    },
  });
}

export function useSuspendPlatformTenant(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reason: string | null) => suspendPlatformTenant(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.tenants.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.tenants.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.dashboard });
    },
  });
}

export function useReactivatePlatformTenant(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => reactivatePlatformTenant(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.tenants.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.tenants.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.dashboard });
    },
  });
}

export function useRecordPlatformTenantPayment(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RecordPaymentRequest) => recordPlatformTenantPayment(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.tenants.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.tenants.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.dashboard });
    },
  });
}

/** `gcTime: 0` keeps the new owner PIN out of React Query cache. */
export function useResetPlatformTenantOwnerPin(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ownerId, newPin }: { ownerId: string; newPin: string }) =>
      resetPlatformTenantOwnerPin(id, ownerId, newPin),
    gcTime: 0,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.platform.tenants.detail(id) });
    },
  });
}
