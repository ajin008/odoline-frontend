// app/subscription-expired/page.tsx
// Shown to showroom owners/staff when their showroom is shut down (403 TENANT_SUSPENDED).
// Intentionally makes ZERO API calls on mount so it never loops.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Subscription Expired — Odoline",
  robots: { index: false, follow: false },
};

export default function SubscriptionExpiredPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <header className="border-b border-line bg-canvas/90">
        <div className="mx-auto flex h-16 max-w-5xl items-center px-5 sm:px-8">
          <div className="inline-flex items-center gap-2.5 font-heading text-lg font-extrabold tracking-tight">
            <Image
              src="/icons/icon-192.png"
              alt=""
              width={28}
              height={28}
              priority
              className="size-7 rounded-lg"
            />
            Odoline
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-5 py-12">
        <section className="w-full max-w-md rounded-[1.75rem] border border-line bg-inset p-1.5 shadow-float sm:p-2">
          <div className="rounded-[1.35rem] border border-line bg-card p-6 text-center sm:p-8">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl border border-danger/20 bg-danger-light text-danger">
              <ShieldAlert className="size-6" aria-hidden="true" />
            </div>

            <div className="mt-5 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
              Access Paused
            </div>

            <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-[1.75rem]">
              Subscription expired
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Your showroom&apos;s Odoline subscription has ended or been paused. Please contact Odoline support to renew and reactivate your account.
            </p>

            <div className="mt-5 rounded-xl border border-line bg-inset px-4 py-3 text-xs font-medium text-ink-muted">
              All of your showroom data (cars, leads, bookings, and documents) is completely safe and untouched.
            </div>

            <div className="mt-6">
              <Link
                href="/login"
                className="inline-flex h-11 w-full items-center justify-center rounded-2xl bg-cta px-5 text-sm font-semibold text-cta-ink shadow-bento transition-colors hover:bg-cta-hover"
              >
                Back to Login
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
