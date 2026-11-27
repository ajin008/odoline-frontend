"use client";

import { useState } from "react";
import { Filter, RefreshCw, AlertCircle, Calendar } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import { CustomSelect } from "@/src/components/ui/custom-select";
import { useDashboardFunnel } from "../hooks/use-dashboard-funnel";

const PERIOD_OPTIONS = [
  { key: "this_month", label: "This month" },
  { key: "last_month", label: "Last month" },
  { key: "last_3_months", label: "Last 3 months" },
  { key: "this_year", label: "This year" },
  { key: "all_time", label: "All time" },
] as const;

type PeriodKey = (typeof PERIOD_OPTIONS)[number]["key"];

interface ChartDataItem {
  name: string;
  fullLabel: string;
  count: number;
  share: number;
  fill: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: ChartDataItem;
  }>;
}

interface CustomBarLabelProps {
  x?: number;
  y?: number;
  width?: number;
  value?: number;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="space-y-1 rounded-xl border border-line bg-elevated px-3.5 py-2.5 font-sans text-xs shadow-float">
        <p className="font-semibold text-ink">{data.fullLabel}</p>
        <div className="flex items-center gap-3 font-mono text-[11px] text-ink-subtle">
          <span>
            Leads: <strong className="font-bold text-ink">{data.count}</strong>
          </span>
          <span>
            Share: <strong className="font-bold text-ink">{data.share}%</strong>
          </span>
        </div>
      </div>
    );
  }
  return null;
}

interface CustomXAxisTickProps {
  x?: number;
  y?: number;
  payload?: {
    value: string;
  };
}

function CustomXAxisTick({ x = 0, y = 0, payload }: CustomXAxisTickProps) {
  if (!payload) return null;
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={12}
        textAnchor="middle"
        className="fill-current font-sans text-[10px] font-medium text-ink-muted sm:text-[11px]"
      >
        {payload.value}
      </text>
    </g>
  );
}

function CustomBarLabel({
  x = 0,
  y = 0,
  width = 0,
  value,
}: CustomBarLabelProps) {
  if (value === undefined || value === null) return null;
  return (
    <text
      x={x + width / 2}
      y={y - 8}
      fill="currentColor"
      textAnchor="middle"
      className="fill-current font-mono text-[11px] font-bold text-ink"
    >
      {value}
    </text>
  );
}

