"use client";

import { useMemo, useState } from "react";
import { Filter, Users } from "lucide-react";
import { CustomSelect } from "@/src/components/ui/custom-select";
import {
  useSalesOverview,
  usePerformanceStaffList,
  useStaffPerformance,
} from "../hooks/use-sales-performance";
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

const ALL_STAFF_VALUE = "__all__";

export function SalesOverviewDashboard() {
  const [period, setPeriod] = useState<PeriodKey>("this_month");
  const [staffId, setStaffId] = useState<string>(ALL_STAFF_VALUE);

  const isStaffScoped = staffId !== ALL_STAFF_VALUE;

  const { data: staffList } = usePerformanceStaffList();

  const overviewQuery = useSalesOverview(!isStaffScoped ? period : undefined);
  const staffQuery = useStaffPerformance(
    isStaffScoped ? staffId : null,
    isStaffScoped ? period : undefined
  );

  const { data, isLoading, isError, refetch } = isStaffScoped
    ? staffQuery
    : overviewQuery;

  const staffOptions = useMemo(
    () => [
      { value: ALL_STAFF_VALUE, label: "All staff (Showroom)" },
      ...(staffList ?? []).map((s) => ({ value: s.id, label: s.name })),
    ],
    [staffList]
  );

  const totals = data?.totals ?? { enquiries: 0, bookings: 0, deliveries: 0 };
  const trend = data?.trend ?? { bucket: "month", points: [] };
  const staffName = data?.staff?.name;

  const hasActivity =
    totals.enquiries > 0 || totals.bookings > 0 || totals.deliveries > 0;

  const resolvedDateLabel = resolvePeriodDateLabel(data?.period);

  if (isError) {
    return <PerformanceErrorState onRetry={() => refetch()} />;
  }

  if (isLoading) {
    return <PerformanceLoadingState />;
  }

  return (
    <div className="space-y-5 font-sans select-none">
      {/* Period + Staff Filter Bar */}
      <div className="flex flex-col justify-between gap-2.5 rounded-2xl border border-line bg-canvas p-3 sm:flex-row sm:items-center sm:px-4">
        <div className="flex flex-col gap-2.5 sm:flex-row">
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
          <CustomSelect
            options={staffOptions}
            value={staffId}
            onChange={(val) => setStaffId(val)}
            icon={<Users className="size-3.5 text-ink-muted" />}
            labelPrefix="Staff:"
          />
        </div>

        <PerformanceDateBadge label={resolvedDateLabel} />
      </div>

      {isStaffScoped && staffName && (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-accent-light px-3 py-1 text-xs font-semibold text-accent">
          <Users className="size-3.5" />
          <span>Showing: {staffName}</span>
        </div>
      )}

      <PerformanceKpiCards totals={totals} />
      <PerformanceTrendChart trend={trend} />

      {!hasActivity && (
        <p className="-mt-1 text-center text-xs text-ink-subtle">
          No enquiries, bookings, or deliveries recorded in this period.
        </p>
      )}
    </div>
  );
}
