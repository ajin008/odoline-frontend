/* eslint-disable security/detect-object-injection */
"use client";

import { Calendar, BarChart3, AlertCircle, RefreshCw } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import type {
  PerformancePeriod,
  PerformanceTotals,
  PerformanceTrendData,
  TrendBucket,
} from "../types/performance-types";

/** Shared period-filter options — matches the CRM owner dashboard. */
export const PERIOD_OPTIONS = [
  { key: "this_month", label: "This month" },
  { key: "last_month", label: "Last month" },
  { key: "last_3_months", label: "Last 3 months" },
  { key: "this_year", label: "This year" },
  { key: "all_time", label: "All time" },
] as const;

export type PeriodKey = (typeof PERIOD_OPTIONS)[number]["key"];

export const SERIES_COLORS = {
  enquiries: "var(--ink-primary)",
  bookings: "var(--brand-accent)",
  deliveries: "var(--state-success)",
};

export function formatXAxisLabel(key: string, bucket: TrendBucket): string {
  if (!key) return "";

  if (bucket === "day" || bucket === "week") {
    const [y, m, d] = key.split("-").map(Number);
    if (!y || !m || !d) return key;
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  }

  if (bucket === "month") {
    const [y, m] = key.split("-").map(Number);
    if (!y || !m) return key;
    const date = new Date(y, m - 1, 1);
    return date
      .toLocaleDateString("en-IN", { month: "short", year: "2-digit" })
      .replace(" ", " '");
  }

  return key;
}

export function formatTooltipTitle(key: string, bucket: TrendBucket): string {
  if (!key) return "";

  if (bucket === "day") {
    const [y, m, d] = key.split("-").map(Number);
    if (!y || !m || !d) return key;
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  if (bucket === "week") {
    const [y, m, d] = key.split("-").map(Number);
    if (!y || !m || !d) return key;
    const date = new Date(y, m - 1, d);
    const longDate = date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    return `Week of ${longDate}`;
  }

  if (bucket === "month") {
    const [y, m] = key.split("-").map(Number);
    if (!y || !m) return key;
    const date = new Date(y, m - 1, 1);
    return date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  }

  return key;
}

export function formatMonthLabel(month: string) {
  return formatXAxisLabel(month, "month");
}

export function resolvePeriodDateLabel(period?: PerformancePeriod | null) {
  if (!period) return "";
  if (!period.from || !period.to) return period.label ?? "";
  const fromStr = new Date(period.from).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const toStr = new Date(period.to).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return `${fromStr} – ${toStr}`;
}

export function PerformanceErrorState({
  message = "Couldn't load sales performance",
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-danger/25 bg-danger-light p-5 font-sans text-danger select-none">
      <div className="flex items-center gap-2">
        <AlertCircle className="size-4.5 shrink-0" />
        <h3 className="text-sm font-bold">{message}</h3>
      </div>
      <p className="text-xs opacity-90">
        Something went wrong while fetching performance stats. Please try again.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-3.5 py-1.5 text-xs font-semibold text-cta-ink transition-colors hover:bg-cta-hover"
      >
        <RefreshCw className="size-3.5" />
        <span>Retry</span>
      </button>
    </div>
  );
}

export function PerformanceLoadingState() {
  return (
    <div className="animate-pulse space-y-4 font-sans select-none">
      <div className="h-12 w-full rounded-2xl bg-inset" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-24 space-y-2.5 rounded-2xl border border-line bg-canvas p-4"
          >
            <div className="h-3 w-20 rounded bg-inset" />
            <div className="h-7 w-12 rounded bg-inset" />
          </div>
        ))}
      </div>
      <div className="space-y-3 rounded-2xl border border-line bg-canvas p-5">
        <div className="h-5 w-44 rounded bg-inset" />
        <div className="h-64 w-full rounded-xl bg-inset" />
      </div>
    </div>
  );
}

export function PerformanceDateBadge({ label }: { label: string }) {
  if (!label) return null;
  return (
    <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 font-mono text-[11px] font-medium text-ink-muted">
      <Calendar className="size-3 text-ink-subtle" />
      <span>{label}</span>
    </div>
  );
}

