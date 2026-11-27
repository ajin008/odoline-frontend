"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ownerNavItems } from "./nav-items";
import { useDashboardStats } from "@/src/features/dashboard/hooks/use-dashboard-stats";
import { BRAND } from "@/src/config/brand";

export function OwnerSidebar() {
  const pathname = usePathname();
  const { data: stats } = useDashboardStats();
  const inStockCount = stats?.total_stock ?? 0;

  return (
    <aside className="relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-footer-line bg-footer text-footer-ink shadow-bento select-none">
      {/* Subtle odometer tick strip matching the login brand panel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 flex h-2.5 items-start justify-between px-4 text-footer-muted opacity-25"
      >
        {Array.from({ length: 21 }, (_, i) => (
          <span
            key={i}
            className={`w-px bg-current ${i % 5 === 0 ? "h-2.5" : "h-1.5"}`}
          />
        ))}
      </div>

      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-footer-line px-5 pt-1">
        <Link
          href="/owner/dashboard"
          className="inline-flex items-center gap-2.5 rounded-lg font-heading text-[17px] font-extrabold tracking-tight text-footer-ink transition-opacity hover:opacity-90"
        >
          <Image
            src="/icons/icon-192.png"
            alt="Odoline"
            width={28}
            height={28}
            className="size-7 rounded-lg object-contain"
            priority
          />
          <span>Odoline</span>
        </Link>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-footer-muted">
          Owner
        </span>
      </div>

      {/* Primary Navigation (preserves full 7-item order) */}
      <nav aria-label="Showroom navigation" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {ownerNavItems.map((item) => {
            const active =
              item.href === "/owner/inventory"
                ? pathname.startsWith("/owner/inventory") || pathname.startsWith("/owner/cars")
                : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13px] transition-all duration-150 active:scale-[0.98]",
                    active
                      ? "bg-footer-ink font-bold text-footer shadow-bento"
                      : "font-medium text-footer-muted hover:bg-footer-line hover:text-footer-ink",
                  ].join(" ")}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon
                      className={[
                        "size-4 shrink-0 transition-colors",
                        active ? "text-footer" : "text-footer-muted group-hover:text-footer-ink",
                      ].join(" ")}
                      strokeWidth={active ? 2.25 : 1.75}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.label === "Inventory" && (
                    <span
                      className={[
                        "rounded-full px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums",
                        active
                          ? "bg-footer/10 text-footer"
                          : "bg-footer-line text-footer-muted group-hover:text-footer-ink",
                      ].join(" ")}
                    >
                      {inStockCount}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Showroom Footer Context */}
      <div className="border-t border-footer-line px-4 py-3.5">
        <div className="flex items-center gap-2.5 rounded-xl border border-footer-line px-3 py-2">
          <span className="size-2 shrink-0 rounded-full bg-success" aria-hidden="true" />
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-footer-ink">
              Main Showroom
            </div>
            <div className="truncate font-mono text-[10px] text-footer-muted">
              {BRAND.companyName}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
