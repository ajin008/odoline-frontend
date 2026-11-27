"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Snowflake,
  Flame,
  FolderOpen,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { useCroAtRisk } from "../hooks/use-cro-at-risk";
import { ClockInWidget } from "@/src/features/attendance/components/clock-in-widget";

export function CroDashboard() {
  const { data, isLoading, isError, refetch, isRefetching } = useCroAtRisk();

  const overdueCount = data?.overdue_followups ?? 0;
  const coldCount = data?.going_cold ?? 0;
  const hotNoFuCount = data?.hot_no_followup ?? 0;
  const totalActiveCount = data?.total_active ?? 0;

  const totalAtRisk = overdueCount + coldCount + hotNoFuCount;

  return (
    <div className="w-full space-y-6 font-sans select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="min-w-0 space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-light px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
            <ShieldCheck className="size-3 shrink-0" strokeWidth={2.25} />
            <span>Follow-up overview</span>
          </span>
          <h1 className="truncate font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
            Leads needing attention
          </h1>
          <p className="text-xs text-ink-muted">
            Monitor overdue and unattended leads across all salespeople so no customer is missed.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isLoading || isRefetching}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink active:scale-95 disabled:opacity-50"
          aria-label="Refresh status"
        >
          <RefreshCw
            className={`size-3.5 ${isRefetching ? "animate-spin text-accent" : ""}`}
          />
          <span className="hidden sm:inline">
            {isRefetching ? "Refreshing…" : "Refresh"}
          </span>
        </button>
      </div>

      {/* Main 2:1 Workspace Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left Column: 2x2 At-Risk Matrix */}
        <div className="space-y-5 lg:col-span-2">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-3.5 animate-pulse sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-36 rounded-2xl border border-line bg-canvas p-5 space-y-3"
                >
                  <div className="h-3 w-24 rounded bg-inset" />
                  <div className="h-8 w-14 rounded bg-inset" />
                  <div className="h-3 w-32 rounded bg-inset" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="space-y-3 rounded-2xl border border-danger/25 bg-danger-light p-5 text-danger">
              <div className="flex items-center gap-2 text-sm font-bold">
                <AlertCircle className="size-4.5 shrink-0" />
                <span>Failed to load lead status</span>
              </div>
              <p className="text-xs text-ink-muted">
                Could not load follow-up metrics. Check your connection and try again.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-danger px-4 py-1.5 text-xs font-semibold text-inverse transition-opacity hover:opacity-90 active:scale-95"
              >
                <RefreshCw className="size-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {/* Overdue Follow-ups */}
                <Link
                  href="/staff/follow-ups?bucket=overdue"
                  className={[
                    "group flex min-h-[148px] flex-col justify-between rounded-2xl border p-5 transition-all active:scale-[0.98]",
                    overdueCount > 0
                      ? "border-danger/25 bg-danger-light hover:border-danger/45"
                      : "border-line bg-canvas hover:border-ink/25",
                  ].join(" ")}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={[
                        "font-mono text-[10px] font-semibold uppercase tracking-[0.14em]",
                        overdueCount > 0 ? "text-danger" : "text-ink-subtle",
                      ].join(" ")}
                    >
                      Overdue
                    </span>
                    <span
                      className={[
                        "grid size-8 shrink-0 place-items-center rounded-xl",
                        overdueCount > 0
                          ? "bg-danger/15 text-danger"
                          : "border border-line bg-card text-ink-subtle",
                      ].join(" ")}
                    >
                      <AlertTriangle className="size-4" strokeWidth={2} />
                    </span>
                  </div>

                  <div className="my-2">
                    <span
                      className={[
                        "block font-heading text-3xl font-extrabold leading-none tracking-tight tabular-nums",
                        overdueCount > 0 ? "text-danger" : "text-ink",
                      ].join(" ")}
                    >
                      {overdueCount}
                    </span>
                    <p className="mt-1.5 text-xs text-ink-muted">
                      Follow-ups missed today or earlier
                    </p>
                  </div>

                  <div
                    className={[
                      "flex items-center justify-between border-t pt-2.5 text-xs font-semibold transition-transform group-hover:translate-x-0.5",
                      overdueCount > 0
                        ? "border-danger/15 text-danger"
                        : "border-line text-ink-muted group-hover:text-ink",
                    ].join(" ")}
                  >
                    <span>View overdue</span>
                    <ArrowRight className="size-3.5 shrink-0" />
                  </div>
                </Link>

                {/* Going Cold (14+ Days) */}
                <Link
                  href="/staff/leads?status=active"
                  className="group flex min-h-[148px] flex-col justify-between rounded-2xl border border-warning/25 bg-warning-light p-5 transition-all hover:border-warning/45 active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-warning">
                      Going cold (14d+)
                    </span>
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-warning/15 text-warning">
                      <Snowflake className="size-4" strokeWidth={2} />
                    </span>
                  </div>

                  <div className="my-2">
                    <span className="block font-heading text-3xl font-extrabold leading-none tracking-tight text-ink tabular-nums">
                      {coldCount}
                    </span>
                    <p className="mt-1.5 text-xs text-ink-muted">
                      No calls logged in 14+ days
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-warning/20 pt-2.5 text-xs font-semibold text-warning transition-transform group-hover:translate-x-0.5">
                    <span>View active leads</span>
                    <ArrowRight className="size-3.5 shrink-0" />
                  </div>
                </Link>

                {/* Hot Leads w/ No Follow-up */}
                <Link
                  href="/staff/leads?status=active&priority=hot"
                  className="group flex min-h-[148px] flex-col justify-between rounded-2xl border border-accent/20 bg-accent-light p-5 transition-all hover:border-accent/40 active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                      Hot · no follow-up
                    </span>
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
                      <Flame className="size-4" strokeWidth={2} />
                    </span>
                  </div>

                  <div className="my-2">
                    <span className="block font-heading text-3xl font-extrabold leading-none tracking-tight text-ink tabular-nums">
                      {hotNoFuCount}
                    </span>
                    <p className="mt-1.5 text-xs text-ink-muted">
                      Hot leads with no next date scheduled
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-accent/15 pt-2.5 text-xs font-semibold text-accent transition-transform group-hover:translate-x-0.5">
                    <span>View hot leads</span>
                    <ArrowRight className="size-3.5 shrink-0" />
                  </div>
                </Link>

                {/* Active Leads */}
                <Link
                  href="/staff/leads?status=active"
                  className="group flex min-h-[148px] flex-col justify-between rounded-2xl border border-line bg-canvas p-5 transition-all hover:border-ink/25 active:scale-[0.98]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                      Active leads
                    </span>
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-line bg-card text-ink-muted transition-colors group-hover:text-ink">
                      <FolderOpen className="size-4" strokeWidth={1.75} />
                    </span>
                  </div>

                  <div className="my-2">
                    <span className="block font-heading text-3xl font-extrabold leading-none tracking-tight text-ink tabular-nums">
                      {totalActiveCount}
                    </span>
                    <p className="mt-1.5 text-xs text-ink-muted">
                      All active showroom leads
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-line pt-2.5 text-xs font-semibold text-ink-muted transition-all group-hover:translate-x-0.5 group-hover:text-ink">
                    <span>View all leads</span>
                    <ArrowRight className="size-3.5 shrink-0" />
                  </div>
                </Link>
              </div>

              {/* Zero At-Risk Celebration Banner */}
              {totalAtRisk === 0 && (
                <div className="flex items-center gap-3.5 rounded-2xl border border-success/25 bg-success-light p-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-success text-inverse">
                    <CheckCircle2 className="size-4.5" strokeWidth={2.25} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-heading text-sm font-bold text-ink">
                      All leads are up to date
                    </h3>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Every active lead across the team has a recent follow-up logged.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Shift Attendance */}
        <div className="lg:col-span-1">
          <ClockInWidget />
        </div>
      </div>
    </div>
  );
}
