"use client";

import { useState } from "react";
import { Filter } from "lucide-react";
import { CustomSelect } from "@/src/components/ui/custom-select";
import { useMyPerformance } from "../hooks/use-sales-performance";
import {
  PERIOD_OPTIONS,
  PeriodKey,
  PerformanceKpiCards,
  PerformanceTrendChart,
  PerformanceErrorState,
  PerformanceLoadingState,
  PerformanceDateBadge,
  resolvePeriodDateLabel,
} from "./performance-shared";

export function StaffMyPerformance() {
  const [period, setPeriod] = useState<PeriodKey>("this_month");

  const { data, isLoading, isError, refetch } = useMyPerformance(period);

  const totals = data?.totals ?? { enquiries: 0, bookings: 0, deliveries: 0 };
  const trend = data?.trend ?? { bucket: "month", points: [] };
  const staffName = data?.staff?.name;

  const hasActivity =
    totals.enquiries > 0 || totals.bookings > 0 || totals.deliveries > 0;

  const resolvedDateLabel = resolvePeriodDateLabel(data?.period);

  if (isError) {
    return (
      <PerformanceErrorState
        message="Failed to load your performance data"
        onRetry={() => refetch()}
      />
    );
  }

  if (isLoading) {
    return <PerformanceLoadingState />;
  }

  return (
    <div className="w-full space-y-5 font-sans select-none">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-canvas p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="space-y-0.5">
          <h2 className="font-heading text-base font-bold tracking-tight text-ink">
            {staffName ? `Performance · ${staffName}` : "Your performance"}
          </h2>
          <p className="text-xs text-ink-muted">
            Your enquiries, bookings, and deliveries for the selected period.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <CustomSelect
            options={PERIOD_OPTIONS.map((opt) => ({
              value: opt.key,
              label: opt.label,
            }))}
            value={period}
            onChange={(val) => setPeriod(val as PeriodKey)}
            icon={<Filter className="size-3.5 text-accent" />}
            labelPrefix="Period:"
          />
          <PerformanceDateBadge label={resolvedDateLabel} />
        </div>
      </div>

      <PerformanceKpiCards totals={totals} />
      <PerformanceTrendChart trend={trend} />

      {!hasActivity && (
        <p className="text-center text-xs text-ink-subtle">
          No enquiries, bookings, or deliveries recorded in this period.
        </p>
      )}
    </div>
  );
}
