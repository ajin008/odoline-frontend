"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useInfiniteBookings } from "@/src/features/booking/hooks/use-bookings";
import { formatIndianNumber } from "@/src/lib/formatters";
import {
  Search,
  CheckCircle2,
  Receipt,
  User,
  Car as CarIcon,
  Calendar,
  Loader2,
  ArrowUpRight,
  X,
} from "lucide-react";

function formatClosedDate(dateStr?: string | null): string {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "N/A";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function CompletedSalesList() {
  const [searchQuery, setSearchQuery] = useState("");

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteBookings({
    tab: "completed",
    role: "owner",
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
      const repName = b.rep?.name?.toLowerCase() || "";

      return (
        bNum.includes(q) ||
        custName.includes(q) ||
        custPhone.includes(q) ||
        carMake.includes(q) ||
        carModel.includes(q) ||
        carReg.includes(q) ||
        repName.includes(q)
      );
    });
  }, [allBookings, searchQuery]);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-2xl border border-line bg-canvas p-4"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-danger/25 bg-danger-light p-5 text-center">
        <p className="text-sm font-bold text-danger">
          Couldn&apos;t load completed sales
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          Please check your connection and try again.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      {/* Search Bar */}
      <div className="relative max-w-lg">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search booking #, buyer, car, reg. no., or sales rep…"
          className="h-10 w-full rounded-full border border-line bg-canvas pl-10 pr-10 text-xs font-medium text-ink placeholder:text-ink-subtle transition-colors focus:border-accent focus:bg-card focus:outline-none focus:ring-4 focus:ring-accent-light"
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

      {/* Completed Sales List */}
      {filteredBookings.length === 0 ? (
        <div className="mx-auto my-6 max-w-md space-y-2.5 rounded-2xl border border-dashed border-line bg-canvas p-10 text-center">
          <div className="mx-auto grid size-10 place-items-center rounded-xl border border-line bg-card text-ink-muted">
            <Receipt className="size-5" strokeWidth={1.75} />
          </div>
          <h3 className="font-heading text-base font-bold tracking-tight text-ink">
            {searchQuery ? "No matching sales" : "No completed sales yet"}
          </h3>
          <p className="text-xs text-ink-muted">
            {searchQuery
              ? `No completed sales matching "${searchQuery}". Try another keyword.`
              : "Closed sales with completed RC transfers will appear here automatically."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-canvas">
          {filteredBookings.map((booking) => {
            const car = booking.car;
            const customer = booking.customer;
            const rep = booking.rep;
            const saleValue = Number(
              booking.agreed_price || booking.amount_paid || 0
            );
            const collected = Number(booking.amount_paid || 0);
            const closedDate = formatClosedDate(
              car?.closed_at || booking.updated_at
            );

            const dossierHref = car?.id
              ? `/owner/sales/dossier/${car.id}`
              : `/owner/booking/${booking.id}`;

            return (
              <Link
                key={booking.id}
                href={dossierHref}
                className="group block p-4 transition-colors hover:bg-card/80 sm:px-5"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  {/* Left: Booking #, Car, Buyer & Rep */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-accent-light px-2.5 py-0.5 font-mono text-[11px] font-bold text-accent">
                        {booking.booking_number}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-light px-2.5 py-0.5 text-[10px] font-semibold text-success">
                        <CheckCircle2 className="size-3" />
                        <span>Sold</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-subtle">
                        <Calendar className="size-3" />
                        <span>Closed {closedDate}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <CarIcon className="size-4 shrink-0 text-ink-subtle" />
                      <span className="truncate font-heading text-sm font-extrabold tracking-tight text-ink">
                        {car
                          ? `${car.year} ${car.make} ${car.model}`
                          : "Vehicle N/A"}
                      </span>
                      {car?.reg_number && (
                        <span className="shrink-0 rounded-md border border-line bg-card px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink-muted">
                          {car.reg_number}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <User className="size-3.5 shrink-0 text-ink-subtle" />
                        <span className="font-medium text-ink">
                          {customer?.name || "Customer N/A"}
                        </span>
                        {customer?.phone && (
                          <span className="font-mono text-[11px] text-ink-subtle">
                            · {customer.phone}
                          </span>
                        )}
                      </span>

                      <span className="text-ink-subtle">
                        Sold by{" "}
                        <span className="font-semibold text-ink">
                          {rep?.name || "Unassigned"}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Right: Sale Value & Arrow */}
                  <div className="flex shrink-0 items-center justify-between gap-5 border-t border-line pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <div className="text-[11px] font-medium text-ink-subtle">
                        Sale value
                      </div>
                      <div className="font-heading text-base font-extrabold tracking-tight tabular-nums text-ink">
                        ₹{formatIndianNumber(saleValue)}
                      </div>
                      <div className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] font-semibold tabular-nums text-success">
                        <CheckCircle2 className="size-3" />
                        <span>Collected ₹{formatIndianNumber(collected)}</span>
                      </div>
                    </div>

                    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-card text-ink-subtle transition-colors group-hover:border-line-focus group-hover:bg-cta group-hover:text-cta-ink">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <div ref={sentinelRef} className="h-4 w-full" />

      {isFetchingNextPage && (
        <div className="flex justify-center py-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-xs font-medium text-ink-subtle">
            <Loader2 className="size-3.5 animate-spin text-accent" />
            <span>Loading more sales…</span>
          </div>
        </div>
      )}

      {!hasNextPage && allBookings.length > 0 && (
        <p className="py-2 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
          All {allBookings.length} completed sales loaded
        </p>
      )}
    </div>
  );
}
