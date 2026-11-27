"use client";

import { useState } from "react";
import { CalendarClock, CalendarCheck2, Clock, Sparkles, AlertTriangle } from "lucide-react";
import type { ShowroomSubscription } from "../api/config-api";

interface SubscriptionCardProps {
  subscription?: ShowroomSubscription | null;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function formatIstDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

function getCycleLabel(totalDays: number, plan: ShowroomSubscription["plan"]): string {
  if (plan === "trial") {
    return `${totalDays}-day trial`;
  }
  if (totalDays >= 350 && totalDays <= 380) {
    return "Annual billing";
  }
  if (totalDays >= 170 && totalDays <= 195) {
    return "6-month cycle";
  }
  if (totalDays >= 80 && totalDays <= 100) {
    return "Quarterly cycle";
  }
  if (totalDays >= 25 && totalDays <= 35) {
    return "Monthly cycle";
  }
  return `${totalDays}-day cycle`;
}

export function SubscriptionCard({ subscription }: SubscriptionCardProps) {
  const [nowMs] = useState(() => Date.now());

  if (!subscription) {
    return null;
  }

  const startMs = new Date(subscription.starts_at).getTime();
  const endMs = new Date(subscription.ends_at).getTime();

  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return null;
  }

  const totalMs = endMs - startMs;
  const elapsedMs = Math.max(0, Math.min(totalMs, nowMs - startMs));
  const remainingMs = Math.max(0, endMs - nowMs);

  const totalDays = Math.max(1, Math.round(totalMs / MS_PER_DAY));
  const daysRemaining = Math.ceil(remainingMs / MS_PER_DAY);
  const elapsedDays = Math.min(totalDays, Math.max(0, totalDays - daysRemaining));

  const progressPct = Math.max(0, Math.min(100, Math.round((elapsedMs / totalMs) * 100)));
  const remainingPct = Math.max(0, 100 - progressPct);
  const markerLeftPct = Math.max(2, Math.min(98, progressPct));

  const isExpired = nowMs >= endMs || subscription.status === "suspended";
  const isCritical = !isExpired && daysRemaining <= 7;
  const isWarning = !isExpired && !isCritical && daysRemaining <= 30;

  const statusBadge = isExpired
    ? {
        label: "Expired",
        classes: "bg-danger-light text-danger",
        dot: "bg-danger",
      }
    : isCritical
      ? {
          label: "Renew soon",
          classes: "bg-danger-light text-danger",
          dot: "bg-danger",
        }
      : isWarning
        ? {
            label: "Expiring soon",
            classes: "bg-warning-light text-warning",
            dot: "bg-warning",
          }
        : {
            label: "Active",
            classes: "bg-success-light text-success",
            dot: "bg-success",
          };

  const barColor =
    isExpired || isCritical
      ? "bg-danger"
      : isWarning
        ? "bg-warning"
        : "bg-accent";

  const endHighlightColor =
    isExpired || isCritical
      ? "text-danger"
      : isWarning
        ? "text-warning"
        : "text-ink";

  const remainingLabel = isExpired
    ? "Expired"
    : daysRemaining === 1
      ? "1 day"
      : `${daysRemaining} days`;

  const planTitle =
    subscription.plan === "trial" ? "Trial Plan" : "Standard Plan";
  const cycleLabel = getCycleLabel(totalDays, subscription.plan);

  return (
    <section className="space-y-5 rounded-2xl border border-line bg-canvas p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-3 border-b border-line pb-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-card text-ink">
            <CalendarClock className="size-4.5" strokeWidth={1.75} />
          </span>
          <div>
            <h2 className="font-heading text-base font-bold tracking-tight text-ink">
              Subscription &amp; plan
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Active showroom plan details and subscription ending timeline.
            </p>
          </div>
        </div>

        <span
          className={[
            "inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-3 py-1 text-xs font-semibold sm:self-auto",
            statusBadge.classes,
          ].join(" ")}
        >
          <span className={["size-1.5 rounded-full", statusBadge.dot].join(" ")} />
          <span>{statusBadge.label}</span>
        </span>
      </div>

      {/* 3-Metric Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {/* Current Plan */}
        <div className="flex flex-col justify-between gap-2 rounded-xl border border-line bg-card p-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
            Current plan
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-lg font-extrabold tracking-tight text-ink">
              {planTitle}
            </span>
            <span
              className={[
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em]",
                subscription.plan === "trial"
                  ? "bg-highlight text-ink"
                  : "bg-accent-light text-accent",
              ].join(" ")}
            >
              <Sparkles className="size-2.5" />
              {subscription.plan}
            </span>
          </div>
          <span className="text-[11px] text-ink-muted">{cycleLabel}</span>
        </div>

