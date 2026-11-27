"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { BookingStatus } from "../types/booking-types";
import { getBookingMilestones } from "../utils/booking-progress";
import { Check, XCircle, Lock } from "lucide-react";

interface BookingProgressBarProps {
  status: BookingStatus;
  cancelReason?: string | null;
  hasOrderForm?: boolean;
  bookingId?: string;
  basePath?: string;
}

export function BookingProgressBar({
  status,
  cancelReason,
  hasOrderForm = false,
  bookingId,
  basePath = "/staff/booking",
}: BookingProgressBarProps) {
  const pathname = usePathname();
  const { stages, isCancelled } = getBookingMilestones(status, hasOrderForm);

  if (isCancelled) {
    return (
      <div className="flex items-start gap-3.5 rounded-2xl border border-danger/25 bg-danger-light p-4 font-sans text-xs select-none sm:p-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-card text-danger">
          <XCircle className="size-4.5" strokeWidth={2} />
        </span>
        <div className="space-y-1">
          <div className="font-heading text-sm font-bold text-danger">
            Booking cancelled
          </div>
          <div className="text-xs leading-relaxed text-ink">
            {cancelReason
              ? `Reason: ${cancelReason}`
              : "This booking was marked as cancelled. No further stage actions are available."}
          </div>
        </div>
      </div>
    );
  }

  const activeIndex = stages.findIndex(
    (s) =>
      pathname &&
      (pathname.endsWith(`/${s.id}`) || pathname.includes(`/${s.id}/`))
  );

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-canvas p-4 font-sans select-none sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
          Booking stages
        </span>
        <span className="hidden text-xs text-ink-muted sm:inline">
          Select a stage to view or update documents
        </span>
        <span className="shrink-0 rounded-full bg-accent-light px-2.5 py-0.5 font-mono text-[10px] font-semibold text-accent sm:hidden">
          {activeIndex >= 0 ? `Step ${activeIndex + 1} of 4` : "4 steps"}
        </span>
      </div>

      {/* 4-Step Navigable Milestone Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {stages.map((stage, idx) => {
          const isDone = stage.state === "done";
          const isClickable = stage.isClickable;

          const stageHref =
            bookingId && isClickable
              ? `${basePath}/${bookingId}/${stage.id}`
              : null;

          const isActiveRoute = Boolean(
            pathname &&
              (pathname.endsWith(`/${stage.id}`) ||
                pathname.includes(`/${stage.id}/`))
          );

          const cardContent = (
            <div
              className={[
                "flex h-full items-center gap-2.5 rounded-xl border p-3 transition-all",
                isActiveRoute
                  ? "border-transparent bg-cta text-cta-ink shadow-bento"
                  : isDone
                    ? "border-line bg-card text-ink hover:border-line-focus"
                    : isClickable
                      ? "border-line bg-card/70 text-ink-muted hover:border-line-focus hover:bg-card hover:text-ink"
                      : "cursor-not-allowed border-line/60 bg-inset/60 text-ink-subtle opacity-55",
              ].join(" ")}
              title={!isClickable ? "Available after vehicle delivery" : undefined}
            >
              {/* Step Circle */}
              <span
                className={[
                  "grid size-7 shrink-0 place-items-center rounded-full font-mono text-[11px] font-bold",
                  isActiveRoute
                    ? "bg-cta-ink/15 text-cta-ink"
                    : isDone
                      ? "bg-success-light text-success"
                      : "border border-line bg-canvas text-ink-subtle",
                ].join(" ")}
              >
                {isDone ? (
                  <Check className="size-3.5" strokeWidth={2.5} />
                ) : !isClickable ? (
                  <Lock className="size-3" />
                ) : (
                  idx + 1
                )}
              </span>

              {/* Label + Status */}
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-xs font-bold leading-tight">
                    {stage.label}
                  </span>
                  {isActiveRoute && (
                    <span
                      aria-hidden="true"
                      className="size-1.5 shrink-0 rounded-full bg-highlight"
                    />
                  )}
                </div>
                <span
                  className={[
                    "block font-mono text-[10px] uppercase tracking-[0.08em]",
                    isActiveRoute
                      ? "text-cta-ink/75"
                      : isDone
                        ? "text-success"
                        : "text-ink-subtle",
                  ].join(" ")}
                >
                  {isActiveRoute
                    ? "Viewing"
                    : isDone
                      ? "Done"
                      : isClickable
                        ? "Open"
                        : "Locked"}
                </span>
              </div>
            </div>
          );

          if (stageHref) {
            return (
              <Link key={stage.id} href={stageHref} className="group block">
                {cardContent}
              </Link>
            );
          }

          return <div key={stage.id}>{cardContent}</div>;
        })}
      </div>
    </div>
  );
}
