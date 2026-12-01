"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { AxiosError } from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUpdateLead } from "../hooks/use-update-lead";
import type { Lead, LeadPriority, LeadSource } from "../types/lead-types";
import {
  X,
  Edit3,
  Loader2,
  AlertCircle,
} from "lucide-react";

const editLeadSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Customer name is required")
      .max(100, "Name cannot exceed 100 characters"),
    phone: z
      .string()
      .trim()
      .regex(/^\d{10}$/, "Phone must be a valid 10-digit number"),
    priority: z.enum(["very_hot", "hot", "warm", "cold"]),
    source: z.enum([
      "walk_in",
      "whatsapp",
      "phone",
      "referral",
      "instagram",
      "olx",
      "other",
    ]),
    source_note: z
      .string()
      .trim()
      .max(100, "Source note cannot exceed 100 characters")
      .optional()
      .nullable(),
    budget_min: z
      .string()
      .trim()
      .optional()
      .nullable()
      .refine(
        (val) => !val || (!Number.isNaN(Number(val)) && Number(val) >= 0),
        "Invalid minimum budget"
      ),
    budget_max: z
      .string()
      .trim()
      .optional()
      .nullable()
      .refine(
        (val) => !val || (!Number.isNaN(Number(val)) && Number(val) >= 0),
        "Invalid maximum budget"
      ),
    remark: z.string().trim().max(1000).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (
      data.source === "other" &&
      (!data.source_note || !data.source_note.trim())
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please specify source details",
        path: ["source_note"],
      });
    }

    if (data.budget_min && data.budget_max) {
      const min = Number(data.budget_min);
      const max = Number(data.budget_max);
      if (!Number.isNaN(min) && !Number.isNaN(max) && min > max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Max budget cannot be less than min budget",
          path: ["budget_max"],
        });
      }
    }
  });

type EditLeadFormData = z.infer<typeof editLeadSchema>;

interface EditLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead;
}

