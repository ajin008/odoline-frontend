// features/platform-tenants/components/showroom-detail-view.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { isAxiosError } from "axios";
import {
  Activity,
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpFromLine,
  Calendar,
  Car,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FileText,
  IndianRupee,
  KeyRound,
  Loader2,
  MapPin,
  Phone,
  Power,
  PowerOff,
  Upload,
  Users,
  X,
} from "lucide-react";
import { FormAlert, FormNotice } from "@/src/features/platform-auth/components/platform-auth-ui";
import {
  usePlatformTenantDetail,
  useReactivatePlatformTenant,
  useRecordPlatformTenantPayment,
  useResetPlatformTenantOwnerPin,
  useSuspendPlatformTenant,
} from "../hooks/use-platform-tenants";
import { DEFAULT_STANDARD_ANNUAL_INR } from "../schemas/platform-tenant-schemas";
import type {
  PlatformTenantDetail,
  PlatformTenantOwner,
  TenantPaymentMethod,
} from "../types/platform-tenant-types";

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none";

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 MB";
  const mb = bytes / (1024 * 1024);
  if (mb < 1) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${mb.toFixed(1)} MB`;
}

function formatKb(kb: number): string {
  if (!Number.isFinite(kb) || kb <= 0) return "0 MB";
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function formatDateIst(iso: string | null): string {
  if (!iso) return "Never";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function formatDateTimeIst(iso: string | null): string {
  if (!iso) return "Never";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

function getStatusBadge(tenant: PlatformTenantDetail): { label: string; className: string } {
  if (tenant.status === "suspended") {
    return {
      label: "Shut down",
      className: "border-danger/30 bg-danger-light text-danger",
    };
  }
  const endsAt = new Date(tenant.subscription_ends_at).getTime();
  const now = Date.now();
  if (endsAt < now) {
    return {
      label: "Expired (Still live)",
      className: "border-warning/30 bg-warning-light text-warning",
    };
  }
  const daysLeft = Math.ceil((endsAt - now) / (24 * 60 * 60 * 1000));
  if (daysLeft <= 7) {
    return {
      label: `Expiring in ${daysLeft}d`,
      className: "border-warning/30 bg-warning-light text-warning",
    };
  }
  return {
    label: "Active",
    className: "border-success/30 bg-success-light text-success",
  };
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError(error)) {
    const msg = (error.response?.data as { error?: { message?: string } } | undefined)?.error
      ?.message;
    if (msg) return msg;
  }
  return fallback;
}

function formatPaymentMethod(method: TenantPaymentMethod): string {
  if (method === "upi") return "UPI";
  if (method === "bank_transfer") return "Bank Transfer";
  if (method === "cash") return "Cash";
  return "Other";
}

function ModalFrame({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-float">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-extrabold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-inset hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ShowroomDetailView({ id }: { id: string }) {
  const { data, isLoading, isError } = usePlatformTenantDetail(id);
  const suspendMutation = useSuspendPlatformTenant(id);
  const reactivateMutation = useReactivatePlatformTenant(id);
  const paymentMutation = useRecordPlatformTenantPayment(id);
  const resetPinMutation = useResetPlatformTenantOwnerPin(id);

  const [banner, setBanner] = useState<string | null>(null);
  const [usageWindow, setUsageWindow] = useState<"today" | "last_30_days">("today");

  // Modal states
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState("Subscription expired");

  const [showReactivateModal, setShowReactivateModal] = useState(false);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(String(DEFAULT_STANDARD_ANNUAL_INR));
  const [paymentMethod, setPaymentMethod] = useState<TenantPaymentMethod>("upi");
  const [paymentRef, setPaymentRef] = useState("");
  const [paymentReactivate, setPaymentReactivate] = useState(true);

  const [pinTargetOwner, setPinTargetOwner] = useState<PlatformTenantOwner | null>(null);
  const [newPin, setNewPin] = useState("");
  const [showNewPin, setShowNewPin] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-line bg-card py-20 text-sm text-ink-muted">
        <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
        Loading showroom details…
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-4">
        <Link
          href="/platform/showrooms"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Showrooms
        </Link>
        <FormAlert>Could not load showroom details. The showroom may not exist.</FormAlert>
      </div>
    );
  }

  const {
    tenant,
    usage,
    server_usage: serverUsage,
    owners,
    payments,
    recent_logs: recentLogs,
  } = data;
  const activeServerStats =
    usageWindow === "today" ? serverUsage.today : serverUsage.last_30_days;
  const totalApiCalls = activeServerStats.api_reads + activeServerStats.api_writes;
  const recentDays = serverUsage.daily.slice(-14);
  const maxDailyCalls = Math.max(
    1,
    ...recentDays.map((d) => d.api_reads + d.api_writes)
  );
  const badge = getStatusBadge(tenant);
  const isSuspended = tenant.status === "suspended";
  const phones = [tenant.phone1, tenant.phone2, tenant.phone3].filter(Boolean).join(" · ");

  const handleConfirmSuspend = async () => {
    await suspendMutation.mutateAsync(suspendReason.trim() || "Subscription expired");
    setShowSuspendModal(false);
    setBanner(`Showroom "${tenant.name}" has been shut down. All logins and API requests are now blocked.`);
  };

  const handleConfirmReactivate = async () => {
    await reactivateMutation.mutateAsync();
    setShowReactivateModal(false);
    setBanner(`Showroom "${tenant.name}" has been reactivated.`);
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = Math.max(0, Math.round(Number(paymentAmount) || 0));
    await paymentMutation.mutateAsync({
      amount_inr: parsedAmount,
      payment_method: paymentMethod,
      reference_note: paymentRef.trim() || null,
      reactivate: paymentReactivate,
    });
    setShowPaymentModal(false);
    setPaymentRef("");
    setBanner(`Recorded ${formatInr(parsedAmount)} renewal and extended subscription by 1 year.`);
  };

  const handleConfirmPinReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinTargetOwner || !/^\d{6}$/.test(newPin)) return;
    await resetPinMutation.mutateAsync({ ownerId: pinTargetOwner.id, newPin });
    const ownerName = pinTargetOwner.name;
    setPinTargetOwner(null);
    setNewPin("");
    setShowNewPin(false);
    setBanner(`PIN updated for ${ownerName}. Their active sessions have been signed out.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/platform/showrooms"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Showrooms
        </Link>
      </div>

      {banner && <FormNotice>{banner}</FormNotice>}

      {/* 1. Header & Shutdown / Reactivate Control */}
      <section className="rounded-2xl border border-line bg-card p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
                {tenant.name}
              </h1>
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
              >
                {badge.label}
              </span>
            </div>

            <div className="font-mono text-xs text-ink-subtle">
              slug: {tenant.slug} · onboarded {formatDateIst(tenant.created_at)}
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
                {tenant.address}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                <Phone className="size-3.5 shrink-0 text-ink-subtle" aria-hidden="true" />
                {phones}
              </span>
            </div>

            {isSuspended && tenant.suspended_reason && (
              <p className="pt-1 text-xs font-medium text-danger">
                Shut down on {formatDateTimeIst(tenant.suspended_at)} — {tenant.suspended_reason}
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                setPaymentAmount(String(DEFAULT_STANDARD_ANNUAL_INR));
                setPaymentReactivate(true);
                paymentMutation.reset();
                setShowPaymentModal(true);
              }}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-cta px-4 text-sm font-semibold text-cta-ink shadow-bento transition-colors hover:bg-cta-hover"
            >
              <IndianRupee className="size-4" aria-hidden="true" />
              Renew / Upgrade
            </button>

            {isSuspended ? (
              <button
                type="button"
                onClick={() => {
                  reactivateMutation.reset();
                  setShowReactivateModal(true);
                }}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-success/30 bg-success-light px-4 text-sm font-semibold text-success transition-colors hover:opacity-90"
              >
                <Power className="size-4" aria-hidden="true" />
                Reactivate Showroom
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  suspendMutation.reset();
                  setSuspendReason("Subscription expired");
                  setShowSuspendModal(true);
                }}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-danger/30 bg-danger-light px-4 text-sm font-semibold text-danger transition-colors hover:opacity-90"
              >
                <PowerOff className="size-4" aria-hidden="true" />
                Shut Down
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Layer 1 Usage & Storage */}
      <section className="rounded-2xl border border-line bg-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
              Storage & Usage (Live)
            </div>
            <p className="mt-0.5 text-xs text-ink-muted">
              Last active: {formatDateTimeIst(tenant.last_active_at)}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-line bg-inset/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              Database Size
              <Database className="size-4 text-ink-subtle" aria-hidden="true" />
            </div>
            <div className="mt-2 font-heading text-2xl font-extrabold text-ink">
              {formatBytes(usage.db_size_bytes)}
            </div>
            <div className="mt-1 text-xs text-ink-subtle">PostgreSQL disk usage</div>
          </div>

          <div className="rounded-xl border border-line bg-inset/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              Uploaded Files
              <FileText className="size-4 text-ink-subtle" aria-hidden="true" />
            </div>
            <div className="mt-2 font-heading text-2xl font-extrabold text-ink">
              {formatKb(usage.documents_size_kb)}
            </div>
            <div className="mt-1 text-xs text-ink-subtle">
              {usage.documents_count} docs · {usage.photos_count} photos
            </div>
          </div>

          <div className="rounded-xl border border-line bg-inset/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              Team
              <Users className="size-4 text-ink-subtle" aria-hidden="true" />
            </div>
            <div className="mt-2 font-heading text-2xl font-extrabold text-ink">
              {usage.owners_count + usage.staff_active}
            </div>
            <div className="mt-1 text-xs text-ink-subtle">
              {usage.owners_count} owner{usage.owners_count === 1 ? "" : "s"} · {usage.staff_active}/{usage.staff_total} active staff
            </div>
          </div>

          <div className="rounded-xl border border-line bg-inset/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              Inventory & Sales
              <Car className="size-4 text-ink-subtle" aria-hidden="true" />
            </div>
            <div className="mt-2 font-heading text-2xl font-extrabold text-ink">
              {usage.cars_total} cars
            </div>
            <div className="mt-1 text-xs text-ink-subtle">
              {usage.cars_in_stock} in stock · {usage.cars_sold} sold · {usage.leads_total} leads · {usage.bookings_total} bookings
            </div>
          </div>
        </div>
      </section>

      {/* 2B. Layer 2 Server Activity (API Reads, Writes & Uploads) */}
      <section className="rounded-2xl border border-line bg-card p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
              Server Activity (API & Uploads)
            </div>
            <p className="mt-0.5 text-xs text-ink-muted">
              Per-showroom API reads, writes, and S3 uploads tracked in daily IST rollups.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Server usage window"
            className="inline-flex w-fit rounded-xl border border-line bg-inset p-1"
          >
            {(
              [
                { key: "today", label: "Today" },
                { key: "last_30_days", label: "Last 30 Days" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                role="tab"
                type="button"
                aria-selected={usageWindow === opt.key}
                onClick={() => setUsageWindow(opt.key)}
                className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  usageWindow === opt.key
                    ? "bg-card text-ink shadow-sm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-line bg-inset/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              Total API Calls
              <Activity className="size-4 text-ink-subtle" aria-hidden="true" />
            </div>
            <div className="mt-2 font-heading text-2xl font-extrabold text-ink">
              {totalApiCalls.toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-xs text-ink-subtle">
              {usageWindow === "today" ? "Requests today (IST)" : "Requests in last 30 days"}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-inset/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              API Reads
              <ArrowDownToLine className="size-4 text-ink-subtle" aria-hidden="true" />
            </div>
            <div className="mt-2 font-heading text-2xl font-extrabold text-ink">
              {activeServerStats.api_reads.toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-xs text-ink-subtle">GET requests</div>
          </div>

          <div className="rounded-xl border border-line bg-inset/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              API Writes
              <ArrowUpFromLine className="size-4 text-ink-subtle" aria-hidden="true" />
            </div>
            <div className="mt-2 font-heading text-2xl font-extrabold text-ink">
              {activeServerStats.api_writes.toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-xs text-ink-subtle">POST / PUT / PATCH / DELETE</div>
          </div>

          <div className="rounded-xl border border-line bg-inset/50 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              Uploads
              <Upload className="size-4 text-ink-subtle" aria-hidden="true" />
            </div>
            <div className="mt-2 font-heading text-2xl font-extrabold text-ink">
              {activeServerStats.uploads_count.toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-xs text-ink-subtle">
              {formatBytes(activeServerStats.upload_bytes)} uploaded to S3
            </div>
          </div>
        </div>

        {recentDays.length > 0 && (
          <div className="mt-5 border-t border-line pt-4">
            <div className="mb-2.5 flex items-center justify-between text-xs text-ink-subtle">
              <span>Daily API volume (last {recentDays.length} active day{recentDays.length === 1 ? "" : "s"})</span>
              <span className="font-mono">Peak: {maxDailyCalls.toLocaleString("en-IN")} calls/day</span>
            </div>
            <div className="flex h-16 items-end gap-1.5">
              {recentDays.map((day) => {
                const calls = day.api_reads + day.api_writes;
                const heightPct = Math.max(8, Math.round((calls / maxDailyCalls) * 100));
                return (
                  <div
                    key={day.date}
                    title={`${day.date}: ${calls} calls (${day.api_reads} reads, ${day.api_writes} writes, ${day.uploads_count} uploads)`}
                    className="group relative flex h-full flex-1 items-end"
                  >
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full rounded-t-md bg-cta/80 transition-colors group-hover:bg-cta"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 3. Billing & Partner Owners (2-col on desktop) */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Billing & Subscription */}
        <section className="rounded-2xl border border-line bg-card p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
              Billing & Subscription
            </div>
            <span className="rounded-lg border border-line bg-inset px-2.5 py-1 text-xs font-semibold text-ink">
              {tenant.plan === "standard" ? "Standard (Yearly)" : "Trial"}
            </span>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3 rounded-xl border border-line bg-inset/50 p-4 text-sm">
            <div>
              <div className="text-xs text-ink-subtle">Started</div>
              <div className="mt-0.5 font-semibold text-ink">
                {formatDateIst(tenant.subscription_starts_at)}
              </div>
            </div>
            <div>
              <div className="text-xs text-ink-subtle">Valid Until</div>
              <div className="mt-0.5 inline-flex items-center gap-1.5 font-semibold text-ink">
                <Calendar className="size-3.5 text-ink-subtle" aria-hidden="true" />
                {formatDateIst(tenant.subscription_ends_at)}
              </div>
            </div>
          </div>

          <div className="mb-2 text-xs font-semibold text-ink-muted">Payment History</div>
          {payments.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-xs text-ink-subtle">
              No payments recorded yet (Trial plan).
            </p>
          ) : (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                  <div>
                    <div className="font-semibold text-ink">
                      {formatInr(p.amount_inr)}{" "}
                      <span className="font-normal text-ink-muted">
                        · {formatPaymentMethod(p.payment_method)}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-ink-subtle">
                      {formatDateIst(p.period_starts_at)} → {formatDateIst(p.period_ends_at)}
                      {p.reference_note ? ` · ${p.reference_note}` : ""}
                    </div>
                  </div>
                  <div className="shrink-0 text-xs text-ink-muted">{formatDateIst(p.paid_at)}</div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Partner Owners & PIN Reset */}
        <section className="rounded-2xl border border-line bg-card p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
              Partner Owners ({owners.length}/5)
            </div>
          </div>

          <ul className="divide-y divide-line rounded-xl border border-line">
            {owners.map((owner) => (
              <li key={owner.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div>
                  <div className="font-semibold text-ink">{owner.name}</div>
                  <div className="mt-0.5 font-mono text-xs text-ink-muted">{owner.phone}</div>
                  <div className="mt-0.5 text-[11px] text-ink-subtle">
                    Last login: {formatDateTimeIst(owner.last_login_at)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    resetPinMutation.reset();
                    setNewPin("");
                    setShowNewPin(false);
                    setPinTargetOwner(owner);
                  }}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-inset px-3 text-xs font-semibold text-ink transition-colors hover:bg-canvas"
                >
                  <KeyRound className="size-3.5" aria-hidden="true" />
                  Reset PIN
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 4. Showroom Activity Log */}
      <section className="rounded-2xl border border-line bg-card p-6">
        <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
          Recent Activity
        </div>

        {recentLogs.length === 0 ? (
          <p className="text-xs text-ink-subtle">No activity logged yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {recentLogs.map((log) => (
              <li key={log.id} className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="text-ink">{log.summary}</div>
                <div className="shrink-0 font-mono text-xs text-ink-subtle">
                  {formatDateTimeIst(log.created_at)}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Modal: Shut Down Showroom */}
      {showSuspendModal && (
        <ModalFrame title="Shut Down Showroom" onClose={() => setShowSuspendModal(false)}>
          <div className="space-y-4">
            <p className="text-sm text-ink-muted">
              Shutting down <strong className="text-ink">{tenant.name}</strong> immediately blocks all logins and API calls with a &ldquo;Subscription expired&rdquo; screen. All showroom data stays safe in the database.
            </p>

            {suspendMutation.isError && (
              <FormAlert>{getErrorMessage(suspendMutation.error, "Failed to shut down showroom.")}</FormAlert>
            )}

            <div>
              <label htmlFor="suspend-reason" className="mb-1.5 block text-xs font-semibold text-ink-muted">
                Reason (shown to admin only)
              </label>
              <input
                id="suspend-reason"
                type="text"
                maxLength={255}
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowSuspendModal(false)}
                className="h-10 cursor-pointer rounded-xl border border-line bg-card px-4 text-sm font-semibold text-ink hover:bg-inset"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={suspendMutation.isPending}
                onClick={handleConfirmSuspend}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-danger px-4 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
              >
                {suspendMutation.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                Confirm Shut Down
              </button>
            </div>
          </div>
        </ModalFrame>
      )}

      {/* Modal: Reactivate Showroom */}
      {showReactivateModal && (
        <ModalFrame title="Reactivate Showroom" onClose={() => setShowReactivateModal(false)}>
          <div className="space-y-4">
            <p className="text-sm text-ink-muted">
              Restore full access for <strong className="text-ink">{tenant.name}</strong>? Owners and staff will be able to log in again immediately.
            </p>

            {reactivateMutation.isError && (
              <FormAlert>{getErrorMessage(reactivateMutation.error, "Failed to reactivate showroom.")}</FormAlert>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowReactivateModal(false)}
                className="h-10 cursor-pointer rounded-xl border border-line bg-card px-4 text-sm font-semibold text-ink hover:bg-inset"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={reactivateMutation.isPending}
                onClick={handleConfirmReactivate}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-cta px-4 text-sm font-semibold text-cta-ink hover:bg-cta-hover disabled:opacity-60"
              >
                {reactivateMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                )}
                Reactivate
              </button>
            </div>
          </div>
        </ModalFrame>
      )}

      {/* Modal: Record Payment & Renew (Yearly Standard) */}
      {showPaymentModal && (
        <ModalFrame title="Renew / Upgrade to Standard" onClose={() => setShowPaymentModal(false)}>
          <form onSubmit={handleConfirmPayment} className="space-y-4">
            <p className="text-xs text-ink-muted">
              Records a single annual payment and extends the showroom subscription by 1 year.
            </p>

            {paymentMutation.isError && (
              <FormAlert>{getErrorMessage(paymentMutation.error, "Failed to record payment.")}</FormAlert>
            )}

            <div>
              <label htmlFor="renew-amount" className="mb-1.5 block text-xs font-semibold text-ink-muted">
                Annual amount (₹) *
              </label>
              <input
                id="renew-amount"
                type="number"
                min={0}
                step={100}
                required
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className={`${INPUT_CLASS} font-mono`}
              />
            </div>

            <div>
              <label htmlFor="renew-method" className="mb-1.5 block text-xs font-semibold text-ink-muted">
                Payment method *
              </label>
              <select
                id="renew-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as TenantPaymentMethod)}
                className={INPUT_CLASS}
              >
                <option value="upi">UPI</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cash">Cash</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="renew-ref" className="mb-1.5 block text-xs font-semibold text-ink-muted">
                Reference / note (optional)
              </label>
              <input
                id="renew-ref"
                type="text"
                maxLength={255}
                placeholder="UTR / UPI ref / note"
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            {isSuspended && (
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={paymentReactivate}
                  onChange={(e) => setPaymentReactivate(e.target.checked)}
                  className="size-4 rounded border-line"
                />
                Automatically reactivate showroom after payment
              </label>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="h-10 cursor-pointer rounded-xl border border-line bg-card px-4 text-sm font-semibold text-ink hover:bg-inset"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={paymentMutation.isPending}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-cta px-4 text-sm font-semibold text-cta-ink hover:bg-cta-hover disabled:opacity-60"
              >
                {paymentMutation.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                Save & Renew (+1 yr)
              </button>
            </div>
          </form>
        </ModalFrame>
      )}

      {/* Modal: Reset Owner PIN */}
      {pinTargetOwner && (
        <ModalFrame
          title={`Reset PIN · ${pinTargetOwner.name}`}
          onClose={() => setPinTargetOwner(null)}
        >
          <form onSubmit={handleConfirmPinReset} className="space-y-4">
            <p className="text-xs text-ink-muted">
              Set a new 6-digit PIN for <strong className="text-ink">{pinTargetOwner.name}</strong> ({pinTargetOwner.phone}). Their active sessions will be signed out.
            </p>

            {resetPinMutation.isError && (
              <FormAlert>{getErrorMessage(resetPinMutation.error, "Failed to reset PIN.")}</FormAlert>
            )}

            <div>
              <label htmlFor="reset-owner-pin" className="mb-1.5 block text-xs font-semibold text-ink-muted">
                New 6-digit PIN *
              </label>
              <div className="relative">
                <input
                  id="reset-owner-pin"
                  type={showNewPin ? "text" : "password"}
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="••••••"
                  autoComplete="new-password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className={`${INPUT_CLASS} pr-10 font-mono tracking-widest`}
                />
                <button
                  type="button"
                  aria-label={showNewPin ? "Hide PIN" : "Show PIN"}
                  onClick={() => setShowNewPin((v) => !v)}
                  className="absolute inset-y-0 right-2.5 flex cursor-pointer items-center text-ink-subtle hover:text-ink"
                >
                  {showNewPin ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPinTargetOwner(null)}
                className="h-10 cursor-pointer rounded-xl border border-line bg-card px-4 text-sm font-semibold text-ink hover:bg-inset"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={resetPinMutation.isPending || !/^\d{6}$/.test(newPin)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-cta px-4 text-sm font-semibold text-cta-ink hover:bg-cta-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resetPinMutation.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                Update PIN
              </button>
            </div>
          </form>
        </ModalFrame>
      )}
    </div>
  );
}
