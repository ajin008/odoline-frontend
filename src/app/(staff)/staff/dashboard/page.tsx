"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTodayAttendance } from "@/src/features/attendance/hooks/use-attendance";
import { ClockInWidget } from "@/src/features/attendance/components/clock-in-widget";
import { useMe } from "@/src/features/auth/hooks/use-me";
import { CroDashboard } from "@/src/features/leads/components/cro-dashboard";
import { useMyAtRisk } from "@/src/features/leads/hooks/use-my-at-risk";
import { useInfiniteCars } from "@/src/features/cars/hooks/use-infinite-cars";
import { useMyPerformance } from "@/src/features/sales/hooks/use-sales-performance";
import {
  Car,
  CalendarCheck,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Calendar,
} from "lucide-react";

function getGreetingPrefix(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function StaffDashboardPage() {
  const { data: user } = useMe();
  // Prefetch today's attendance so ClockInWidget renders immediately
  useTodayAttendance();

  const {
    data: myAtRisk,
    isLoading: isLoadingAtRisk,
    isRefetching,
    refetch,
  } = useMyAtRisk();

  const { data: carsData, isLoading: isLoadingCars } = useInfiniteCars({
    statuses: ["available"],
  });
  const availableCarsCount = carsData?.pages[0]?.data?.length ?? 0;

  const { data: myPerformance, isLoading: isLoadingBookings } =
    useMyPerformance("this_month");
  const bookingsThisMonth = myPerformance?.totals.bookings ?? 0;

  const [greeting, setGreeting] = useState("Welcome");
  const [dateTimeStr, setDateTimeStr] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setGreeting(getGreetingPrefix(now.getHours()));
      setDateTimeStr(
        now.toLocaleString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 15_000);
    return () => clearInterval(interval);
  }, []);

  // CRO role has its dedicated retention cockpit dashboard
  if (user?.role === "cro") {
    return <CroDashboard />;
  }

  const firstName = user?.name ? user.name.trim().split(" ")[0] : "there";
  const dueToday = myAtRisk?.due_today ?? 0;
  const overdueCount = myAtRisk?.overdue_followups ?? 0;
  const hotLeadsCount = myAtRisk?.hot_leads ?? 0;
  const totalTasks = dueToday + overdueCount;

  return (
    <div className="w-full space-y-6 font-sans select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="min-w-0 space-y-0.5">
          <h1 className="truncate font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
            {greeting}, {firstName}
          </h1>
          <p className="text-xs text-ink-muted">
            {dateTimeStr ? (
              <>
                <span className="font-mono tabular-nums">{dateTimeStr}</span>
                <span> · Daily follow-ups, leads, and shift status.</span>
              </>
            ) : (
              "Daily follow-ups, leads, and shift status."
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isLoadingAtRisk || isRefetching}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink active:scale-95 disabled:opacity-50"
          aria-label="Refresh tasks"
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
        {/* Left Column: Action Items + Showroom Snapshot */}
        <div className="space-y-5 lg:col-span-2">
          {/* Section Label */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="size-2 shrink-0 rounded-full bg-accent" />
              <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                My tasks today
              </h2>
            </div>

            {!isLoadingAtRisk && totalTasks > 0 && (
              <span className="inline-flex shrink-0 items-center rounded-full bg-accent-light px-2.5 py-0.5 font-mono text-[10px] font-semibold text-accent tabular-nums">
                {totalTasks} {totalTasks === 1 ? "task" : "tasks"} pending
              </span>
            )}
          </div>

          {/* 3 Action KPI Cards */}
          {isLoadingAtRisk ? (
            <div className="grid grid-cols-1 gap-3.5 animate-pulse sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-36 rounded-2xl border border-line bg-canvas p-5 space-y-3"
                >
                  <div className="h-3 w-20 rounded bg-inset" />
                  <div className="h-8 w-12 rounded bg-inset" />
                  <div className="h-3 w-28 rounded bg-inset" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {/* Due Today */}
              <Link
                href="/staff/follow-ups?bucket=today"
                className="group flex min-h-[144px] flex-col justify-between rounded-2xl border border-accent/20 bg-accent-light p-4.5 transition-all hover:border-accent/40 active:scale-[0.98]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
                    Due today
                  </span>
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
                    <Calendar className="size-4" strokeWidth={2} />
                  </span>
                </div>

                <div className="my-2">
                  <span className="block font-heading text-3xl font-extrabold leading-none tracking-tight text-ink tabular-nums">
                    {dueToday}
                  </span>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Follow-ups scheduled today
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-accent/15 pt-2.5 text-xs font-semibold text-accent transition-transform group-hover:translate-x-0.5">
                  <span>Open today</span>
                  <ArrowRight className="size-3.5 shrink-0" />
                </div>
              </Link>

              {/* Overdue */}
              <Link
                href="/staff/follow-ups?bucket=overdue"
                className={[
                  "group flex min-h-[144px] flex-col justify-between rounded-2xl border p-4.5 transition-all active:scale-[0.98]",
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
                    Missed follow-ups past due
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
                  <span>Review overdue</span>
                  <ArrowRight className="size-3.5 shrink-0" />
                </div>
              </Link>

              {/* Hot Leads */}
              <Link
                href="/staff/leads?priority=hot"
                className="group flex min-h-[144px] flex-col justify-between rounded-2xl border border-warning/25 bg-warning-light p-4.5 transition-all hover:border-warning/45 active:scale-[0.98]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-warning">
                    My hot leads
                  </span>
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-warning/15 text-warning">
                    <Flame className="size-4" strokeWidth={2} />
                  </span>
                </div>

                <div className="my-2">
                  <span className="block font-heading text-3xl font-extrabold leading-none tracking-tight text-ink tabular-nums">
                    {hotLeadsCount}
                  </span>
                  <p className="mt-1.5 text-xs text-ink-muted">
                    Active hot &amp; very hot buyers
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-warning/20 pt-2.5 text-xs font-semibold text-warning transition-transform group-hover:translate-x-0.5">
                  <span>View hot leads</span>
                  <ArrowRight className="size-3.5 shrink-0" />
                </div>
              </Link>
            </div>
          )}

          {/* All Caught Up Banner */}
          {!isLoadingAtRisk && totalTasks === 0 && (
            <div className="flex items-center gap-3.5 rounded-2xl border border-success/25 bg-success-light p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-success text-inverse">
                <CheckCircle2 className="size-4.5" strokeWidth={2.25} />
              </span>
              <div className="min-w-0">
                <h3 className="font-heading text-sm font-bold text-ink">
                  All caught up for today
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  You have zero pending or overdue follow-ups due today.
                </p>
              </div>
            </div>
          )}

          {/* Secondary Showroom Shortcuts */}
          <div className="space-y-3 pt-1">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Showroom shortcuts
            </h2>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* In-Stock Cars */}
              <Link
                href="/staff/stock"
                className="group flex min-h-[140px] flex-col justify-between rounded-2xl border border-line bg-canvas p-5 transition-all hover:border-ink/25 active:scale-[0.98]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                    In-stock cars
                  </span>
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-line bg-card text-ink-muted transition-colors group-hover:text-ink">
                    <Car className="size-4" strokeWidth={1.75} />
                  </span>
                </div>

                <div className="my-2.5">
                  <div className="flex items-baseline gap-2">
                    <span className="font-heading text-3xl font-extrabold leading-none tracking-tight text-ink tabular-nums">
                      {isLoadingCars ? "…" : availableCarsCount}
                    </span>
                    <span className="text-xs font-medium text-ink-muted">
                      vehicles ready
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-ink-subtle">
                    Browse live stock to match customer budgets.
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-line pt-2.5 text-xs font-semibold text-ink-muted transition-all group-hover:translate-x-0.5 group-hover:text-ink">
                  <span>Browse inventory</span>
                  <ArrowRight className="size-3.5 shrink-0" />
                </div>
              </Link>

              {/* My Bookings This Month */}
              <Link
                href="/staff/booking"
                className="group flex min-h-[140px] flex-col justify-between rounded-2xl border border-line bg-canvas p-5 transition-all hover:border-ink/25 active:scale-[0.98]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                    My bookings
                  </span>
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-line bg-card text-ink-muted transition-colors group-hover:text-ink">
                    <CalendarCheck className="size-4" strokeWidth={1.75} />
                  </span>
                </div>

                <div className="my-2.5">
                  <div className="flex items-baseline gap-2">
                    <span className="font-heading text-3xl font-extrabold leading-none tracking-tight text-ink tabular-nums">
                      {isLoadingBookings ? "…" : bookingsThisMonth}
                    </span>
                    <span className="text-xs font-medium text-ink-muted">
                      this month
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-ink-subtle">
                    Active prebookings and deliveries closed by you.
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-line pt-2.5 text-xs font-semibold text-ink-muted transition-all group-hover:translate-x-0.5 group-hover:text-ink">
                  <span>View bookings</span>
                  <ArrowRight className="size-3.5 shrink-0" />
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Shift Attendance */}
        <div className="lg:col-span-1">
          <ClockInWidget />
        </div>
      </div>
    </div>
  );
}