        {/* Time Remaining */}
        <div className="flex flex-col justify-between gap-2 rounded-xl border border-line bg-card p-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
            Time remaining
          </span>
          <div className="flex items-baseline gap-1.5">
            <span
              className={[
                "font-heading text-2xl font-extrabold tracking-tight tabular-nums",
                endHighlightColor,
              ].join(" ")}
            >
              {remainingLabel}
            </span>
            {!isExpired && (
              <span className="text-xs font-medium text-ink-muted">left</span>
            )}
          </div>
          <span className="text-[11px] text-ink-muted tabular-nums">
            Day {elapsedDays} of {totalDays} total
          </span>
        </div>

        {/* Ends On */}
        <div className="flex flex-col justify-between gap-2 rounded-xl border border-line bg-card p-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
            {isExpired ? "Ended on" : "Ends on"}
          </span>
          <span
            className={[
              "font-heading text-lg font-extrabold tracking-tight tabular-nums",
              endHighlightColor,
            ].join(" ")}
          >
            {formatIstDate(subscription.ends_at)}
          </span>
          <span className="text-[11px] text-ink-muted">
            Started {formatIstDate(subscription.starts_at)}
          </span>
        </div>
      </div>

      {/* Ending Timeline */}
      <div className="space-y-4 rounded-xl border border-line bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Clock className="size-3.5 text-ink-subtle" />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
              Ending timeline
            </span>
          </div>
          <span className="font-mono text-[11px] font-semibold text-ink-muted tabular-nums">
            {progressPct}% elapsed · {remainingPct}% remaining
          </span>
        </div>

        {/* Continuous Progress Rail with Today Marker */}
        <div className="relative py-1.5">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-inset">
            <div
              className={["h-full rounded-full transition-all duration-500", barColor].join(" ")}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div
            className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${markerLeftPct}%` }}
            aria-hidden="true"
          >
            <span className="block size-4 rounded-full border-2 border-card bg-ink shadow-bento" />
          </div>
        </div>

        {/* Timeline Milestones */}
        <div className="grid grid-cols-2 gap-3 pt-0.5 sm:grid-cols-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              <span className="size-1.5 rounded-full bg-ink-muted" />
              <span>Started</span>
            </div>
            <p className="text-xs font-semibold text-ink tabular-nums">
              {formatIstDate(subscription.starts_at)}
            </p>
          </div>

          <div className="hidden space-y-0.5 text-center sm:block">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              <span className="size-1.5 rounded-full bg-ink" />
              <span>Today</span>
            </div>
            <p className="text-xs font-semibold text-ink tabular-nums">
              {formatIstDate(new Date(nowMs).toISOString())}
            </p>
          </div>

          <div className="space-y-0.5 text-right">
            <div className="inline-flex items-center justify-end gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              <CalendarCheck2 className="size-3 text-ink-subtle" />
              <span>{isExpired ? "Ended" : "Ends on"}</span>
            </div>
            <p
              className={[
                "text-xs font-bold tabular-nums",
                endHighlightColor,
              ].join(" ")}
            >
              {formatIstDate(subscription.ends_at)}
            </p>
          </div>
        </div>
      </div>

      {/* Renewal Note */}
      <div className="flex items-start gap-2.5 border-t border-line pt-4 text-xs text-ink-muted">
        {isExpired || isCritical || isWarning ? (
          <AlertTriangle
            className={[
              "mt-0.5 size-4 shrink-0",
              isExpired || isCritical ? "text-danger" : "text-warning",
            ].join(" ")}
          />
        ) : (
          <CalendarClock className="mt-0.5 size-4 shrink-0 text-ink-subtle" />
        )}
        <p className="leading-relaxed">
          {isExpired
            ? "Your subscription period has ended. Reach out to Odoline support to renew and keep your showroom active."
            : isCritical || isWarning
              ? `Your subscription ends in ${remainingLabel} on ${formatIstDate(subscription.ends_at)}. Contact Odoline support to renew early and avoid any interruption.`
              : "Your showroom subscription is active and in good standing. Reach out to Odoline support anytime to extend or renew your plan."}
        </p>
      </div>
    </section>
  );
}
