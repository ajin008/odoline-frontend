// features/platform-auth/components/platform-dashboard-shell.tsx
"use client";

import Image from "next/image";
import { Building2, LogOut } from "lucide-react";
import { ThemeToggle } from "@/src/components/ui/theme-toggle";
import { usePlatformLogout } from "../hooks/use-platform-logout";
import { usePlatformMe } from "../hooks/use-platform-me";

/**
 * The signed-in admin frame: header (brand, name, theme, logout), a nav
 * placeholder, and the page content. Rendered only inside <PlatformGuard>.
 */
export function PlatformDashboardShell({ children }: { children: React.ReactNode }) {
  const { data: admin } = usePlatformMe();
  const logout = usePlatformLogout();

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="inline-flex items-center gap-2.5 font-heading text-lg font-extrabold tracking-tight">
            <Image src="/icons/icon-192.png" alt="" width={28} height={28} priority className="size-7 rounded-lg" />
            Odoline
            <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
              Admin
            </span>
          </div>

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
            Manage
          </div>
          <ul>
            <li>
              <span
                aria-disabled="true"
                className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-subtle"
              >
                <Building2 className="size-4" aria-hidden="true" />
                Showrooms
                <span className="ml-auto rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]">
                  Coming soon
                </span>
              </span>
            </li>
          </ul>
        </nav>

        <main id="main" className="flex-1 px-5 py-8 sm:px-8 md:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
