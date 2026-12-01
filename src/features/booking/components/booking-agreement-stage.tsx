"use client";

import { useState } from "react";
import { useBooking } from "../hooks/use-booking";
import { useMe } from "@/src/features/auth/hooks/use-me";
import { bookingApi } from "../api/booking-api";
import { isBookingEditable } from "../utils/booking-status-map";
import {
  downloadPdfDocument,
  sharePdfDocument,
  buildDocFilename,
} from "../utils/doc-actions";
import { DocumentPreviewModal } from "@/src/components/ui/document-preview-modal";
import { EditAgreementModal } from "./edit-agreement-modal";
import Link from "next/link";
import {
  Receipt,
  CreditCard,
  Printer,
  Download,
  Share2,
  Clock,
  AlertTriangle,
  Edit3,
  ArrowRight,
  FileCheck2,
} from "lucide-react";

interface BookingAgreementStageProps {
  bookingId: string;
  readOnly?: boolean;
  basePath?: string;
}

function formatCurrency(amountStr: string | null | undefined): string {
  if (!amountStr) return "₹0";
  const num = Number(amountStr);
  if (Number.isNaN(num)) return amountStr;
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

const PAYMENT_TYPE_LABELS: Record<string, string> = {
  advance: "Advance payment",
  part_payment: "Part payment",
  settlement: "Final settlement",
  refund: "Refund",
  cancellation_charge: "Cancellation charge",
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  bank_transfer: "Bank transfer",
  upi: "UPI",
  card: "Card",
  cheque: "Cheque",
  loan: "Loan disbursement",
  exchange: "Vehicle exchange",
  other: "Other",
};

export function BookingAgreementStage({
  bookingId,
  readOnly = false,
  basePath = "/staff/booking",
}: BookingAgreementStageProps) {
  const { data: user } = useMe();
  const { data: booking, isLoading, isError } = useBooking(bookingId);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const editable = isBookingEditable(booking?.status);
  const canEdit = Boolean(
    booking && editable && !readOnly && user && user.role !== "owner"
  );
  const showProceedBar = Boolean(booking && editable && !readOnly);

  const handleViewAgreement = () => setIsPreviewOpen(true);

  const handleDownloadAgreement = async () => {
    if (!booking) return;
    setIsDownloading(true);
    const filename = buildDocFilename(
      "Advance-Agreement-Receipt",
      booking.booking_number,
      booking.customer?.name
    );
    try {
      await downloadPdfDocument({
        fetchBlob: () => bookingApi.getAgreementPdf(booking.id),
        filename,
        docTitle: "Advance Agreement PDF",
      });
    } catch {
      // handled inside helper
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    if (!booking) return;
    const customerName = booking.customer?.name || "Customer";
    const filename = buildDocFilename(
      "Advance-Agreement-Receipt",
      booking.booking_number,
      customerName
    );
    const shareText = `Odoline Booking Agreement — ${booking.booking_number} — ${customerName}`;

    try {
      await sharePdfDocument({
        fetchBlob: () => bookingApi.getAgreementPdf(booking.id),
        filename,
        shareTitle: `Odoline Booking Agreement ${booking.booking_number}`,
        shareText,
      });
    } catch {
      // handled inside helper
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-5">
        <div className="h-20 rounded-2xl border border-line bg-canvas" />
        <div className="h-52 rounded-2xl border border-line bg-canvas" />
        <div className="h-44 rounded-2xl border border-line bg-canvas" />
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="space-y-2 rounded-2xl border border-danger/25 bg-danger-light p-6 text-center">
        <AlertTriangle className="mx-auto size-5 text-danger" />
        <p className="text-xs font-semibold text-ink">
          Failed to load agreement details.
        </p>
      </div>
    );
  }

  const agreedNum = Number(booking.agreed_price || 0);
  const paidNum = Number(booking.amount_paid || 0);
  const pctPaid =
    agreedNum > 0
      ? Math.min(100, Math.max(0, Math.round((paidNum / agreedNum) * 100)))
      : 0;

  const hasTermsMeta = Boolean(
    booking.balance_due_days || booking.advance_receipt_no
  );

  return (
    <div className="space-y-5 pb-28 font-sans select-none sm:pb-10">
      {/* Compact Next-Step Action Banner */}
      {showProceedBar && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-accent/25 bg-accent-light px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">
              <FileCheck2 className="size-3.5 shrink-0" />
              <span>Next step</span>
            </div>
            <p className="text-xs font-medium text-ink">
              Advance agreement recorded. Proceed to the order form for accessories &amp; offers.
            </p>
          </div>

          <Link
            href={`${basePath}/${booking.id}/order`}
            className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-cta px-4 py-2.5 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] sm:w-auto sm:py-2"
          >
            <span>Proceed to order form</span>
            <ArrowRight className="size-3.5 shrink-0" />
          </Link>
        </div>
      )}

      {/* Stage 1 Document Actions Bar */}
      <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-line bg-canvas px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
        <div className="flex items-center gap-2">
          <Receipt className="size-4 shrink-0 text-ink-muted" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Stage 1 · Advance sale agreement
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleViewAgreement}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] sm:flex-initial sm:py-1.5"
            title="View or print Advance Agreement PDF"
          >
            <Printer className="size-3.5" />
            <span>View / Print</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadAgreement}
            disabled={isDownloading}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-inset disabled:opacity-50 sm:flex-initial sm:py-1.5"
            title="Download Agreement PDF"
          >
            <Download className="size-3.5 text-ink-subtle" />
            <span>{isDownloading ? "Downloading…" : "Download"}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-inset sm:flex-initial sm:py-1.5"
            title="Share Agreement PDF"
          >
            <Share2 className="size-3.5 text-ink-subtle" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Financial Summary / Cancellation Summary */}
      {booking.status === "cancelled" ? (
        <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 shrink-0 text-danger" />
              <h3 className="font-heading text-sm font-bold text-ink">
                Cancellation summary
              </h3>
            </div>
            <span className="rounded-full bg-danger-light px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-danger">
              Booking cancelled
            </span>
          </div>

          <div className="space-y-1 rounded-xl border border-danger/20 bg-danger-light p-4">
            <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-danger">
              Cancellation reason
            </span>
            <p className="text-xs font-semibold leading-relaxed text-ink">
              {booking.cancel_reason || "No specific cancellation reason recorded."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1 rounded-xl border border-success/25 bg-success-light p-4">
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-success">
                Advance received
              </span>
              <div className="font-heading text-xl font-extrabold text-ink tabular-nums">
                {formatCurrency(
                  booking.advance_total ||
                    String(
                      (booking.payments || [])
                        .filter((p) =>
                          ["advance", "part_payment", "settlement"].includes(
                            p.type
                          )
                        )
                        .reduce((sum, p) => sum + Number(p.amount || 0), 0)
                    )
                )}
              </div>
            </div>

            <div className="space-y-1 rounded-xl border border-accent/25 bg-accent-light p-4">
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                Refunded to customer
              </span>
              <div className="font-heading text-xl font-extrabold text-ink tabular-nums">
                {formatCurrency(
                  booking.refunded_total ||
                    String(
                      (booking.payments || [])
                        .filter((p) => p.type === "refund")
                        .reduce((sum, p) => sum + Number(p.amount || 0), 0)
                    )
                )}
              </div>
            </div>

            <div className="space-y-1 rounded-xl border border-warning/25 bg-warning-light p-4">
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-warning">
                Retained (non-refundable)
              </span>
              <div className="font-heading text-xl font-extrabold text-ink tabular-nums">
                {formatCurrency(
                  booking.amount_retained ||
                    String(
                      Math.max(
                        0,
                        (booking.payments || [])
                          .filter((p) =>
                            ["advance", "part_payment", "settlement"].includes(
                              p.type
                            )
                          )
                          .reduce((sum, p) => sum + Number(p.amount || 0), 0) -
                          (booking.payments || [])
                            .filter((p) => p.type === "refund")
                            .reduce((sum, p) => sum + Number(p.amount || 0), 0)
                      )
                    )
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5">
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
            <div className="flex items-center gap-2">
              <Receipt className="size-4 shrink-0 text-ink-muted" />
              <h3 className="font-heading text-sm font-bold text-ink">
                Financial terms &amp; collection progress
              </h3>
            </div>

            <div className="flex items-center gap-2">
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setIsEditOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-ink transition-colors hover:bg-inset"
                  title="Edit agreement details"
                >
                  <Edit3 className="size-3 text-ink-muted" />
                  <span>Edit</span>
                </button>
              )}
              <span className="rounded-full bg-success-light px-2.5 py-1 font-mono text-[11px] font-semibold text-success tabular-nums">
                {pctPaid}% paid
              </span>
            </div>
          </div>

          {/* 3 Financial KPIs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1 rounded-xl border border-line bg-card p-4">
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                Agreed deal price
              </span>
              <div className="font-heading text-xl font-extrabold text-ink tabular-nums">
                {formatCurrency(booking.agreed_price)}
              </div>
            </div>

            <div className="space-y-1 rounded-xl border border-success/25 bg-success-light p-4">
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-success">
                Advance paid
              </span>
              <div className="font-heading text-xl font-extrabold text-success tabular-nums">
                {formatCurrency(booking.amount_paid)}
              </div>
            </div>

            <div className="space-y-1 rounded-xl border border-warning/25 bg-warning-light p-4">
              <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-warning">
                Net balance due
              </span>
              <div className="font-heading text-xl font-extrabold text-warning tabular-nums">
                {formatCurrency(booking.balance_due)}
              </div>
            </div>
          </div>

          {/* Collection Progress */}
          <div className="space-y-2 rounded-xl border border-line bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">
                Payment collection progress
              </span>
              <span className="font-mono text-ink-muted tabular-nums">
                {formatCurrency(booking.amount_paid)} of{" "}
                {formatCurrency(booking.agreed_price)}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-inset">
              <div
                className="h-full rounded-full bg-success transition-all duration-500"
                style={{ width: `${pctPaid}%` }}
              />
            </div>
          </div>

          {/* Agreement Terms Meta (only rendered when populated) */}
          {hasTermsMeta && (
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-card p-4 text-xs sm:grid-cols-2">
              {booking.balance_due_days ? (
                <div className="space-y-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                    Balance settlement window
                  </span>
                  <div className="flex items-center gap-1.5 font-semibold text-ink">
                    <Clock className="size-3.5 text-warning" />
                    <span>Within {booking.balance_due_days} working days</span>
                  </div>
                </div>
              ) : null}

              {booking.advance_receipt_no ? (
                <div className="space-y-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                    Advance receipt reference
                  </span>
                  <div className="font-mono font-semibold text-ink tabular-nums">
                    Ref #{booking.advance_receipt_no}
                    {booking.advance_receipt_date
                      ? ` (${formatDateIST(booking.advance_receipt_date)})`
                      : ""}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </section>
      )}

      {/* Payments Ledger */}
      <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
          <div className="flex items-center gap-2">
            <CreditCard className="size-4 shrink-0 text-ink-muted" />
            <h3 className="font-heading text-sm font-bold text-ink">
              Payments ledger
            </h3>
          </div>
          <span className="rounded-full border border-line bg-card px-2.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted tabular-nums">
            {booking.payments?.length || 0}{" "}
            {(booking.payments?.length || 0) === 1 ? "entry" : "entries"}
          </span>
        </div>

        {booking.payments && booking.payments.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-line bg-card">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-canvas font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                  <th className="whitespace-nowrap px-4 py-2.5">Date</th>
                  <th className="whitespace-nowrap px-4 py-2.5">Type</th>
                  <th className="whitespace-nowrap px-4 py-2.5">Method</th>
                  <th className="whitespace-nowrap px-4 py-2.5">Reference</th>
                  <th className="whitespace-nowrap px-4 py-2.5 text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {booking.payments.map((p) => {
                  const isNegative =
                    p.type === "refund" || p.type === "cancellation_charge";
                  return (
                    <tr
                      key={p.id}
                      className="transition-colors hover:bg-canvas/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-ink-muted tabular-nums">
                        {formatDateIST(p.paid_at)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-ink">
                        {PAYMENT_TYPE_LABELS[p.type] || p.type}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-ink-muted">
                        {PAYMENT_METHOD_LABELS[p.method] || p.method}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-ink-subtle">
                        {p.reference || "—"}
                      </td>
                      <td
                        className={`whitespace-nowrap px-4 py-3 text-right font-mono font-bold tabular-nums ${
                          isNegative ? "text-danger" : "text-success"
                        }`}
                      >
                        {isNegative ? "-" : "+"}
                        {formatCurrency(p.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-line bg-card py-6 text-center text-xs text-ink-muted">
            No payments logged in the ledger yet.
          </div>
        )}
      </section>

      {/* Edit Agreement Modal */}
      {booking && (
        <EditAgreementModal
          booking={booking}
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
        />
      )}

      {/* Document Preview Modal */}
      {booking && (
        <DocumentPreviewModal
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          title={`Advance Agreement — ${booking.booking_number}`}
          fileName={buildDocFilename(
            "Advance-Agreement-Receipt",
            booking.booking_number,
            booking.customer?.name
          )}
          mimeType="application/pdf"
          fetchBlob={() => bookingApi.getAgreementPdf(booking.id)}
          shareText={`Odoline Booking Agreement — ${booking.booking_number} — ${booking.customer?.name || "Customer"}`}
        />
      )}
    </div>
  );
}
