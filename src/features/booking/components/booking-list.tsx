"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useInfiniteBookings } from "../hooks/use-bookings";
import { BookingCard, MobileBookingCard } from "./booking-card";
import type { BookingTab } from "../types/booking-types";
import {
  getRcTransferBadgeConfig,
  getBalanceOverdueBadgeConfig,
} from "../utils/booking-status-map";
import {
  CalendarX,
  Loader2,
  AlertTriangle,
  Flame,
  Truck,
  Search,
  X,
} from "lucide-react";

function formatCurrency(num: number): string {
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2)}L`;
  }
  return `₹${num.toLocaleString("en-IN")}`;
}

interface BookingListProps {
  basePath?: string;
  role?: string;
}

const BOOKING_TABS: Array<{
  key: Exclude<BookingTab, "completed">;
  label: string;
  icon: typeof Flame;
}> = [
  { key: "prebooked", label: "Prebooked", icon: Flame },
  { key: "delivered", label: "RC pending", icon: Truck },
  { key: "cancelled", label: "Cancelled", icon: CalendarX },
];

export function BookingList({
  basePath = "/staff/booking",
  role,
}: BookingListProps = {}) {
  const [selectedTab, setSelectedTab] = useState<BookingTab>("prebooked");
  const [searchQuery, setSearchQuery] = useState("");

  const activeTab: BookingTab =
    selectedTab === "completed" ? "prebooked" : selectedTab;

  const setActiveTab = (tab: BookingTab) => {
    setSelectedTab(tab);
  };

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteBookings({
    tab: activeTab,
    role,
  });

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "400px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const allBookings = useMemo(() => {
    return data?.pages.flatMap((page) => page.items) ?? [];
  }, [data]);

  const filteredBookings = useMemo(() => {
    if (!searchQuery.trim()) return allBookings;
    const q = searchQuery.toLowerCase().trim();
    return allBookings.filter((b) => {
      const bNum = b.booking_number?.toLowerCase() || "";
      const custName = b.customer?.name?.toLowerCase() || "";
      const custPhone = b.customer?.phone || "";
      const carMake = b.car?.make?.toLowerCase() || "";
      const carModel = b.car?.model?.toLowerCase() || "";
      const carReg = b.car?.reg_number?.toLowerCase() || "";

      return (
        bNum.includes(q) ||
        custName.includes(q) ||
        custPhone.includes(q) ||
        carMake.includes(q) ||
        carModel.includes(q) ||
        carReg.includes(q)
      );
    });
  }, [allBookings, searchQuery]);

  const kpiStats = useMemo(() => {
    let agreedSum = 0;
    let paidSum = 0;
    let balanceSum = 0;
    let retainedSum = 0;
    let refundedSum = 0;
    let rcOverdueCount = 0;
    let balanceOverdueCount = 0;

    allBookings.forEach((b) => {
      agreedSum += Number(b.agreed_price || 0);
      paidSum += Number(b.amount_paid || 0);
      balanceSum += Number(b.balance_due || 0);
      retainedSum += Number(b.amount_retained || 0);
      refundedSum += Number(b.refunded_total || 0);

      if (b.status === "delivered") {
        const rcInfo = getRcTransferBadgeConfig(
          b.car?.delivered_at,
          b.updated_at
        );
        if (rcInfo.isOverdue) {
          rcOverdueCount++;
        }
      }

      const balInfo = getBalanceOverdueBadgeConfig(
        b.status,
        b.prebooked_at,
        b.balance_due_days,
        b.balance_due
      );
      if (balInfo?.isOverdue) {
        balanceOverdueCount++;
      }
    });

    return {
      count: allBookings.length,
      agreedSum,
      paidSum,
      balanceSum,
      retainedSum,
      refundedSum,
      rcOverdueCount,
      balanceOverdueCount,
    };
  }, [allBookings]);

  return (
    <div className="space-y-5 font-sans select-none">
      {/* 1. KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4">
        {/* Card 1: Count (Featured) */}
        <div className="rounded-2xl border border-transparent bg-accent-light p-4 sm:p-5">
          <div className="text-xs font-medium text-ink-muted">
            {activeTab === "prebooked"
              ? "Prebooked"
              : activeTab === "delivered"
                ? "RC pending"
                : "Cancelled"}
          </div>
          <div className="mt-3 font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink sm:text-[1.75rem]">
            {kpiStats.count}
          </div>
          <div className="mt-1.5 text-[11px] text-ink-subtle">
            {activeTab === "prebooked"
              ? "Active bookings"
              : activeTab === "delivered"
                ? "Delivered, awaiting RC"
                : "Cancelled bookings"}
          </div>
        </div>

        {/* Card 2: Total Agreed */}
        <div className="rounded-2xl border border-line bg-canvas p-4 sm:p-5">
          <div className="text-xs font-medium text-ink-muted">Total agreed</div>
          <div className="mt-3 truncate font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink sm:text-[1.75rem]">
            {formatCurrency(kpiStats.agreedSum)}
          </div>
          <div className="mt-1.5 text-[11px] text-ink-subtle">Deal value</div>
        </div>

        {activeTab === "prebooked" ? (
          <>
            <div className="rounded-2xl border border-line bg-canvas p-4 sm:p-5">
              <div className="text-xs font-medium text-ink-muted">Advance paid</div>
              <div className="mt-3 truncate font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-success sm:text-[1.75rem]">
                {formatCurrency(kpiStats.paidSum)}
              </div>
              <div className="mt-1.5 text-[11px] text-ink-subtle">Collected so far</div>
            </div>

            <div className="rounded-2xl border border-line bg-canvas p-4 sm:p-5">
              <div className="text-xs font-medium text-ink-muted">Pending balance</div>
              <div className="mt-3 truncate font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink sm:text-[1.75rem]">
                {formatCurrency(kpiStats.balanceSum)}
              </div>
              <div
                className={[
                  "mt-1.5 truncate text-[11px]",
                  kpiStats.balanceOverdueCount > 0
                    ? "font-semibold text-warning"
                    : "text-ink-subtle",
                ].join(" ")}
              >
                {kpiStats.balanceOverdueCount > 0
                  ? `${kpiStats.balanceOverdueCount} balance overdue`
                  : "Receivable on delivery"}
              </div>
            </div>
          </>
        ) : activeTab === "delivered" ? (
          <>
            <div className="rounded-2xl border border-line bg-canvas p-4 sm:p-5">
              <div className="text-xs font-medium text-ink-muted">Total collected</div>
              <div className="mt-3 truncate font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-success sm:text-[1.75rem]">
                {formatCurrency(kpiStats.paidSum)}
              </div>
              <div className="mt-1.5 text-[11px] text-ink-subtle">Settled amount</div>
            </div>

            <div className="rounded-2xl border border-line bg-canvas p-4 sm:p-5">
              <div className="text-xs font-medium text-ink-muted">RC transfer</div>
              <div className="mt-3 truncate font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink sm:text-[1.75rem]">
                {kpiStats.count}
              </div>
              <div
                className={[
                  "mt-1.5 truncate text-[11px]",
                  kpiStats.rcOverdueCount > 0
                    ? "font-semibold text-warning"
                    : "text-ink-subtle",
                ].join(" ")}
              >
                {kpiStats.rcOverdueCount > 0
                  ? `${kpiStats.rcOverdueCount} overdue`
                  : "Awaiting transfer"}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-2xl border border-line bg-canvas p-4 sm:p-5">
              <div className="text-xs font-medium text-ink-muted">Total retained</div>
              <div className="mt-3 truncate font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-danger sm:text-[1.75rem]">
                {formatCurrency(kpiStats.retainedSum)}
              </div>
              <div className="mt-1.5 text-[11px] text-ink-subtle">Cancellation charges</div>
            </div>

            <div className="rounded-2xl border border-line bg-canvas p-4 sm:p-5">
              <div className="text-xs font-medium text-ink-muted">Total refunded</div>
              <div className="mt-3 truncate font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink sm:text-[1.75rem]">
                {formatCurrency(kpiStats.refundedSum)}
              </div>
              <div className="mt-1.5 text-[11px] text-ink-subtle">Returned to buyers</div>
            </div>
          </>
        )}
      </div>

      {/* 2. Tabs & Search Toolbar */}
      <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <div className="grid w-full shrink-0 grid-cols-3 items-center gap-1 rounded-full border border-line bg-canvas p-1 sm:flex sm:w-fit">
          {BOOKING_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveTab(tab.key);
                  setSearchQuery("");
                }}
                className={[
                  "flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all sm:px-4 sm:text-xs",
                  isActive
                    ? "bg-cta text-cta-ink shadow-bento"
                    : "text-ink-muted hover:text-ink",
                ].join(" ")}
              >
                <Icon className="size-3.5 shrink-0" strokeWidth={isActive ? 2.25 : 1.75} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search booking #, buyer, car, reg…"
            className="h-9 w-full rounded-full border border-line bg-canvas pl-9 pr-9 text-xs font-medium text-ink placeholder:text-ink-subtle transition-colors focus:border-accent focus:bg-card focus:outline-none focus:ring-4 focus:ring-accent-light"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-ink-subtle transition-colors hover:bg-inset hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 3. Desktop Table (lg+ where sidebar + table have comfortable width) */}
      <div className="hidden overflow-hidden rounded-2xl border border-line bg-canvas lg:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-card/80 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                <th className="whitespace-nowrap px-3.5 py-3 font-semibold">Booking ref</th>
                <th className="whitespace-nowrap px-3.5 py-3 font-semibold">Buyer</th>
                <th className="whitespace-nowrap px-3.5 py-3 font-semibold">Vehicle</th>
                <th className="whitespace-nowrap px-3.5 py-3 font-semibold">Payment</th>
                <th className="whitespace-nowrap px-3.5 py-3 font-semibold">Status</th>
                <th className="w-9 px-3 py-3">
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {isLoading &&
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="p-4">
                      <div className="h-4 w-20 rounded bg-inset" />
                    </td>
                    <td className="p-4">
                      <div className="h-4 w-28 rounded bg-inset" />
                    </td>
                    <td className="p-4">
                      <div className="h-4 w-32 rounded bg-inset" />
                    </td>
                    <td className="p-4">
                      <div className="h-4 w-40 rounded bg-inset" />
                    </td>
                    <td className="p-4">
                      <div className="h-4 w-16 rounded bg-inset" />
                    </td>
                    <td className="p-4 text-right">
                      <div className="ml-auto h-4 w-6 rounded bg-inset" />
                    </td>
                  </tr>
                ))}

              {!isLoading &&
                !isError &&
                filteredBookings.length > 0 &&
                filteredBookings.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    activeTab={activeTab}
                    basePath={basePath}
                  />
                ))}
            </tbody>
          </table>
        </div>

        {/* Error State */}
        {isError && !isLoading && (
          <div className="space-y-3 p-10 text-center">
            <div className="mx-auto grid size-10 place-items-center rounded-xl bg-danger-light text-danger">
              <AlertTriangle className="size-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-heading text-sm font-bold text-ink">
                Couldn&apos;t load bookings
              </h3>
              <p className="text-xs text-ink-muted">
                Something went wrong while contacting the server.
              </p>
            </div>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-1.5 text-xs font-semibold text-cta-ink transition-colors hover:bg-cta-hover"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && filteredBookings.length === 0 && (
          <div className="space-y-2.5 p-10 text-center">
            <div className="mx-auto grid size-10 place-items-center rounded-xl border border-line bg-card text-ink-muted">
              {activeTab === "prebooked" ? (
                <Flame className="size-5" strokeWidth={1.75} />
              ) : activeTab === "delivered" ? (
                <Truck className="size-5" strokeWidth={1.75} />
              ) : (
                <CalendarX className="size-5" strokeWidth={1.75} />
              )}
            </div>
            <h3 className="font-heading text-base font-bold tracking-tight text-ink">
              {searchQuery
                ? "No matching bookings"
                : activeTab === "prebooked"
                  ? "No prebooked cars yet"
                  : activeTab === "delivered"
                    ? "No RC transfers pending"
                    : "No cancelled bookings"}
            </h3>
            <p className="mx-auto max-w-sm text-xs text-ink-muted">
              {searchQuery
                ? `No records match "${searchQuery}". Try clearing your search.`
                : activeTab === "prebooked"
                  ? "When enquiries convert to bookings, they will appear here."
                  : activeTab === "delivered"
                    ? "Delivered cars waiting for RC transfer completion will appear here."
                    : "Cancelled bookings and refund records will appear here."}
            </p>
          </div>
        )}
      </div>

      {/* 4. Mobile & Tablet Card Stack (< lg) */}
      <div className="block space-y-3 lg:hidden">
        {isLoading &&
          Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse space-y-3 rounded-2xl border border-line bg-canvas p-4"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-20 rounded bg-inset" />
                <div className="h-4 w-16 rounded bg-inset" />
              </div>
              <div className="h-12 w-full rounded-xl bg-inset" />
              <div className="h-8 w-full rounded bg-inset" />
            </div>
          ))}

        {!isLoading &&
          !isError &&
          filteredBookings.length > 0 &&
          filteredBookings.map((booking) => (
            <MobileBookingCard
              key={booking.id}
              booking={booking}
              activeTab={activeTab}
              basePath={basePath}
            />
          ))}

        {!isLoading && !isError && filteredBookings.length === 0 && (
          <div className="space-y-2.5 rounded-2xl border border-dashed border-line bg-canvas p-8 text-center">
            <div className="mx-auto grid size-10 place-items-center rounded-xl border border-line bg-card text-ink-muted">
              {activeTab === "prebooked" ? (
                <Flame className="size-5" strokeWidth={1.75} />
              ) : activeTab === "delivered" ? (
                <Truck className="size-5" strokeWidth={1.75} />
              ) : (
                <CalendarX className="size-5" strokeWidth={1.75} />
              )}
            </div>
            <h3 className="font-heading text-sm font-bold text-ink">
              {searchQuery ? "No matching bookings" : "No bookings here yet"}
            </h3>
            <p className="text-xs text-ink-muted">
              {searchQuery
                ? `No records match "${searchQuery}".`
                : "Booking records for this stage will appear here."}
            </p>
          </div>
        )}
      </div>

      {/* 5. Infinite Scroll Footer */}
      <div ref={sentinelRef} className="py-3 text-center">
        {isFetchingNextPage && (
          <div className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted">
            <Loader2 className="size-4 animate-spin text-accent" />
            <span>Loading more bookings…</span>
          </div>
        )}
        {!hasNextPage && allBookings.length > 0 && !isLoading && (
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
            All {allBookings.length} bookings loaded
          </p>
        )}
      </div>
    </div>
  );
}
