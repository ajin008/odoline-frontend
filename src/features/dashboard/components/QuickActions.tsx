"use client";

import Link from "next/link";
import { Plus, ArrowRight, Car } from "lucide-react";

export function QuickActions() {
  return (
    <section aria-label="Quick actions" className="select-none">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-canvas p-4 sm:flex-row sm:items-center sm:px-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-card text-ink">
            <Car className="size-4.5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-[15px] font-bold tracking-tight text-ink">
              Add a car to stock
            </h2>
            <p className="truncate text-xs text-ink-muted">
              Record purchase price, seller details, and vehicle documents.
            </p>
          </div>
        </div>

        <Link
          href="/owner/cars/add"
          className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-cta px-4 py-2.5 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] sm:text-[13px]"
        >
          <Plus className="size-4" strokeWidth={2.25} />
          <span>Add car</span>
          <ArrowRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
