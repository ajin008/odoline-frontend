"use client";

import Link from "next/link";
import type { BookingListItem, BookingTab } from "../types/booking-types";
import {
  getBookingStatusConfig,
  getRcTransferBadgeConfig,
  getBalanceOverdueBadgeConfig,
} from "../utils/booking-status-map";
import { Phone, Calendar, ChevronRight } from "lucide-react";

interface BookingCardProps {
  booking: BookingListItem;
  activeTab?: BookingTab;
  basePath?: string;
}

function formatCurrency(amountStr: string | null | undefined): string {
  if (!amountStr) return "₹0";
  const num = Number(amountStr);
  if (isNaN(num)) return amountStr;
  return `₹${num.toLocaleString("en-IN")}`;
}

function formatDateIST(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Desktop Table Row View */
export function BookingCard({
  booking,
  basePath = "/staff/booking",
}: BookingCardProps) {
  const statusConfig = getBookingStatusConfig(booking.status);
  const isCancelled = booking.status === "cancelled";
  const isDelivered = booking.status === "delivered";
  const isCompleted = booking.status === "closed";
  const detailHref = `${basePath}/${booking.id}`;

  const agreedNum = Number(booking.agreed_price || 0);
  const paidNum = Number(booking.amount_paid || 0);

  const pctPaid =
    agreedNum > 0
      ? Math.min(100, Math.max(0, Math.round((paidNum / agreedNum) * 100)))
      : 0;

  const dateLabel = isCancelled
    ? `Cancelled ${formatDateIST(booking.cancelled_at)}`
    : isDelivered
      ? `Delivered ${formatDateIST(booking.car?.delivered_at || booking.updated_at)}`
      : isCompleted
        ? `Closed ${formatDateIST(booking.car?.closed_at || booking.updated_at)}`
        : formatDateIST(booking.prebooked_at);

  const rcBadge = isDelivered
    ? getRcTransferBadgeConfig(booking.car?.delivered_at, booking.updated_at)
    : null;

  const balanceOverdueBadge = getBalanceOverdueBadgeConfig(
    booking.status,
    booking.prebooked_at,
    booking.balance_due_days,
    booking.balance_due
  );

  return (
    <tr className="group cursor-pointer transition-colors hover:bg-card/80">
      {/* Col 1: Booking Ref */}
      <td className="whitespace-nowrap px-3.5 py-3.5 font-sans">
        <Link href={detailHref} className="block">
          <div className="font-mono text-xs font-bold text-accent group-hover:underline">
            {booking.booking_number}
          </div>
          <div className="mt-0.5 flex items-center gap-1 whitespace-nowrap font-mono text-[11px] text-ink-subtle">
            <Calendar className="size-3 shrink-0" />
            <span>{dateLabel}</span>
          </div>
          {booking.rep?.name && (
            <div className="mt-1.5">
              <span className="inline-flex items-center whitespace-nowrap rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-semibold text-accent">
                By {booking.rep.name}
              </span>
            </div>
          )}
          {isCancelled && booking.cancel_reason && (
            <div className="mt-1 max-w-[150px] truncate text-[10px] font-medium text-danger">
              {booking.cancel_reason}
            </div>
          )}
        </Link>
      </td>

      {/* Col 2: Buyer */}
      <td className="px-3.5 py-3.5 font-sans">
        <Link href={detailHref} className="block max-w-[160px] space-y-0.5">
          <div className="truncate text-xs font-semibold text-ink transition-colors group-hover:text-accent">
            {booking.customer?.name || "Buyer unlinked"}
          </div>
          {booking.customer?.phone && (
            <div className="flex items-center gap-1 whitespace-nowrap font-mono text-[11px] text-ink-muted">
              <Phone className="size-3 shrink-0 text-ink-subtle" />
              <span>{booking.customer.phone}</span>
            </div>
          )}
        </Link>
      </td>

      {/* Col 3: Vehicle */}
      <td className="px-3.5 py-3.5 font-sans">
        <Link href={detailHref} className="block max-w-[180px] space-y-1">
          <div className="truncate font-heading text-xs font-bold text-ink">
            {booking.car
              ? `${booking.car.year} ${booking.car.make} ${booking.car.model}`
              : "Vehicle unlinked"}
          </div>
          {booking.car?.reg_number && (
            <span className="inline-block whitespace-nowrap rounded-md border border-line bg-card px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink-muted">
              {booking.car.reg_number}
            </span>
          )}
        </Link>
      </td>

      {/* Col 4: Payment */}
      <td className="px-3.5 py-3.5 font-sans">
        <Link href={detailHref} className="block min-w-[175px]">
          {isCancelled ? (
            <div className="space-y-1 rounded-xl border border-danger/20 bg-danger-light/60 p-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-ink-muted">
                  Advance{" "}
                  <strong className="font-mono font-semibold tabular-nums text-ink">
                    {formatCurrency(booking.advance_total || booking.amount_paid)}
                  </strong>
                </span>
                <span className="text-ink-muted">
                  Refunded{" "}
                  <strong className="font-mono font-semibold tabular-nums text-ink">
                    {formatCurrency(booking.refunded_total)}
                  </strong>
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-danger/15 pt-1 text-[11px]">
                <span className="font-semibold text-danger">Retained</span>
                <strong className="font-mono text-xs font-bold tabular-nums text-danger">
                  {formatCurrency(booking.amount_retained)}
                </strong>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-heading font-bold tabular-nums text-ink">
                  {formatCurrency(booking.agreed_price)}
                </span>
                <span className="text-[11px]">
                  <strong className="font-mono font-semibold tabular-nums text-success">
                    {formatCurrency(booking.amount_paid)}
                  </strong>{" "}
                  <span className="text-ink-subtle">paid</span>
                </span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-inset">
                <div
                  className="h-full rounded-full bg-success transition-all duration-300"
                  style={{ width: `${pctPaid}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-ink-subtle">
                <span>
                  Balance{" "}
                  <strong className="font-mono font-semibold tabular-nums text-warning">
                    {formatCurrency(booking.balance_due)}
                  </strong>
                </span>
                <span className="font-mono text-[10px] font-medium tabular-nums text-ink-muted">
                  {pctPaid}%
                </span>
              </div>
            </div>
          )}
        </Link>
      </td>

      {/* Col 5: Status */}
      <td className="whitespace-nowrap px-3.5 py-3.5 font-sans">
        <Link href={detailHref} className="block space-y-1">
          <span
            className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusConfig.badgeColor}`}
          >
            {statusConfig.label}
          </span>
          {rcBadge && (
            <div>
              <span
                className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] ${rcBadge.badgeColor}`}
              >
                {rcBadge.label}
              </span>
            </div>
          )}
          {balanceOverdueBadge && (
            <div>
              <span
                className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] ${balanceOverdueBadge.badgeColor}`}
              >
                {balanceOverdueBadge.label}
              </span>
            </div>
          )}
        </Link>
      </td>

      {/* Col 6: Action */}
      <td className="w-9 px-3 py-3.5 text-right font-sans">
        <Link href={detailHref} className="inline-flex items-center justify-end">
          <ChevronRight className="size-4 text-ink-subtle transition-all group-hover:translate-x-0.5 group-hover:text-ink" />
        </Link>
      </td>
    </tr>
  );
}

/** Mobile Card View */
export function MobileBookingCard({
  booking,
  basePath = "/staff/booking",
}: BookingCardProps) {
  const statusConfig = getBookingStatusConfig(booking.status);
  const isCancelled = booking.status === "cancelled";
  const isDelivered = booking.status === "delivered";
  const isCompleted = booking.status === "closed";
  const detailHref = `${basePath}/${booking.id}`;

  const agreedNum = Number(booking.agreed_price || 0);
  const paidNum = Number(booking.amount_paid || 0);

  const pctPaid =
    agreedNum > 0
      ? Math.min(100, Math.max(0, Math.round((paidNum / agreedNum) * 100)))
      : 0;

  const dateLabel = isCancelled
    ? `Cancelled ${formatDateIST(booking.cancelled_at)}`
    : isDelivered
      ? `Delivered ${formatDateIST(booking.car?.delivered_at || booking.updated_at)}`
      : isCompleted
        ? `Closed ${formatDateIST(booking.car?.closed_at || booking.updated_at)}`
        : formatDateIST(booking.prebooked_at);

  const rcBadge = isDelivered
    ? getRcTransferBadgeConfig(booking.car?.delivered_at, booking.updated_at)
    : null;

  const balanceOverdueBadge = getBalanceOverdueBadgeConfig(
    booking.status,
    booking.prebooked_at,
    booking.balance_due_days,
    booking.balance_due
  );

  return (
    <Link
      href={detailHref}
      className="group block space-y-3 rounded-2xl border border-line bg-canvas p-4 font-sans transition-colors hover:border-line-focus select-none"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-xs font-bold text-accent">
            {booking.booking_number}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusConfig.badgeColor}`}
          >
            {statusConfig.label}
          </span>
          {rcBadge && (
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] ${rcBadge.badgeColor}`}
            >
              {rcBadge.label}
            </span>
          )}
          {balanceOverdueBadge && (
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] ${balanceOverdueBadge.badgeColor}`}
            >
              {balanceOverdueBadge.label}
            </span>
          )}
          {booking.rep?.name && (
            <span className="inline-flex items-center rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-semibold text-accent">
              By {booking.rep.name}
            </span>
          )}
        </div>
        <span className="flex items-center gap-1 font-mono text-[11px] text-ink-subtle">
          <Calendar className="size-3" />
          <span>{dateLabel}</span>
        </span>
      </div>

      {isCancelled && booking.cancel_reason && (
        <div className="rounded-xl bg-danger-light px-3 py-1.5 text-[11px] font-medium text-danger">
          Reason: {booking.cancel_reason}
        </div>
      )}

      {/* Buyer & Vehicle Grid */}
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-card p-3 text-xs">
        <div className="min-w-0 space-y-0.5">
          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-subtle">
            Buyer
          </div>
          <div className="truncate font-semibold text-ink">
            {booking.customer?.name || "Buyer unlinked"}
          </div>
          {booking.customer?.phone && (
            <div className="flex items-center gap-1 font-mono text-[11px] text-ink-muted">
              <Phone className="size-3 shrink-0 text-ink-subtle" />
              <span className="truncate">{booking.customer.phone}</span>
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-0.5">
          <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-subtle">
            Vehicle
          </div>
          <div className="truncate font-heading font-bold text-ink">
            {booking.car
              ? `${booking.car.year} ${booking.car.make} ${booking.car.model}`
              : "Vehicle unlinked"}
          </div>
          {booking.car?.reg_number && (
            <span className="inline-block rounded-md border border-line bg-canvas px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink-muted">
              {booking.car.reg_number}
            </span>
          )}
        </div>
      </div>

      {/* Payment Box */}
      {isCancelled ? (
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-line bg-card p-3 text-center text-xs">
          <div className="space-y-0.5">
            <div className="font-mono text-[10px] uppercase text-ink-subtle">
              Advance
            </div>
            <div className="font-mono text-xs font-semibold tabular-nums text-ink">
              {formatCurrency(booking.advance_total || booking.amount_paid)}
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="font-mono text-[10px] uppercase text-danger">
              Retained
            </div>
            <div className="font-mono text-xs font-bold tabular-nums text-danger">
              {formatCurrency(booking.amount_retained)}
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="font-mono text-[10px] uppercase text-ink-subtle">
              Refunded
            </div>
            <div className="font-mono text-xs font-semibold tabular-nums text-ink-muted">
              {formatCurrency(booking.refunded_total)}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-heading font-bold tabular-nums text-ink">
              {formatCurrency(booking.agreed_price)}
            </span>
            <span className="text-[11px]">
              <strong className="font-mono font-semibold tabular-nums text-success">
                {formatCurrency(booking.amount_paid)}
              </strong>{" "}
              <span className="text-ink-subtle">paid</span>
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-inset">
            <div
              className="h-full rounded-full bg-success transition-all duration-300"
              style={{ width: `${pctPaid}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-ink-subtle">
            <span>
              Balance{" "}
              <strong className="font-mono font-semibold tabular-nums text-warning">
                {formatCurrency(booking.balance_due)}
              </strong>
            </span>
            <span className="font-mono text-[10px] font-medium tabular-nums text-ink-muted">
              {pctPaid}% collected
            </span>
          </div>
        </div>
      )}
    </Link>
  );
}
