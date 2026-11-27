// features/platform-auth/components/platform-dashboard-home.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  IndianRupee,
  Plus,
  TriangleAlert,
} from "lucide-react";
import { usePlatformDashboard } from "@/src/features/platform-tenants/hooks/use-platform-tenants";
import { usePlatformMe } from "../hooks/use-platform-me";
import { FormAlert } from "./platform-auth-ui";
import { usePlatformNotice } from "./platform-notice-provider";

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function PlatformDashboardHome() {
  const { data: admin } = usePlatformMe();
  const { notice, clearNotice } = usePlatformNotice();
  const { data: kpis, isLoading, isError } = usePlatformDashboard();

  // Capture the one-time notice on first render, then clear it from context.
  const [oneTimeNotice] = useState(notice);

  useEffect(() => {
    if (oneTimeNotice) clearNotice();
  }, [oneTimeNotice, clearNotice]);

  const showroomCards = [
    {
      label: "Total Showrooms",
      value: kpis ? String(kpis.total_showrooms) : "—",
      hint: "All onboarded dealerships",
      icon: Building2,
      tone: "text-ink",
    },
    {
      label: "Active Showrooms",
      value: kpis ? String(kpis.active_showrooms) : "—",
      hint: "Live with valid plan",
      icon: CheckCircle2,
      tone: "text-success",
    },
    {
      label: "Expiring Soon",
      value: kpis ? String(kpis.expiring_soon) : "—",
      hint: "Ending within 7 days",
      icon: Clock,
      tone: kpis && kpis.expiring_soon > 0 ? "text-warning" : "text-ink",
    },
    {
      label: "Expired / Shutdown",
      value: kpis ? String(kpis.expired_or_shutdown) : "—",
      hint: "Expired or shut down",
      icon: AlertCircle,
      tone: kpis && kpis.expired_or_shutdown > 0 ? "text-danger" : "text-ink",
    },
  ] as const;

  return (
    <div className="space-y-8">
      {oneTimeNotice && (
        <p
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-warning/30 bg-warning-light px-4 py-3 text-sm font-medium text-ink"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
          {oneTimeNotice}
        </p>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
            Overview
          </div>
          <h1 className="font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
            Welcome, {admin?.name}
          </h1>
        </div>

        <Link
          href="/platform/showrooms/new"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-cta px-5 text-sm font-semibold text-cta-ink shadow-bento transition-colors hover:bg-cta-hover"
        >
          <Plus className="size-4" aria-hidden="true" />
          New Showroom
        </Link>
      </div>

      {isError && (
        <FormAlert>Could not load dashboard metrics. Please refresh and try again.</FormAlert>
      )}

      {/* Dedicated Active Subscription Revenue hero card (double-bezel design-system frame) */}
      <section aria-label="Active subscription revenue">
        <div className="rounded-[1.75rem] border border-line bg-inset p-1.5 shadow-bento sm:p-2">
          <div className="flex flex-col gap-6 rounded-[1.35rem] border border-line bg-card p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-line bg-inset px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                <IndianRupee className="size-3.5 text-accent" aria-hidden="true" />
                Active Subscription Revenue
              </div>

              <div className="mt-4 font-heading text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-none tracking-[-0.04em] text-ink">
                {isLoading ? (
                  <span className="inline-block h-12 w-48 animate-pulse rounded-xl bg-inset" />
                ) : (
                  formatInr(kpis?.active_subscription_revenue_inr ?? 0)
                )}
              </div>

              <p className="mt-2.5 text-sm text-ink-muted">
                Total annual subscription value collected across currently active showrooms.
              </p>
            </div>

            <Link
              href="/platform/showrooms"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-line bg-inset px-4 text-xs font-semibold text-ink transition-colors hover:bg-canvas"
            >
              View Showrooms
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Balanced 4-card showroom count strip */}
      <section aria-label="Showroom counts" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {showroomCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href="/platform/showrooms"
              className="group rounded-2xl border border-line bg-card p-5 transition-colors hover:bg-inset/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink-muted">{card.label}</span>
                <Icon className="size-4 text-ink-subtle transition-colors group-hover:text-ink" aria-hidden="true" />
              </div>

              <div className={`mt-3 font-heading text-3xl font-extrabold tracking-[-0.03em] ${card.tone}`}>
                {isLoading ? (
                  <span className="inline-block h-8 w-16 animate-pulse rounded-lg bg-inset" />
                ) : (
                  card.value
                )}
              </div>

              <p className="mt-1.5 text-xs text-ink-subtle">{card.hint}</p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
