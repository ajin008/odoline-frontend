"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useInfiniteStaffStock } from "@/src/features/cars/hooks/use-infinite-cars";
import { StaffCarCard } from "@/src/features/cars/components/staff-car-card";
import { StaffStockFilters } from "@/src/features/cars/components/staff-stock-filters";
import { Car, Loader2, RefreshCw, AlertCircle } from "lucide-react";

const SUB_TABS = [
  { key: "in_stock" as const, label: "In stock" },
  { key: "booked" as const, label: "Booked" },
] as const;

type AvailabilityKey = (typeof SUB_TABS)[number]["key"];

export default function StaffStockPage() {
  const [availability, setAvailability] = useState<AvailabilityKey>("in_stock");
  const [search, setSearch] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);

  const sentinelRef = useRef<HTMLDivElement>(null);

  const handleResetFilters = useCallback(() => {
    setSearch("");
    setFuelType("");
    setMinPrice(undefined);
    setMaxPrice(undefined);
  }, []);

  const {
    data,
    isLoading,
    isError,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteStaffStock({
    availability,
    sort: "newest",
    search,
    fuel_type: fuelType,
    min_price: minPrice,
    max_price: maxPrice,
  });

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1, rootMargin: "200px" }
    );

    observer.observe(sentinel);
    return () => {
      observer.unobserve(sentinel);
      observer.disconnect();
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allItems = data?.pages.flatMap((page) => page.data) || [];
  const hasFilters = Boolean(
    search || fuelType || minPrice !== undefined || maxPrice !== undefined
  );

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Sticky Header & Tabs */}
      <div className="sticky -top-5 z-20 -mx-4 space-y-4 border-b border-line bg-card/95 px-4 pb-4 pt-1 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-7 lg:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
              Showroom Stock
            </h1>
            <p className="mt-0.5 text-xs text-ink-muted">
              Search live showroom vehicles, active customer bookings, asking prices, and specs.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isLoading || isRefetching}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink active:scale-95 disabled:opacity-50"
          >
            <RefreshCw
              className={`size-3.5 ${isRefetching ? "animate-spin text-accent" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Availability Segmented Tabs */}
        <div className="no-scrollbar flex w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
          {SUB_TABS.map((tab) => {
            const isActive = availability === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setAvailability(tab.key)}
                className={[
                  "flex-1 cursor-pointer whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:flex-initial",
                  isActive
                    ? "bg-cta text-cta-ink shadow-bento"
                    : "text-ink-muted hover:text-ink",
                ].join(" ")}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Filters */}
      <StaffStockFilters
        search={search}
        onSearchChange={setSearch}
        fuelType={fuelType}
        onFuelTypeChange={setFuelType}
        minPrice={minPrice}
        onMinPriceChange={setMinPrice}
        maxPrice={maxPrice}
        onMaxPriceChange={setMaxPrice}
        onReset={handleResetFilters}
      />

      {/* Vehicle Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 animate-pulse sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-72 space-y-3 rounded-2xl border border-line bg-canvas p-3.5"
            >
              <div className="h-36 rounded-xl bg-inset" />
              <div className="h-4 w-2/3 rounded bg-inset" />
              <div className="h-3 w-1/3 rounded bg-inset" />
              <div className="mt-3 h-5 w-1/2 rounded bg-inset" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="space-y-3 rounded-2xl border border-danger/25 bg-danger-light p-8 text-center">
          <AlertCircle className="mx-auto size-6 text-danger" />
          <p className="text-sm font-semibold text-ink">
            Failed to load showroom stock.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover"
          >
            <RefreshCw className="size-3.5" />
            <span>Retry</span>
          </button>
        </div>
      ) : allItems.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-dashed border-line bg-canvas p-10 text-center">
          <div className="mx-auto grid size-11 place-items-center rounded-xl border border-line bg-card text-ink-subtle">
            <Car className="size-5" strokeWidth={1.75} />
          </div>
          <div className="space-y-1">
            <h3 className="font-heading text-sm font-bold text-ink">
              {availability === "booked"
                ? "No booked vehicles found"
                : "No vehicles matching your search"}
            </h3>
            <p className="mx-auto max-w-sm text-xs text-ink-muted">
              {availability === "booked"
                ? "There are currently no customer-booked vehicles matching your filters."
                : "Try clearing or adjusting your search query, fuel type, or price range."}
            </p>
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {allItems.map((car) => (
              <StaffCarCard key={car.id} car={car} />
            ))}
          </div>

          <div
            ref={sentinelRef}
            className="pointer-events-none h-4 w-full opacity-0"
          />

          {isFetchingNextPage && (
            <div className="flex items-center justify-center gap-2 py-6 text-ink-muted">
              <Loader2 className="size-4 animate-spin text-accent" />
              <span className="text-xs font-medium">Loading more vehicles…</span>
            </div>
          )}

          {!hasNextPage && allItems.length > 0 && (
            <p className="mt-4 border-t border-line py-5 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
              All {allItems.length}{" "}
              {availability === "booked" ? "booked" : "in-stock"} vehicles loaded
            </p>
          )}
        </>
      )}
    </div>
  );
}
