// features/platform-tenants/components/showrooms-directory.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDebounce } from "use-debounce";
import { Building2, ChevronRight, Loader2, Plus, Search } from "lucide-react";
import { FormAlert } from "@/src/features/platform-auth/components/platform-auth-ui";
import { usePlatformTenants } from "../hooks/use-platform-tenants";
import type { PlatformTenantItem, TenantTab } from "../types/platform-tenant-types";

function formatDateIst(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function getStatusBadge(tenant: PlatformTenantItem): { label: string; className: string } {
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

export function ShowroomsDirectory() {
  const router = useRouter();
  const [tab, setTab] = useState<TenantTab>("active");
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search.trim(), 250);

  const { data, isLoading, isError } = usePlatformTenants({
    tab,
    search: debouncedSearch || undefined,
  });

  const counts = data?.counts ?? { active: 0, expired: 0 };
  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
            Showrooms
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Onboarded dealerships, plans, and subscription status.
          </p>
        </div>

        <Link
          href="/platform/showrooms/new"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-cta px-5 text-sm font-semibold text-cta-ink shadow-bento transition-colors hover:bg-cta-hover"
        >
          <Plus className="size-4" aria-hidden="true" />
          New Showroom
        </Link>
      </div>

      {/* Subtabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Showroom status"
          className="inline-flex w-fit rounded-xl border border-line bg-inset p-1"
        >
          {(
            [
              { key: "active", label: "Active", count: counts.active },
              { key: "expired", label: "Expired", count: counts.expired },
            ] as const
          ).map((item) => {
            const selected = tab === item.key;
            return (
              <button
                key={item.key}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setTab(item.key)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  selected
                    ? "bg-card text-ink shadow-sm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {item.label}
                <span className="rounded-full bg-inset px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-subtle"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search showroom or owner…"
            aria-label="Search showrooms by showroom name or owner name"
            className="h-10 w-full rounded-xl border border-line bg-card pr-3.5 pl-10 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      {isError && (
        <FormAlert>Could not load showrooms. Please refresh and try again.</FormAlert>
      )}

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center rounded-2xl border border-line bg-card py-16 text-sm text-ink-muted">
          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
          Loading showrooms…
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-line bg-card px-6 py-14 text-center">
          <Building2 className="mx-auto size-8 text-ink-subtle" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-ink">
            {debouncedSearch
              ? `No ${tab} showrooms matching "${debouncedSearch}"`
              : `No ${tab} showrooms yet`}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {tab === "active" && !debouncedSearch
              ? "Onboard your first showroom to get started."
              : "Try switching tabs or clearing your search."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-inset/50 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                  <th className="px-5 py-3.5 font-medium">Showroom</th>
                  <th className="px-5 py-3.5 font-medium">Owners</th>
                  <th className="px-5 py-3.5 font-medium">Plan</th>
                  <th className="px-5 py-3.5 font-medium">Valid Until</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="w-10 px-3 py-3.5" aria-label="Open" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((tenant) => {
                  const badge = getStatusBadge(tenant);
                  return (
                    <tr
                      key={tenant.id}
                      onClick={() => router.push(`/platform/showrooms/${tenant.id}`)}
                      className="cursor-pointer transition-colors hover:bg-inset/40"
                    >
                      <td className="px-5 py-4">
                        <Link
                          href={`/platform/showrooms/${tenant.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="font-semibold text-ink hover:underline"
                        >
                          {tenant.name}
                        </Link>
                        <div className="mt-0.5 font-mono text-xs text-ink-subtle">
                          {tenant.slug}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-medium text-ink">{tenant.owner_names}</div>
                        <div className="mt-0.5 font-mono text-xs text-ink-muted">
                          {tenant.primary_owner_phone}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-lg border border-line bg-inset px-2.5 py-1 text-xs font-semibold capitalize text-ink">
                          {tenant.plan === "standard" ? "Standard (Yearly)" : "Trial"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-ink-muted">
                        {formatDateIst(tenant.subscription_ends_at)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-3 py-4 text-ink-subtle">
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