export function EditLeadModal({ isOpen, onClose, lead }: EditLeadModalProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const updateMutation = useUpdateLead(lead.id);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setServerError(null);
    }
  }

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<EditLeadFormData>({
    resolver: zodResolver(editLeadSchema),
    defaultValues: {
      name: lead.customer?.name || "",
      phone: lead.customer?.phone || "",
      priority: lead.priority || "warm",
      source: lead.source || "walk_in",
      source_note: lead.source_note || "",
      budget_min: lead.budget_min || "",
      budget_max: lead.budget_max || "",
      remark: lead.remark || "",
    },
  });

  const selectedSource = useWatch({ control, name: "source" });

  useEffect(() => {
    if (isOpen && lead) {
      reset({
        name: lead.customer?.name || "",
        phone: lead.customer?.phone || "",
        priority: lead.priority || "warm",
        source: lead.source || "walk_in",
        source_note: lead.source_note || "",
        budget_min: lead.budget_min || "",
        budget_max: lead.budget_max || "",
        remark: lead.remark || "",
      });
    }
  }, [isOpen, lead, reset]);

  if (!isOpen) return null;

  const onSubmit = (data: EditLeadFormData) => {
    setServerError(null);

    updateMutation.mutate(
      {
        name: data.name,
        phone: data.phone,
        priority: data.priority as LeadPriority,
        source: data.source as LeadSource,
        source_note: data.source === "other" ? data.source_note : null,
        budget_min: data.budget_min?.trim() ? data.budget_min.trim() : null,
        budget_max: data.budget_max?.trim() ? data.budget_max.trim() : null,
        remark: data.remark?.trim() ? data.remark.trim() : null,
      },
      {
        onSuccess: () => {
          onClose();
        },
        onError: (err: unknown) => {
          const axiosErr = err as AxiosError<{
            code?: string;
            message?: string;
            error?: { code?: string; message?: string };
          }>;
          const code =
            axiosErr?.response?.data?.error?.code ||
            axiosErr?.response?.data?.code;
          const msg =
            axiosErr?.response?.data?.error?.message ||
            axiosErr?.response?.data?.message ||
            axiosErr?.message;

          if (
            code === "PHONE_ALREADY_EXISTS" ||
            msg?.includes("already exists")
          ) {
            setServerError("A customer with this phone number already exists.");
          } else {
            setServerError(
              msg || "Failed to update lead details. Please try again."
            );
          }
        },
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-elevated font-sans shadow-float select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-light text-accent">
              <Edit3 className="size-4.5" strokeWidth={2.25} />
            </span>
            <div>
              <h3 className="font-heading text-base font-extrabold tracking-tight text-ink">
                Edit lead details
              </h3>
              <p className="mt-0.5 text-xs text-ink-muted">
                Update contact info, priority, budget, and remarks.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-ink-subtle transition-colors hover:bg-inset hover:text-ink"
            aria-label="Close modal"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-5">
          {serverError && (
            <div className="flex items-center gap-2 rounded-xl border border-danger/25 bg-danger-light p-3 text-xs font-semibold text-danger">
              <AlertCircle className="size-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Customer Name & Phone */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                Customer name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                {...register("name")}
                placeholder="e.g. Rahul Sharma"
                className="h-10 w-full rounded-xl border border-line bg-canvas px-3.5 text-xs font-semibold text-ink placeholder:text-ink-subtle focus:border-ink/30 focus:outline-none"
              />
              {errors.name && (
                <p className="text-[11px] font-medium text-danger">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                Mobile phone <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                maxLength={10}
                {...register("phone")}
                placeholder="10-digit number"
                className="h-10 w-full rounded-xl border border-line bg-canvas px-3.5 font-mono text-xs font-semibold text-ink tabular-nums placeholder:text-ink-subtle focus:border-ink/30 focus:outline-none"
              />
              {errors.phone && (
                <p className="text-[11px] font-medium text-danger">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          {/* Priority & Source */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                Priority
              </label>
              <select
                {...register("priority")}
                className="h-10 w-full cursor-pointer rounded-xl border border-line bg-canvas px-3 text-xs font-semibold text-ink focus:border-ink/30 focus:outline-none"
              >
                <option value="very_hot">Very hot (Highest)</option>
                <option value="hot">Hot (High)</option>
                <option value="warm">Warm (Medium)</option>
                <option value="cold">Cold (Low)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                Enquiry source
              </label>
              <select
                {...register("source")}
                className="h-10 w-full cursor-pointer rounded-xl border border-line bg-canvas px-3 text-xs font-semibold text-ink focus:border-ink/30 focus:outline-none"
              >
                <option value="walk_in">Walk-in</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="phone">Phone call</option>
                <option value="referral">Referral</option>
                <option value="instagram">Instagram</option>
                <option value="olx">OLX</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {/* Source Note */}
          {selectedSource === "other" && (
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                Source details <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                {...register("source_note")}
                placeholder="e.g. Newspaper ad"
                className="h-10 w-full rounded-xl border border-line bg-canvas px-3.5 text-xs font-semibold text-ink focus:border-ink/30 focus:outline-none"
              />
              {errors.source_note && (
                <p className="text-[11px] font-medium text-danger">
                  {errors.source_note.message}
                </p>
              )}
            </div>
          )}

          {/* Budget Range */}
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
              Budget range (₹)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                {...register("budget_min")}
                placeholder="Min (e.g. 400000)"
                className="h-10 w-full rounded-xl border border-line bg-canvas px-3.5 font-mono text-xs font-semibold text-ink tabular-nums placeholder:text-ink-subtle focus:border-ink/30 focus:outline-none"
              />
              <input
                type="text"
                {...register("budget_max")}
                placeholder="Max (e.g. 700000)"
                className="h-10 w-full rounded-xl border border-line bg-canvas px-3.5 font-mono text-xs font-semibold text-ink tabular-nums placeholder:text-ink-subtle focus:border-ink/30 focus:outline-none"
              />
            </div>
            {errors.budget_max && (
              <p className="text-[11px] font-medium text-danger">
                {errors.budget_max.message}
              </p>
            )}
          </div>

          {/* Remark */}
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
              Initial remark / notes
            </label>
            <textarea
              rows={3}
              {...register("remark")}
              placeholder="Customer requirements or preferences…"
              className="w-full resize-none rounded-xl border border-line bg-canvas p-3 text-xs font-medium text-ink placeholder:text-ink-subtle focus:border-ink/30 focus:outline-none"
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={updateMutation.isPending}
              className="cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-5 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] disabled:opacity-50"
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <span>Save changes</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
