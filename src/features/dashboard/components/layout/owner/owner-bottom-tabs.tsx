"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ownerNavItems } from "./nav-items";
import { useDashboardStats } from "@/src/features/dashboard/hooks/use-dashboard-stats";
import { Menu, X } from "lucide-react";

export function OwnerBottomTabs() {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const { data: stats } = useDashboardStats();
  const inStockCount = stats?.total_stock ?? 0;

  // Primary mobile bottom bar items: Dashboard, CRM, Inventory, Team
  const primaryItems = ownerNavItems.filter(
    (i) =>
      i.href !== "/owner/sales" &&
      i.href !== "/owner/booking" &&
      i.href !== "/owner/settings"
  );

  // Overflow items in "More" sheet: Sales, Booking, Settings
  const overflowItems = ownerNavItems.filter(
    (i) =>
      i.href === "/owner/sales" ||
      i.href === "/owner/booking" ||
      i.href === "/owner/settings"
  );

  const isOverflowActive = overflowItems.some((item) =>
    pathname.startsWith(item.href)
  );

  return (
    <>
      {/* Floating Mobile Pill Dock */}
      <div className="pointer-events-auto fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-full border border-line bg-card/95 shadow-float backdrop-blur-md select-none md:hidden">
        <nav aria-label="Mobile showroom navigation" className="flex h-14 items-center justify-around px-2">
          {primaryItems.map((item) => {
            const matchesRoute =
              item.href === "/owner/inventory"
                ? pathname.startsWith("/owner/inventory") || pathname.startsWith("/owner/cars")
                : pathname.startsWith(item.href);
            const active = matchesRoute && !isMoreOpen;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMoreOpen(false)}
                aria-current={active ? "page" : undefined}
                className={[
                  "relative flex h-full flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors",
                  active ? "text-ink" : "text-ink-subtle",
                ].join(" ")}
              >
                <div
                  className={[
                    "flex items-center justify-center rounded-full px-3.5 py-1 transition-colors",
                    active ? "bg-inset text-ink" : "bg-transparent text-ink-subtle",
                  ].join(" ")}
                >
                  <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.25 : 1.75} />
                </div>
                <span className="leading-none">{item.label}</span>

                {item.label === "Inventory" && (
                  <span className="absolute right-[20%] top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-card bg-cta px-1 font-mono text-[9px] font-bold tabular-nums text-cta-ink">
                    {inStockCount}
                  </span>
                )}
              </Link>
            );
          })}

          {/* More Menu Trigger */}
          <button
            type="button"
            onClick={() => setIsMoreOpen((prev) => !prev)}
            aria-expanded={isMoreOpen}
            className={[
              "flex h-full flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors",
              isMoreOpen || isOverflowActive ? "text-ink" : "text-ink-subtle",
            ].join(" ")}
          >
            <div
              className={[
                "flex items-center justify-center rounded-full px-3.5 py-1 transition-colors",
                isMoreOpen || isOverflowActive
                  ? "bg-inset text-ink"
                  : "bg-transparent text-ink-subtle",
              ].join(" ")}
            >
              {isMoreOpen ? (
                <X className="size-[18px]" strokeWidth={2.25} />
              ) : (
                <Menu className="size-[18px]" strokeWidth={isOverflowActive ? 2.25 : 1.75} />
              )}
            </div>
            <span className="leading-none">{isMoreOpen ? "Close" : "More"}</span>
          </button>
        </nav>
      </div>

      {/* Overflow Sheet */}
      {isMoreOpen && (
        <>
          <div
            onClick={() => setIsMoreOpen(false)}
            className="pointer-events-auto fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:hidden"
          />

          <div className="pointer-events-auto fixed bottom-22 left-4 right-4 z-40 mx-auto max-h-[55vh] max-w-md space-y-1.5 overflow-y-auto rounded-2xl border border-line bg-elevated p-3 shadow-float md:hidden">
            <div className="border-b border-line px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
              More
            </div>

            <div className="grid grid-cols-1 gap-1 pt-1">
              {overflowItems.map((item) => {
                const active = pathname.startsWith(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMoreOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                      active
                        ? "bg-inset text-ink"
                        : "text-ink-muted hover:bg-inset/60 hover:text-ink",
                    ].join(" ")}
                  >
                    <Icon
                      className="size-4 shrink-0 text-ink-subtle group-hover:text-ink"
                      strokeWidth={active ? 2 : 1.75}
                    />
                    <span>{item.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="ml-auto size-1.5 shrink-0 rounded-full bg-accent"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      )}
    </>
  );
}