export function OwnerFunnelDashboard() {
  const [period, setPeriod] = useState<PeriodKey>("this_month");
  const { data, isLoading, isError, refetch } = useDashboardFunnel(period);

  const formatPeriodDateLabel = () => {
    if (!data?.period) return "";
    if (data.period.period === "all_time") return "All time";
    if (!data.period.from || !data.period.to) return "";

    const fromDate = new Date(data.period.from);
    const toDate = new Date(data.period.to);

    const fromStr = fromDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const toStr = toDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    return `${fromStr} – ${toStr}`;
  };

  const resolvedDateLabel = formatPeriodDateLabel();

  const periodTitleSuffix =
    period === "this_month"
      ? "this month"
      : period === "last_month"
        ? "last month"
        : period === "last_3_months"
          ? "last 3 months"
          : period === "this_year"
            ? "this year"
            : "all time";

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4 font-sans select-none">
        <div className="h-12 w-full rounded-2xl bg-inset" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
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

  if (isError) {
    return (
      <div className="space-y-3 rounded-2xl border border-danger/25 bg-danger-light p-5 font-sans text-danger select-none">
        <div className="flex items-center gap-2">
          <AlertCircle className="size-4.5 shrink-0" />
          <h3 className="text-sm font-bold">Couldn&apos;t load CRM funnel</h3>
        </div>
        <p className="text-xs opacity-90">
          Something went wrong while loading conversion metrics. Please try again.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-3.5 py-1.5 text-xs font-semibold text-cta-ink transition-colors hover:bg-cta-hover"
        >
          <RefreshCw className="size-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const funnel = data?.funnel ?? {
    new: 0,
    contacted: 0,
    test_drive: 0,
    discussion: 0,
    won: 0,
    lost: 0,
  };

  const metrics = data?.metrics ?? {
    new_in_period: 0,
    won_in_period: 0,
    lost_in_period: 0,
    conversion_rate: 0,
    total_open: 0,
  };

  const conversionPct =
    typeof metrics.conversion_rate === "number"
      ? `${(metrics.conversion_rate * 100).toFixed(0)}%`
      : "0%";

  const shareOf = (n: number) =>
    metrics.new_in_period > 0 ? Math.round((n / metrics.new_in_period) * 100) : 0;

  const chartData: ChartDataItem[] = [
    {
      name: "New",
      fullLabel: "New enquiries",
      count: funnel.new,
      share: shareOf(funnel.new),
      fill: "var(--ink-primary)",
    },
    {
      name: "Contacted",
      fullLabel: "Contacted & qualified",
      count: funnel.contacted,
      share: shareOf(funnel.contacted),
      fill: "var(--ink-primary)",
    },
    {
      name: "Test drive",
      fullLabel: "Test drive scheduled",
      count: funnel.test_drive,
      share: shareOf(funnel.test_drive),
      fill: "var(--brand-accent)",
    },
    {
      name: "Discussion",
      fullLabel: "Price discussion / offer",
      count: funnel.discussion,
      share: shareOf(funnel.discussion),
      fill: "var(--brand-accent)",
    },
    {
      name: "Won",
      fullLabel: "Won (closed deal)",
      count: funnel.won,
      share: shareOf(funnel.won),
      fill: "var(--state-success)",
    },
    {
      name: "Lost",
      fullLabel: "Lost / closed",
      count: funnel.lost,
      share: shareOf(funnel.lost),
      fill: "var(--ink-muted)",
    },
  ];

  const conversionCards = [
    {
      label: "Total open leads",
      value: metrics.total_open,
      subtitle: "Active pipeline now",
      featured: true,
      isLive: true,
      valueClass: "text-ink",
    },
    {
      label: "New leads",
      value: metrics.new_in_period,
      subtitle: `Created ${periodTitleSuffix}`,
      featured: false,
      isLive: false,
      valueClass: "text-ink",
    },
    {
      label: "Won deals",
      value: metrics.won_in_period,
      subtitle: `Closed ${periodTitleSuffix}`,
      featured: false,
      isLive: false,
      valueClass: metrics.won_in_period > 0 ? "text-success" : "text-ink",
    },
    {
      label: "Lost leads",
      value: metrics.lost_in_period,
      subtitle: `Closed ${periodTitleSuffix}`,
      featured: false,
      isLive: false,
      valueClass: metrics.lost_in_period > 0 ? "text-danger" : "text-ink",
    },
    {
      label: "Conversion rate",
      value: conversionPct,
      subtitle: "Won / (Won + Lost)",
      featured: false,
      isLive: false,
      valueClass: "text-ink",
    },
  ];

  return (
    <div className="space-y-5 font-sans select-none">
      {/* Period Selector & Date Range Bar */}
      <div className="flex flex-col justify-between gap-2.5 rounded-2xl border border-line bg-canvas p-3 sm:flex-row sm:items-center sm:px-4">
        <CustomSelect
          options={PERIOD_OPTIONS.map((opt) => ({
            value: opt.key,
            label: opt.label,
          }))}
          value={period}
          onChange={(val) => setPeriod(val as PeriodKey)}
          icon={<Filter className="size-3.5 text-ink-muted" />}
          labelPrefix="Period:"
        />

        {resolvedDateLabel && (
          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 font-mono text-[11px] font-medium text-ink-muted">
            <Calendar className="size-3 text-ink-subtle" />
            <span>{resolvedDateLabel}</span>
          </div>
        )}
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {conversionCards.map((card) => (
          <div
            key={card.label}
            className={[
              "flex flex-col justify-between rounded-2xl border p-4 transition-colors",
              card.featured
                ? "border-transparent bg-accent-light"
                : "border-line bg-canvas",
            ].join(" ")}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-ink-muted">
                {card.label}
              </span>
              {card.isLive && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-card px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
                  <span className="size-1.5 rounded-full bg-success" />
                  Live
                </span>
              )}
            </div>

            <div className="mt-3">
              <span
                className={`block font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums sm:text-[1.75rem] ${card.valueClass}`}
              >
                {card.value}
              </span>
              <span className="mt-1.5 block truncate text-[11px] text-ink-subtle">
                {card.subtitle}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Stage Distribution Column Chart */}
      <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-[15px] font-bold tracking-tight text-ink">
              Stage distribution
            </h2>
            <p className="text-xs text-ink-subtle">
              Enquiry progression ({resolvedDateLabel || periodTitleSuffix})
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-card p-4">
          {metrics.new_in_period === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <span className="mb-2.5 grid size-10 place-items-center rounded-xl bg-inset text-ink-muted">
                <Filter className="size-4.5" strokeWidth={1.75} />
              </span>
              <h3 className="text-sm font-semibold text-ink">
                No leads recorded in this period
              </h3>
              <p className="mt-1 max-w-xs text-xs text-ink-subtle">
                No new enquiries were created in {periodTitleSuffix}. Try selecting a wider period above.
              </p>
            </div>
          ) : (
            <div className="no-scrollbar h-64 w-full overflow-x-auto pt-3 sm:h-72">
              <div className="h-full min-w-[340px] sm:min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 24, right: 8, left: -20, bottom: 8 }}
                    barCategoryGap="18%"
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="var(--border-clean)"
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      interval={0}
                      tick={<CustomXAxisTick />}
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
                      content={<CustomTooltip />}
                      cursor={{ fill: "var(--canvas-inset)" }}
                    />
                    <Bar
                      dataKey="count"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={44}
                      label={<CustomBarLabel />}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