/** The 3 KPI cards (Enquiries / Bookings / Deliveries) — shared by owner + staff views. */
export function PerformanceKpiCards({ totals }: { totals: PerformanceTotals }) {
  const cards = [
    {
      key: "enquiries",
      label: "Enquiries",
      value: totals.enquiries,
      subtitle: "Leads created in period",
      featured: true,
    },
    {
      key: "bookings",
      label: "Bookings",
      value: totals.bookings,
      subtitle: "Prebooked in period",
      featured: false,
    },
    {
      key: "deliveries",
      label: "Deliveries",
      value: totals.deliveries,
      subtitle: "Delivered in period",
      featured: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 font-sans sm:grid-cols-3 sm:gap-4">
      {cards.map((card) => (
        <div
          key={card.key}
          className={[
            "flex flex-col justify-between rounded-2xl border p-4 transition-colors sm:p-5",
            card.featured
              ? "border-transparent bg-accent-light"
              : "border-line bg-canvas",
          ].join(" ")}
        >
          <span className="truncate text-xs font-medium text-ink-muted">
            {card.label}
          </span>
          <div className="mt-3">
            <span className="block font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink sm:text-[1.85rem]">
              {card.value}
            </span>
            <span className="mt-1.5 block truncate text-[11px] text-ink-subtle">
              {card.subtitle}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Adaptive trend bar chart — shared by owner + staff views. */
export function PerformanceTrendChart({
  trend,
}: {
  trend?: PerformanceTrendData | null;
}) {
  const bucket: TrendBucket = trend?.bucket ?? "month";
  const points = trend?.points ?? [];

  const chartData = points.map((p) => ({
    ...p,
    label: formatXAxisLabel(p.key, bucket),
  }));

  const trendHasActivity = points.some(
    (p) => p.enquiries > 0 || p.bookings > 0 || p.deliveries > 0
  );

  const bucketTitleMap: Record<TrendBucket, string> = {
    day: "Daily trend",
    week: "Weekly trend",
    month: "Monthly trend",
    year: "Yearly trend",
  };

  const bucketSubtitleMap: Record<TrendBucket, string> = {
    day: "Enquiries, bookings & deliveries by day",
    week: "Enquiries, bookings & deliveries by week",
    month: "Enquiries, bookings & deliveries by month",
    year: "Enquiries, bookings & deliveries by year",
  };

  const isMobileScrollable = chartData.length > 7;
  const calculatedWidth = isMobileScrollable
    ? Math.max(chartData.length * 56, 360)
    : undefined;

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5 font-sans">
      <div>
        <h2 className="font-heading text-[15px] font-bold tracking-tight text-ink">
          {bucketTitleMap[bucket] ?? "Performance trend"}
        </h2>
        <p className="text-xs text-ink-subtle">
          {bucketSubtitleMap[bucket] ??
            "Enquiries, bookings & deliveries by period"}
        </p>
      </div>

      <div className="rounded-xl border border-line bg-card p-4">
        {points.length === 0 || !trendHasActivity ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <span className="mb-2.5 grid size-10 place-items-center rounded-xl bg-inset text-ink-muted">
              <BarChart3 className="size-4.5" strokeWidth={1.75} />
            </span>
            <p className="text-sm font-semibold text-ink">No activity to chart</p>
            <p className="mt-1 max-w-xs text-xs text-ink-subtle">
              There are no enquiries, bookings, or deliveries recorded for this period.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {isMobileScrollable && (
              <div className="flex items-center justify-between px-1 font-mono text-[10px] text-ink-subtle sm:hidden">
                <span className="text-accent">← Swipe to view full trend →</span>
                <span>{chartData.length} dates</span>
              </div>
            )}
            <div className="no-scrollbar h-64 w-full overflow-x-auto sm:h-72">
              <div
                className="h-full min-w-full"
                style={{
                  width: calculatedWidth ? `${calculatedWidth}px` : "100%",
                }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 12, right: 12, left: -20, bottom: 12 }}
                    barGap={3}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--border-clean)"
                    />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: "var(--ink-muted)" }}
                      interval="preserveStartEnd"
                      minTickGap={12}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fontSize: 10,
                        fill: "var(--ink-muted)",
                        fontFamily: "monospace",
                      }}
                      allowDecimals={false}
                    />
                    <Tooltip
                      labelFormatter={(_label, payload) => {
                        const originalKey = payload?.[0]?.payload?.key;
                        return formatTooltipTitle(originalKey ?? _label, bucket);
                      }}
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid var(--border-clean)",
                        background: "var(--canvas-elevated)",
                        color: "var(--ink-primary)",
                        fontSize: 11,
                        fontFamily: "inherit",
                        boxShadow: "var(--shadow-float)",
                      }}
                      cursor={{ fill: "var(--canvas-inset)" }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 11, fontWeight: 500, paddingTop: 6 }}
                      iconType="circle"
                      iconSize={8}
                    />
                    <Bar
                      dataKey="enquiries"
                      name="Enquiries"
                      fill={SERIES_COLORS.enquiries}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={18}
                    />
                    <Bar
                      dataKey="bookings"
                      name="Bookings"
                      fill={SERIES_COLORS.bookings}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={18}
                    />
                    <Bar
                      dataKey="deliveries"
                      name="Deliveries"
                      fill={SERIES_COLORS.deliveries}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={18}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
