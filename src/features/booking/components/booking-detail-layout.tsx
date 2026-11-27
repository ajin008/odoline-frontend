"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import { useBooking } from "../hooks/use-booking";
import { useBookingOrder } from "../hooks/use-booking-order";
import {
  getBookingStatusConfig,
  getRcTransferBadgeConfig,
  getBalanceOverdueBadgeConfig,
} from "../utils/booking-status-map";
import { BookingProgressBar } from "./booking-progress-bar";
import { CancelBookingModal } from "./cancel-booking-modal";
import {
  ArrowLeft,
  User,
  Calendar,
  ExternalLink,
  ChevronRight,
  XCircle,
  AlertTriangle,
} from "lucide-react";

interface BookingDetailLayoutProps {
  bookingId: string;
  readOnly?: boolean;
  basePath?: string;
  children: React.ReactNode;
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

function getInitials(name: string | null | undefined): string {
  if (!name) return "CU";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function BookingDetailLayout({
  bookingId,
  readOnly = false,
  basePath = "/staff/booking",
  children,
}: BookingDetailLayoutProps) {
  const pathname = usePathname();
  const { data: booking, isLoading, isError } = useBooking(bookingId);
  const { data: order } = useBookingOrder(bookingId);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="w-full animate-pulse space-y-5 font-sans select-none">
        <div className="h-5 w-40 rounded bg-inset" />
        <div className="h-24 rounded-2xl border border-line bg-canvas" />
        <div className="h-24 rounded-2xl border border-line bg-canvas" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="h-48 rounded-2xl border border-line bg-canvas" />
            <div className="h-48 rounded-2xl border border-line bg-canvas" />
          </div>
          <div className="space-y-4 lg:col-span-4">
            <div className="h-36 rounded-2xl border border-line bg-canvas" />
            <div className="h-36 rounded-2xl border border-line bg-canvas" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="w-full space-y-5 font-sans select-none">
        <Link
          href={basePath}
          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to bookings</span>
        </Link>

        <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-danger/25 bg-danger-light p-8 text-center">
          <div className="mx-auto grid size-10 place-items-center rounded-xl bg-card text-danger">
            <AlertTriangle className="size-5" />
          </div>
          <div className="space-y-1">
            <h2 className="font-heading text-base font-bold text-ink">
              Booking not found
            </h2>
            <p className="text-xs text-ink-muted">
              This booking doesn&apos;t exist or you don&apos;t have access to it.
            </p>
          </div>
          <Link
            href={basePath}
            className="inline-flex items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover"
          >
            Return to bookings
          </Link>
        </div>
      </div>
    );
  }

  const statusConfig = getBookingStatusConfig(booking.status);

  const leadHref = readOnly
    ? booking.lead?.id
      ? `/owner/crm/leads/${booking.lead.id}`
      : `/owner/crm`
    : booking.lead?.id
      ? `/staff/leads/${booking.lead.id}`
      : null;

  const carHref = readOnly
    ? booking.car?.id
      ? `/owner/cars/${booking.car.id}/intake`
      : `/owner/inventory`
    : booking.car?.id
      ? `/staff/stock/${booking.car.id}`
      : null;

  let currentStageName = "Agreement";
  if (pathname?.endsWith("/order") || pathname?.includes("/order/")) {
    currentStageName = "Order form";
  } else if (
    pathname?.endsWith("/settlement") ||
    pathname?.includes("/settlement/") ||
    pathname?.endsWith("/delivery") ||
    pathname?.includes("/delivery/")
  ) {
    currentStageName = "Settlement & delivery";
  } else if (pathname?.endsWith("/close") || pathname?.includes("/close/")) {
    currentStageName = "Close (RC transfer)";
  }

  const rcBadge =
    booking.status === "delivered"
      ? getRcTransferBadgeConfig(booking.car?.delivered_at, booking.updated_at)
      : null;

  const balanceOverdueBadge = getBalanceOverdueBadgeConfig(
    booking.status,
    booking.prebooked_at,
    booking.balance_due_days,
    booking.balance_due
  );

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* 1. Breadcrumb & Booking Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 text-xs text-ink-subtle">
          <Link
            href={basePath}
            className="group inline-flex items-center gap-1 font-semibold text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Bookings</span>
          </Link>
          <ChevronRight className="size-3.5 text-ink-subtle" />
          <span className="font-mono font-semibold text-ink">
            {booking.booking_number}
          </span>
          <ChevronRight className="size-3.5 text-ink-subtle" />
          <span className="text-ink-muted">{currentStageName}</span>
        </div>

