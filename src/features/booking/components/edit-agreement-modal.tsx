"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  editAgreementSchema,
  type EditAgreementFormValues,
} from "../schemas/booking-schemas";
import { useEditAgreement } from "../hooks/use-booking-actions";
import type {
  BookingDetail,
  EditAgreementPayload,
} from "../types/booking-types";
import { X, Loader2, Info, Edit3 } from "lucide-react";

interface EditAgreementModalProps {
  booking: BookingDetail;
  isOpen: boolean;
  onClose: () => void;
}

function formatCurrency(amountStr: string | null | undefined): string {
  if (!amountStr) return "₹0";
  const num = Number(amountStr);
  if (Number.isNaN(num)) return amountStr;
  return `₹${num.toLocaleString("en-IN")}`;
}

export function EditAgreementModal({
  booking,
  isOpen,
  onClose,
}: EditAgreementModalProps) {
  const editAgreementMutation = useEditAgreement();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditAgreementFormValues>({
    resolver: zodResolver(editAgreementSchema),
    defaultValues: {
      advance_receipt_no: booking.advance_receipt_no || "",
      advance_receipt_date: booking.advance_receipt_date || "",
      balance_due_days: booking.balance_due_days
        ? String(booking.balance_due_days)
        : "",
    },
  });

  useEffect(() => {
    if (isOpen && booking) {
      reset({
        advance_receipt_no: booking.advance_receipt_no || "",
        advance_receipt_date: booking.advance_receipt_date || "",
        balance_due_days: booking.balance_due_days
          ? String(booking.balance_due_days)
          : "",
      });
    }
  }, [isOpen, booking, reset]);

  if (!isOpen) return null;

  const onSubmit = (values: EditAgreementFormValues) => {
    const payload: EditAgreementPayload = {
      advance_receipt_no: values.advance_receipt_no?.trim() || null,
      advance_receipt_date: values.advance_receipt_date || null,
      balance_due_days: values.balance_due_days
        ? Number(values.balance_due_days)
        : null,
    };

    editAgreementMutation.mutate(
      { id: booking.id, payload },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  const isPending = editAgreementMutation.isPending;

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
      onClick={() => !isPending && onClose()}
    >
      <div
        className="pointer-events-auto my-8 w-full max-w-md space-y-4 rounded-2xl border border-line bg-elevated p-5 font-sans shadow-float select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line pb-3.5">
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-light text-accent">
              <Edit3 className="size-4" strokeWidth={2.25} />
            </span>
            <div>
              <h4 className="font-heading text-base font-extrabold tracking-tight text-ink">
                Edit agreement details
              </h4>
              <span className="font-mono text-[11px] text-ink-muted">
                Booking #{booking.booking_number}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-colors hover:bg-inset hover:text-ink disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Read-only Ledger Summary */}
        <div className="space-y-2 rounded-xl border border-line bg-canvas p-3.5 text-xs">
          <div className="flex items-center justify-between font-medium text-ink">
            <span>
              Advance paid:{" "}
              <strong className="font-mono text-success tabular-nums">
                {formatCurrency(booking.amount_paid)}
              </strong>
            </span>
            <span className="font-mono text-[11px] text-ink-muted tabular-nums">
              Agreed: {formatCurrency(booking.agreed_price)}
            </span>
          </div>
          <div className="flex items-start gap-1.5 border-t border-line pt-2 text-[11px] leading-relaxed text-ink-muted">
            <Info className="mt-0.5 size-3.5 shrink-0 text-accent" />
            <span>
              Advance payment amount and method are locked in the ledger and cannot be edited here.
            </span>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
              Advance receipt no.
            </label>
            <input
              type="text"
              placeholder="e.g. RT-2026-0041"
              {...register("advance_receipt_no")}
              disabled={isPending}
              className="h-10 w-full rounded-xl border border-line bg-canvas px-3.5 font-mono text-xs text-ink focus:border-ink/30 focus:outline-none"
            />
            {errors.advance_receipt_no && (
              <p className="text-[11px] font-medium text-danger">
                {errors.advance_receipt_no.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
              Receipt date
            </label>
            <input
              type="date"
              {...register("advance_receipt_date")}
              disabled={isPending}
              className="h-10 w-full rounded-xl border border-line bg-canvas px-3.5 font-mono text-xs text-ink focus:border-ink/30 focus:outline-none"
            />
            {errors.advance_receipt_date && (
              <p className="text-[11px] font-medium text-danger">
                {errors.advance_receipt_date.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
              Balance deadline (working days)
            </label>
            <input
              type="number"
              placeholder="e.g. 20"
              {...register("balance_due_days")}
              disabled={isPending}
              className="h-10 w-full rounded-xl border border-line bg-canvas px-3.5 font-mono text-xs text-ink tabular-nums focus:border-ink/30 focus:outline-none"
            />
            {errors.balance_due_days && (
              <p className="text-[11px] font-medium text-danger">
                {errors.balance_due_days.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-5 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover disabled:opacity-50"
            >
              {isPending && <Loader2 className="size-3.5 animate-spin" />}
              <span>Save details</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
