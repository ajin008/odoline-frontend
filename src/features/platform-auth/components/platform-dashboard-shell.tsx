// features/platform-auth/components/platform-dashboard-shell.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, LayoutDashboard, LogOut } from "lucide-react";
import { ThemeToggle } from "@/src/components/ui/theme-toggle";
import { usePlatformLogout } from "../hooks/use-platform-logout";
import { usePlatformMe } from "../hooks/use-platform-me";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/platform",
    icon: LayoutDashboard,
    isActive: (pathname: string) => pathname === "/platform",
  },
  {
    label: "Showrooms",
    href: "/platform/showrooms",
    icon: Building2,
    isActive: (pathname: string) => pathname.startsWith("/platform/showrooms"),
  },
] as const;

/**
 * The signed-in admin frame: header (brand, name, theme, logout), 2-item
 * sidebar (Dashboard, Showrooms), and page content. Rendered only inside <PlatformGuard>.
 */
export function PlatformDashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: admin } = usePlatformMe();
  const logout = usePlatformLogout();

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/platform"
            className="inline-flex items-center gap-2.5 font-heading text-lg font-extrabold tracking-tight"
          >
            <Image src="/icons/icon-192.png" alt="" width={28} height={28} priority className="size-7 rounded-lg" />
            Odoline
            <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
              Admin
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            {admin && (
              <span className="hidden max-w-48 truncate text-sm font-medium text-ink-muted sm:block">
                {admin.name}
              </span>
            )}
            <ThemeToggle />
            <button
              type="button"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-line bg-card px-3 text-sm font-semibold text-ink transition-colors hover:bg-inset disabled:cursor-wait disabled:opacity-60"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">{logout.isPending ? "Logging out…" : "Log out"}</span>
              <span className="sr-only sm:hidden">Log out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col md:flex-row">
        <nav
          aria-label="Admin sections"
          className="border-b border-line px-5 py-3 sm:px-8 md:w-60 md:shrink-0 md:border-r md:border-b-0 md:px-4 md:py-6"
        >
          <div className="mb-2 hidden px-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle md:block">
            Admin
          </div>
          <ul className="flex gap-1.5 md:flex-col">
            {NAV_ITEMS.map((item) => {
              const active = item.isActive(pathname);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-inset text-ink"
                        : "text-ink-muted hover:bg-inset/60 hover:text-ink"
                    }`}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <main id="main" className="flex-1 px-5 py-8 sm:px-8 md:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
