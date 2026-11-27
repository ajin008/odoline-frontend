"use client";

import Link from "next/link";
import { FileText, Clock, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useDashboardStats } from "../hooks/use-dashboard-stats";

export function NeedsAttention() {
  const { data, isLoading, isError } = useDashboardStats();

  if (isError) return null;

  const docsPending = data?.attention?.docs_pending ?? 0;
  const agingOver60 = data?.attention?.aging_over_60 ?? 0;
  const totalAlerts = docsPending + agingOver60;

  const statusBadgeClass =
    totalAlerts === 0
      ? "bg-success-light text-success"
      : agingOver60 > 0
        ? "bg-danger-light text-danger"
        : "bg-warning-light text-warning";

  const statusBadgeLabel =
    totalAlerts === 0
      ? "All clear"
      : `${totalAlerts} ${totalAlerts === 1 ? "item" : "items"}`;

  return (
    <section
      aria-label="Needs attention"
      className="flex h-full w-full flex-col justify-between space-y-5 rounded-2xl border border-line bg-canvas p-5 select-none"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-heading text-[15px] font-bold tracking-tight text-ink">
              Needs attention
            </h2>
            <p className="text-xs text-ink-subtle">
              Paperwork and slow-moving stock
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass}`}
          >
            {statusBadgeLabel}
          </span>
        </div>

        {/* Actionable Rows */}
        <div className="space-y-2.5">
          {/* Row 1: Docs Pending */}
          <Link
            href="/owner/inventory?tab=in_stock"
            className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-card p-3.5 transition-colors hover:border-line-focus"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={[
                  "grid size-9 shrink-0 place-items-center rounded-xl",
                  docsPending > 0
                    ? "bg-warning-light text-warning"
                    : "bg-inset text-ink-muted",
                ].join(" ")}
              >
                <FileText className="size-4" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <span className="block truncate text-[13px] font-semibold text-ink">
                  Docs pending
                </span>
                <span className="block truncate text-[11px] text-ink-subtle">
                  Missing RC or NOC scans
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {isLoading ? (
                <div className="h-5 w-7 animate-pulse rounded-full bg-inset" />
              ) : (
                <span
                  className={[
                    "rounded-full px-2 py-0.5 font-mono text-xs font-bold tabular-nums",
                    docsPending > 0
                      ? "bg-warning-light text-warning"
                      : "bg-inset text-ink-muted",
                  ].join(" ")}
                >
                  {docsPending}
                </span>
              )}
              <ArrowUpRight className="size-4 text-ink-subtle transition-all duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
            </div>
          </Link>

          {/* Row 2: Aging > 60 Days */}
          <Link
            href="/owner/inventory?tab=in_stock"
            className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-card p-3.5 transition-colors hover:border-line-focus"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={[
                  "grid size-9 shrink-0 place-items-center rounded-xl",
                  agingOver60 > 0
                    ? "bg-danger-light text-danger"
                    : "bg-inset text-ink-muted",
                ].join(" ")}
              >
                <Clock className="size-4" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <span className="block truncate text-[13px] font-semibold text-ink">
                  Aging over 60 days
                </span>
                <span className="block truncate text-[11px] text-ink-subtle">
                  Sitting in stock &gt; 60 days
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {isLoading ? (
                <div className="h-5 w-7 animate-pulse rounded-full bg-inset" />
              ) : (
                <span
                  className={[
                    "rounded-full px-2 py-0.5 font-mono text-xs font-bold tabular-nums",
                    agingOver60 > 0
                      ? "bg-danger-light text-danger"
                      : "bg-inset text-ink-muted",
                  ].join(" ")}
                >
                  {agingOver60}
                </span>
              )}
              <ArrowUpRight className="size-4 text-ink-subtle transition-all duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
            </div>
          </Link>
        </div>
      </div>

      {/* Bottom Showroom Health Rail */}
      <div className="mt-auto space-y-2 rounded-xl border border-line bg-card p-3.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-ink-muted">
            <CheckCircle2
              className={`size-3.5 shrink-0 ${
                totalAlerts === 0 ? "text-success" : "text-warning"
              }`}
              strokeWidth={2}
            />
            Showroom health
          </span>
          <span className="font-mono text-[11px] font-semibold text-ink">
            {totalAlerts === 0 ? "All clear" : `${totalAlerts} pending`}
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-inset">
          <div
            className={[
              "h-full rounded-full transition-all duration-500",
              totalAlerts === 0
                ? "w-full bg-success"
                : totalAlerts < 3
                  ? "w-3/4 bg-warning"
                  : "w-1/2 bg-danger",
            ].join(" ")}
          />
        </div>
      </div>
    </section>
  );
}
