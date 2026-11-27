// features/platform-tenants/types/platform-tenant-types.ts
export type TenantPlan = "trial" | "standard";
export type TenantStatus = "provisioning" | "active" | "suspended" | "failed";
export type TenantPaymentMethod = "upi" | "bank_transfer" | "cash" | "other";
export type TenantTab = "active" | "expired" | "all";

export interface PlatformTenantItem {
  id: string;
  name: string;
  slug: string;
  primary_owner_name: string;
  primary_owner_phone: string;
  owner_names: string;
  status: TenantStatus;
  plan: TenantPlan;
  subscription_starts_at: string;
  subscription_ends_at: string;
  suspended_reason: string | null;
  last_active_at: string | null;
  created_at: string;
}

export interface ListTenantsResponse {
  items: PlatformTenantItem[];
  counts: {
    active: number;
    expired: number;
  };
}

export interface PlatformDashboardKpis {
  total_showrooms: number;
  active_showrooms: number;
  expired_or_shutdown: number;
  expiring_soon: number;
  active_subscription_revenue_inr: number;
}

export interface PlatformTenantDetail {
  id: string;
  name: string;
  slug: string;
  address: string;
  phone1: string;
  phone2: string | null;
  phone3: string | null;
  primary_owner_name: string;
  primary_owner_phone: string;
  status: TenantStatus;
  suspended_reason: string | null;
  suspended_at: string | null;
  plan: TenantPlan;
  subscription_starts_at: string;
  subscription_ends_at: string;
  last_active_at: string | null;
  created_at: string;
}

export interface PlatformTenantUsage {
  db_size_bytes: number;
  staff_active: number;
  staff_total: number;
  owners_count: number;
  cars_total: number;
  cars_in_stock: number;
  cars_sold: number;
  leads_total: number;
  bookings_total: number;
  documents_count: number;
  documents_size_kb: number;
  photos_count: number;
}

export interface PlatformTenantOwner {
  id: string;
  name: string;
  phone: string;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface PlatformTenantPayment {
  id: string;
  plan: TenantPlan;
  amount_inr: number;
  period_starts_at: string;
  period_ends_at: string;
  payment_method: TenantPaymentMethod;
  reference_note: string | null;
  paid_at: string;
}

export interface PlatformAuditLogItem {
  id: string;
  action: string;
  summary: string;
  created_at: string;
}

export interface PlatformServerUsageBucket {
  api_reads: number;
  api_writes: number;
  uploads_count: number;
  upload_bytes: number;
}

export interface PlatformServerUsageDaily extends PlatformServerUsageBucket {
  date: string;
}

export interface PlatformServerUsage {
  today: PlatformServerUsageBucket;
  last_30_days: PlatformServerUsageBucket;
  daily: PlatformServerUsageDaily[];
}

export interface PlatformTenantDetailResponse {
  tenant: PlatformTenantDetail;
  usage: PlatformTenantUsage;
  server_usage: PlatformServerUsage;
  owners: PlatformTenantOwner[];
  payments: PlatformTenantPayment[];
  recent_logs: PlatformAuditLogItem[];
}

export interface RecordPaymentRequest {
  amount_inr: number;
  payment_method: TenantPaymentMethod;
  reference_note: string | null;
  reactivate: boolean;
}

export interface CreateTenantRequest {
  name: string;
  slug: string;
  address: string;
  phone1: string;
  phone2?: string | null;
  phone3?: string | null;
  receipt_prefix: string;
  receipt_counter: number;
  default_margin: number;
  owners: Array<{
    name: string;
    phone: string;
    pin: string;
  }>;
  plan: TenantPlan;
  trial_days: number | null;
  payment: {
    amount_inr: number;
    payment_method: TenantPaymentMethod;
    reference_note: string | null;
  } | null;
}

export interface CreateTenantResponse {
  tenant: {
    id: string;
    name: string;
    slug: string;
    status: TenantStatus;
    plan: TenantPlan;
    primary_owner_name: string;
    primary_owner_phone: string;
    subscription_starts_at: string;
    subscription_ends_at: string;
    owners_count: number;
    created_at: string;
  };
}
