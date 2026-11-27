// features/cars/components/car-list.tsx
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useInfiniteCars } from "../hooks/use-infinite-cars";
import { CarCard } from "./car-card";
import { PackageOpen, SearchX, Loader2, Plus } from "lucide-react";

export function CarList({
  statuses,
  sort,
  search,
}: {
  statuses?: readonly string[] | string[];
  sort?: string;
  search?: string;
}) {
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteCars({ statuses, sort, search });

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

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="overflow-hidden rounded-2xl border border-line bg-canvas"
          >
            <div className="aspect-video w-full animate-pulse bg-inset" />
            <div className="space-y-3 p-4">
              <div className="h-3 w-16 animate-pulse rounded bg-inset" />
              <div className="h-5 w-32 animate-pulse rounded bg-inset" />
              <div className="h-3 w-24 animate-pulse rounded bg-inset" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-danger/25 bg-danger-light p-4">
        <p className="text-sm font-medium text-danger">
          Couldn&apos;t load inventory right now. Please refresh and try again.
        </p>
      </div>
    );
  }

  const cars = data?.pages.flatMap((page) => page.data) ?? [];

  if (cars.length === 0) {
    if (search?.trim()) {
      return (
        <div className="mx-auto my-8 max-w-md rounded-2xl border border-dashed border-line bg-canvas p-10 text-center select-none">
          <div className="mx-auto mb-3.5 grid size-10 place-items-center rounded-xl border border-line bg-card text-ink-muted">
            <SearchX className="size-5" strokeWidth={1.75} />
          </div>
          <p className="font-heading text-base font-bold tracking-tight text-ink">
            No matching cars
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            No results for &ldquo;{search}&rdquo;. Try a different make or model.
          </p>
        </div>
      );
    }

    return (
      <div className="mx-auto my-8 max-w-md rounded-2xl border border-dashed border-line bg-canvas p-10 text-center select-none">
        <div className="mx-auto mb-3.5 grid size-10 place-items-center rounded-xl border border-line bg-card text-ink-muted">
          <PackageOpen className="size-5" strokeWidth={1.75} />
        </div>
        <p className="font-heading text-base font-bold tracking-tight text-ink">
          No cars here yet
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          Add your first car to start tracking its documents, refurbishment, and sale.
        </p>
        <Link
          href="/owner/cars/add"
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98]"
        >
          <Plus className="size-3.5" strokeWidth={2.25} />
          <span>Add car</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {cars.map((car) => (
          <CarCard key={car.id} car={car} />
        ))}
      </div>

      {/* Infinite-scroll sentinel + status row */}
      <div ref={sentinelRef} className="flex items-center justify-center py-8">
        {isFetchingNextPage ? (
          <div className="flex items-center gap-2 text-xs font-medium text-ink-subtle">
            <Loader2 className="size-4 animate-spin" />
            <span>Loading more…</span>
          </div>
        ) : !hasNextPage ? (
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-subtle">
            End of list
          </p>
        ) : null}
      </div>
    </div>
  );
}
