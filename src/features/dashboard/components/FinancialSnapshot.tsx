"use client";

import Link from "next/link";
import { ArrowUpRight, TrendingUp, BarChart3 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  LabelList,
} from "recharts";
import { useDashboardStats } from "../hooks/use-dashboard-stats";
import {
  formatCompactCurrency,
  formatFullCurrency,
} from "@/src/utils/currency";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      fullName: string;
      value: number;
      sub: string;
      fill: string;
    };
  }>;
}

function FinancialTooltip({ active, payload }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div className="space-y-1 rounded-xl border border-line bg-elevated p-3 font-sans text-xs shadow-float select-none">
        <div className="flex items-center gap-2">
          <span
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: item.fill }}
          />
          <span className="font-semibold text-ink">{item.fullName}</span>
        </div>
        <p className="font-heading text-sm font-extrabold tabular-nums text-ink">
          {formatFullCurrency(item.value)}
        </p>
        <p className="text-[11px] text-ink-subtle">{item.sub}</p>
      </div>
    );
  }
  return null;
}

export function FinancialSnapshot() {
  const { data, isLoading, isError } = useDashboardStats();

  if (isError) return null;

  const capitalTiedUpNum = Number(data?.financials?.capital_tied_up || 0);
  const stockValueNum = Number(data?.financials?.stock_value || 0);

  const profit = Math.max(0, stockValueNum - capitalTiedUpNum);
  const roiPct = capitalTiedUpNum > 0 ? (profit / capitalTiedUpNum) * 100 : 0;
  const hasFinancialData = capitalTiedUpNum > 0 || stockValueNum > 0;

  const chartData = [
    {
      name: "Invested",
      fullName: "Invested capital",
      value: capitalTiedUpNum,
      sub: "Purchase + refurbishment cost",
      fill: "var(--ink-primary)",
    },
    {
      name: "Stock value",
      fullName: "Total stock value",
      value: stockValueNum,
      sub: "Asking price total",
      fill: "var(--brand-accent)",
    },
    {
      name: "Est. profit",
      fullName: "Expected gross profit",
      value: profit,
      sub: `Projected margin (+${roiPct.toFixed(0)}%)`,
      fill: "var(--state-success)",
    },
  ];

  return (
    <section
      aria-label="Capital overview"
      className="flex h-full w-full flex-col justify-between space-y-5 rounded-2xl border border-line bg-canvas p-5 select-none"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-[15px] font-bold tracking-tight text-ink">
            Capital overview
          </h2>
          <p className="text-xs text-ink-subtle">
            Current in-stock investment and projected margin
          </p>
        </div>

        <Link
          href="/owner/inventory?tab=in_stock"
          className="group inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-line-focus hover:text-ink"
        >
          <span>View stock</span>
          <ArrowUpRight className="size-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Hairline 3-Column Spec-Sheet Metrics */}
      <div className="grid w-full grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
        {/* Metric 1: Invested Capital */}
        <div className="space-y-1.5 bg-card p-4">
          <div className="text-xs font-medium text-ink-muted">Invested capital</div>
          {isLoading ? (
            <div className="h-7 w-24 animate-pulse rounded-md bg-inset" />
          ) : (
            <p
              className="truncate font-heading text-xl font-extrabold tracking-[-0.025em] tabular-nums text-ink"
              title={formatFullCurrency(capitalTiedUpNum)}
            >
              {formatCompactCurrency(capitalTiedUpNum)}
            </p>
          )}
          <span className="block truncate text-[11px] text-ink-subtle">
            Purchase + refurbishment
          </span>
        </div>

        {/* Metric 2: Total Stock Value */}
        <div className="space-y-1.5 bg-card p-4">
          <div className="text-xs font-medium text-ink-muted">Total stock value</div>
          {isLoading ? (
            <div className="h-7 w-24 animate-pulse rounded-md bg-inset" />
          ) : (
            <p
              className="truncate font-heading text-xl font-extrabold tracking-[-0.025em] tabular-nums text-ink"
              title={formatFullCurrency(stockValueNum)}
            >
              {formatCompactCurrency(stockValueNum)}
            </p>
          )}
          <span className="block truncate text-[11px] text-ink-subtle">
            Asking price total
          </span>
        </div>

        {/* Metric 3: Expected Gross Profit */}
        <div className="space-y-1.5 bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-medium text-ink-muted">
              Gross profit
            </span>
            {roiPct > 0 && (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-success-light px-2 py-0.5 font-mono text-[10px] font-semibold text-success">
                <TrendingUp className="size-3" />
                +{roiPct.toFixed(0)}%
              </span>
            )}
          </div>
          {isLoading ? (
            <div className="h-7 w-24 animate-pulse rounded-md bg-inset" />
          ) : (
            <p
              className={[
                "truncate font-heading text-xl font-extrabold tracking-[-0.025em] tabular-nums",
                profit > 0 ? "text-success" : "text-ink",
              ].join(" ")}
              title={formatFullCurrency(profit)}
            >
              {profit > 0 ? `+${formatCompactCurrency(profit)}` : formatCompactCurrency(0)}
            </p>
          )}
          <span className="block truncate text-[11px] text-ink-subtle">
            Expected margin
          </span>
        </div>
      </div>

      {/* Capital Breakdown Chart / Honest Empty State */}
      <div className="w-full space-y-3 rounded-xl border border-line bg-card p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
            Capital breakdown
          </span>
          {roiPct > 0 && (
            <span className="font-mono text-[11px] font-semibold text-success">
              +{roiPct.toFixed(0)}% projected ROI
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="h-44 w-full animate-pulse rounded-lg bg-inset" />
        ) : !hasFinancialData ? (
          <div className="flex h-44 flex-col items-center justify-center rounded-lg border border-dashed border-line bg-canvas/60 px-4 text-center">
            <span className="grid size-9 place-items-center rounded-xl bg-inset text-ink-muted">
              <BarChart3 className="size-4" strokeWidth={1.75} />
            </span>
            <p className="mt-2.5 text-xs font-semibold text-ink">
              No stock capital recorded yet
            </p>
            <p className="mt-1 max-w-xs text-[11px] text-ink-subtle">
              Add your first car to compare invested capital, asking value, and projected profit.
            </p>
          </div>
        ) : (
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 6, right: 56, left: 6, bottom: 4 }}
              >
                <XAxis
                  type="number"
                  tickFormatter={(val) => formatCompactCurrency(Number(val))}
                  tick={{ fontSize: 10, fill: "var(--ink-muted)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{
                    fontSize: 11,
                    fontWeight: 500,
                    fill: "var(--ink-secondary)",
                  }}
                  axisLine={false}
                  tickLine={false}
                  width={82}
                />
                <Tooltip
                  content={<FinancialTooltip />}
                  cursor={{ fill: "var(--canvas-inset)" }}
                />
                <Bar
                  dataKey="value"
                  radius={[0, 8, 8, 0]}
                  barSize={22}
                  isAnimationActive={true}
                >
                  <LabelList
                    dataKey="value"
                    position="right"
                    formatter={(val: unknown) =>
                      formatCompactCurrency(Number(val))
                    }
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      fill: "var(--ink-primary)",
                    }}
                  />
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
