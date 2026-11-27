"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useDashboardStats } from "../hooks/use-dashboard-stats";

export function DashboardStats() {
  const { data, isLoading, isError } = useDashboardStats();

  if (isError) return null;

  const statsList = [
    {
      label: "Total stock",
      value: data?.total_stock ?? 0,
      note: "Ready for sale",
      href: "/owner/inventory?tab=in_stock",
      featured: true,
    },
    {
      label: "Booked",
      value: data?.booked ?? 0,
      note: "Reserved by buyers",
      href: "/owner/inventory?tab=booked",
      featured: false,
    },
    {
      label: "In refurbishment",
      value: data?.in_refurbishment ?? 0,
      note: "Work in progress",
      href: "/owner/inventory?tab=in_refurbishment",
      featured: false,
    },
    {
      label: "Delivered",
      value: data?.delivered_this_month ?? 0,
      note: "This month",
      href: "/owner/inventory?tab=delivered",
      featured: false,
    },
  ];

  return (
    <section aria-label="Showroom stock summary" className="select-none">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {statsList.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className={[
              "group flex flex-col justify-between rounded-2xl border p-4 transition-colors sm:p-5",
              stat.featured
                ? "border-transparent bg-accent-light hover:border-line-focus"
                : "border-line bg-canvas hover:border-line-focus",
            ].join(" ")}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-ink-muted transition-colors group-hover:text-ink">
                {stat.label}
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-ink-subtle transition-all duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
            </div>

            <div className="mt-3 sm:mt-4">
              {isLoading ? (
                <div className="h-7 w-14 animate-pulse rounded-lg bg-inset" />
              ) : (
                <div className="font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink sm:text-[1.85rem]">
                  {stat.value}
                </div>
              )}
              <div className="mt-1.5 truncate text-[11px] text-ink-subtle">
                {stat.note}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
