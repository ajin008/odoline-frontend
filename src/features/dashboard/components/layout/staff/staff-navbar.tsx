/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { UserMenu } from "../owner/user-menu";
import { ThemeToggle } from "@/src/components/ui/theme-toggle";

function getGreeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getSectionLabel(pathname: string): string | null {
  if (pathname === "/staff/dashboard") return null;
  if (pathname.startsWith("/staff/stock")) return "Inventory";
  if (pathname.startsWith("/staff/leads")) return "Leads";
  if (pathname.startsWith("/staff/follow-ups")) return "Follow-ups";
  if (pathname.startsWith("/staff/booking")) return "Bookings";
  if (pathname.startsWith("/staff/setting")) return "Settings";
  return "Showroom";
}

export function StaffNavbar() {
  const pathname = usePathname();
  const [greeting, setGreeting] = useState("Welcome back");
  const [clientDate, setClientDate] = useState("");

  useEffect(() => {
    const now = new Date();
    setGreeting(getGreeting(now.getHours()));
    setClientDate(
      now.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      })
    );
  }, []);

  const sectionLabel = getSectionLabel(pathname);

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-line bg-card/90 backdrop-blur-md transition-colors select-none">
      <div className="flex h-15 items-center justify-between gap-4 px-4 sm:px-6 lg:px-7">
        {/* Left: Mobile brand mark + Greeting or Breadcrumb */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/staff/dashboard"
            aria-label="Odoline Dashboard"
            className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-canvas md:hidden"
          >
            <Image
              src="/icons/icon-192.png"
              alt=""
              width={22}
              height={22}
              className="size-5.5 rounded-md object-contain"
            />
          </Link>

          {sectionLabel === null ? (
            <div className="min-w-0">
              <h1 className="truncate font-heading text-base font-extrabold tracking-[-0.02em] text-ink sm:text-lg">
                {greeting}
              </h1>
              {clientDate && (
                <p className="font-mono text-[11px] leading-tight text-ink-subtle">
                  {clientDate}
                </p>
              )}
            </div>
          ) : (
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-1.5 text-sm"
            >
              <Link
                href="/staff/dashboard"
                className="rounded-md font-medium text-ink-subtle transition-colors hover:text-ink"
              >
                Dashboard
              </Link>
              <ChevronRight className="size-3.5 shrink-0 text-ink-subtle" />
              <span className="truncate font-heading font-bold tracking-[-0.015em] text-ink">
                {sectionLabel}
              </span>
            </nav>
          )}
        </div>

        {/* Right: 1-click Theme Toggle + Account Menu */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