        <section className="rounded-2xl border border-line bg-canvas p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-mono text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                  {booking.booking_number}
                </h1>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusConfig.badgeColor}`}
                >
                  {statusConfig.label}
                </span>
                {rcBadge && (
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${rcBadge.badgeColor}`}
                  >
                    {rcBadge.label}
                  </span>
                )}
                {balanceOverdueBadge && (
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${balanceOverdueBadge.badgeColor}`}
                  >
                    {balanceOverdueBadge.label}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="size-3.5 text-ink-subtle" />
                  <span>Booked on {formatDateIST(booking.prebooked_at)}</span>
                </span>
                {booking.rep?.name && (
                  <>
                    <span aria-hidden="true" className="text-ink-subtle">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-ink">
                      <User className="size-3.5 text-ink-subtle" />
                      <span>By {booking.rep.name}</span>
                    </span>
                  </>
                )}
              </div>
            </div>

            {booking.status === "prebooked" && !readOnly && (
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(true)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-danger-light px-4 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger hover:text-inverse"
              >
                <XCircle className="size-3.5" />
                <span>Cancel booking</span>
              </button>
            )}
          </div>
        </section>
      </div>

      {/* 2. Stage Progress Navigation */}
      <BookingProgressBar
        status={booking.status}
        cancelReason={booking.cancel_reason}
        hasOrderForm={Boolean(order)}
        bookingId={booking.id}
        basePath={basePath}
      />

      {/* 3. Master 2-Column Layout */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left Stage Content (8 cols) */}
        <div className="space-y-5 lg:col-span-8">{children}</div>

        {/* Right Context Sidebar (4 cols) */}
        <div className="space-y-4 lg:col-span-4">
          {/* Buyer Profile Card */}
          <section className="space-y-3.5 rounded-2xl border border-line bg-canvas p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                Buyer
              </h3>
              {leadHref && (
                <Link
                  href={leadHref}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <span>View lead</span>
                  <ExternalLink className="size-3" />
                </Link>
              )}
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-line bg-card p-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-light font-heading text-xs font-bold text-accent">
                {getInitials(booking.customer?.name)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-heading text-sm font-bold text-ink">
                  {booking.customer?.name || "Buyer unlinked"}
                </div>
                {booking.customer?.phone && (
                  <div className="font-mono text-xs text-ink-muted">
                    {booking.customer.phone}
                  </div>
                )}
              </div>
            </div>

            {booking.customer?.phone && (
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${booking.customer.phone}`}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-line bg-card px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-focus"
                >
                  <Image
                    src="/icons/phonecall-icon.png"
                    alt=""
                    width={15}
                    height={15}
                    className="size-3.5 shrink-0 object-contain"
                  />
                  <span>Call buyer</span>
                </a>
                <a
                  href={`https://wa.me/91${booking.customer.phone.replace(
                    /[^0-9]/g,
                    ""
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-full bg-success-light px-3 py-2 text-xs font-semibold text-success transition-opacity hover:opacity-85"
                >
                  <Image
                    src="/icons/whatsappIcon.png"
                    alt=""
                    width={15}
                    height={15}
                    className="size-3.5 shrink-0 object-contain"
                  />
                  <span>WhatsApp</span>
                </a>
              </div>
            )}
          </section>

          {/* Booked Vehicle Card */}
          <section className="space-y-3 rounded-2xl border border-line bg-canvas p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                Booked vehicle
              </h3>
              {carHref && (
                <Link
                  href={carHref}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <span>View car</span>
                  <ExternalLink className="size-3" />
                </Link>
              )}
            </div>

            <div className="space-y-2.5 rounded-xl border border-line bg-card p-3.5 text-xs">
              <div className="font-heading text-sm font-bold leading-snug text-ink">
                {booking.car
                  ? `${booking.car.year} ${booking.car.make} ${booking.car.model}`
                  : "Vehicle unlinked"}
              </div>

              {booking.car?.reg_number && (
                <span className="inline-block rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-ink-muted">
                  {booking.car.reg_number}
                </span>
              )}

              {booking.car?.selling_price && (
                <div className="flex items-center justify-between border-t border-line pt-2.5">
                  <span className="text-ink-subtle">Asking price</span>
                  <span className="font-heading text-sm font-extrabold tabular-nums text-ink">
                    {formatCurrency(booking.car.selling_price)}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Showroom Seller Card */}
          <section className="space-y-2.5 rounded-2xl border border-line bg-canvas p-4 sm:p-5">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
              Showroom (seller)
            </h3>

            <div className="space-y-1.5 rounded-xl border border-line bg-card p-3.5 text-xs">
              <div className="font-heading text-sm font-bold text-ink">
                {booking.seller?.name || "Odoline Showroom"}
              </div>
              {booking.seller?.address && (
                <p className="text-[11px] leading-relaxed text-ink-muted">
                  {booking.seller.address}
                </p>
              )}
              {booking.seller?.phone && (
                <div className="border-t border-line pt-2 font-mono text-[11px] text-ink-subtle">
                  Phone:{" "}
                  <span className="font-semibold text-ink">
                    {booking.seller.phone}
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Cancel Booking Modal */}
      {booking.status === "prebooked" && !readOnly && (
        <CancelBookingModal
          isOpen={isCancelModalOpen}
          onClose={() => setIsCancelModalOpen(false)}
          bookingId={booking.id}
          bookingNumber={booking.booking_number}
          amountPaid={booking.amount_paid}
        />
      )}
    </div>
  );
}
