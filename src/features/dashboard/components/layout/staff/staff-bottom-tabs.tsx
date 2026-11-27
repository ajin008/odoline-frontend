"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Car,
  Users,
  CalendarCheck,
  Clock,
  Settings,
  Plus,
  Menu,
  X,
} from "lucide-react";
import { LeadModal } from "@/src/features/leads/components/lead-modal";

export function StaffBottomTabs() {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isCreateLeadOpen, setIsCreateLeadOpen] = useState(false);

  const overflowItems = [
    { href: "/staff/follow-ups", label: "Follow-ups", icon: Clock },
    { href: "/staff/booking", label: "Bookings", icon: CalendarCheck },
    { href: "/staff/setting", label: "Settings", icon: Settings },
  ];

  const isOverflowActive = overflowItems.some((item) =>
    pathname.startsWith(item.href)
  );

  const isDashboard = pathname === "/staff/dashboard" && !isMoreOpen;
  const isStock = pathname.startsWith("/staff/stock") && !isMoreOpen;
  const isLeads = pathname.startsWith("/staff/leads") && !isMoreOpen;

  return (
    <>
      {/* Floating Mobile Pill Dock with Center Add-Lead CTA */}
      <div className="pointer-events-auto fixed bottom-4 left-3 right-3 z-50 mx-auto max-w-md rounded-full border border-line bg-card/95 shadow-float backdrop-blur-md select-none md:hidden">
        <nav aria-label="Mobile staff navigation" className="flex h-14 items-center justify-between px-2.5">
          {/* 1. Dashboard */}
          <Link
            href="/staff/dashboard"
            onClick={() => setIsMoreOpen(false)}
            aria-current={isDashboard ? "page" : undefined}
            className={[
              "flex h-full flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors",
              isDashboard ? "text-ink" : "text-ink-subtle",
            ].join(" ")}
          >
            <div
              className={[
                "flex items-center justify-center rounded-full px-3 py-1 transition-colors",
                isDashboard ? "bg-inset text-ink" : "bg-transparent text-ink-subtle",
              ].join(" ")}
            >
              <LayoutDashboard className="size-[18px] shrink-0" strokeWidth={isDashboard ? 2.25 : 1.75} />
            </div>
            <span className="leading-none">Dashboard</span>
          </Link>

          {/* 2. Inventory */}
          <Link
            href="/staff/stock"
            onClick={() => setIsMoreOpen(false)}
            aria-current={isStock ? "page" : undefined}
            className={[
              "flex h-full flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors",
              isStock ? "text-ink" : "text-ink-subtle",
            ].join(" ")}
          >
            <div
              className={[
                "flex items-center justify-center rounded-full px-3 py-1 transition-colors",
                isStock ? "bg-inset text-ink" : "bg-transparent text-ink-subtle",
              ].join(" ")}
            >
              <Car className="size-[18px] shrink-0" strokeWidth={isStock ? 2.25 : 1.75} />
            </div>
            <span className="leading-none">Stock</span>
          </Link>

          {/* 3. Center Quick Add Lead Button */}
          <div className="-mt-5 flex shrink-0 items-center justify-center px-1">
            <button
              type="button"
              onClick={() => {
                setIsMoreOpen(false);
                setIsCreateLeadOpen(true);
              }}
              title="Add new lead"
              aria-label="Add new lead"
              className="flex size-12 cursor-pointer items-center justify-center rounded-full border-2 border-card bg-cta text-cta-ink shadow-float transition-transform hover:scale-105 active:scale-95"
            >
              <Plus className="size-5.5" strokeWidth={2.5} />
            </button>
          </div>

          {/* 4. Leads */}
          <Link
            href="/staff/leads"
            onClick={() => setIsMoreOpen(false)}
            aria-current={isLeads ? "page" : undefined}
            className={[
              "flex h-full flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors",
              isLeads ? "text-ink" : "text-ink-subtle",
            ].join(" ")}
          >
            <div
              className={[
                "flex items-center justify-center rounded-full px-3 py-1 transition-colors",
                isLeads ? "bg-inset text-ink" : "bg-transparent text-ink-subtle",
              ].join(" ")}
            >
              <Users className="size-[18px] shrink-0" strokeWidth={isLeads ? 2.25 : 1.75} />
            </div>
            <span className="leading-none">Leads</span>
          </Link>

          {/* 5. More */}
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
                "flex items-center justify-center rounded-full px-3 py-1 transition-colors",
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

      {/* Add Lead Modal */}
      <LeadModal
        isOpen={isCreateLeadOpen}
        onClose={() => setIsCreateLeadOpen(false)}
      />
    </>
  );
}
