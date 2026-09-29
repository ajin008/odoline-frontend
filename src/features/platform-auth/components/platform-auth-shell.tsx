// features/platform-auth/components/platform-auth-shell.tsx
// Page frame for every /platform screen: brand + "Admin" badge, theme toggle,
// centered content. No tenant navigation, no tenant data.
import Image from "next/image";
import { ThemeToggle } from "@/src/components/ui/theme-toggle";

export function PlatformAuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas px-5 py-5 text-ink sm:px-8 sm:py-7">
      <header className="mx-auto flex w-full max-w-md items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2.5 font-heading text-lg font-extrabold tracking-tight">
          <Image src="/icons/icon-192.png" alt="" width={28} height={28} priority className="size-7 rounded-lg" />
          Odoline
          <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink-muted">
            Admin
          </span>
        </div>
        <ThemeToggle />
      </header>

      <main id="main" className="flex flex-1 items-center justify-center py-10 sm:py-14">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="mx-auto w-full max-w-md text-center text-xs text-ink-subtle">
        Platform administration · authorised staff only
      </footer>
    </div>
  );
}
