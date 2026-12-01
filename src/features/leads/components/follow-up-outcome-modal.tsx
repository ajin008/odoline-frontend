/* eslint-disable security/detect-object-injection */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { leadApi } from "../api/lead-api";
import { queryKeys } from "@/src/lib/query-keys";
import { DatePicker } from "@/src/components/ui/date-picker";
import type { LeadPriority } from "../types/lead-types";
import { toast } from "sonner";
import {
  X,
  Loader2,
  CheckCircle2,
  PhoneOff,
  XCircle,
  Ban,
  Calendar,
  ClipboardCheck,
  User,
  ShoppingBag,
  Tag,
  CreditCard,
  RefreshCw,
  SearchX,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";

import { parseISTDateTimeToUTC } from "@/src/lib/formatters";

export interface FollowUpTarget {
  id: string;
  lead_id: string;
  lead?: {
    stage?: string | null;
    priority?: LeadPriority | null;
    customer?: {
      name?: string;
      phone?: string;
    } | null;
  } | null;
}

interface FollowUpOutcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  followUp: FollowUpTarget | null;
  onSuccess?: () => void;
}

type OutcomeChoice = "reached" | "no_answer" | "lost" | "cancelled";
type QuickPickChoice = "tomorrow" | "2days" | "1week" | "custom";

const LOST_REASONS = [
  "Bought elsewhere",
  "Price too high",
  "Loan rejected",
  "Changed mind / no longer buying",
  "Car model not available",
  "Other",
];

const LOST_REASON_ICONS: Record<string, LucideIcon> = {
  "Bought elsewhere": ShoppingBag,
  "Price too high": Tag,
  "Loan rejected": CreditCard,
  "Changed mind / no longer buying": RefreshCw,
  "Car model not available": SearchX,
  Other: MoreHorizontal,
};

function getTodayISTDateString(): string {
  const now = new Date();
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffsetMs);
  const year = istDate.getUTCFullYear();
  const month = String(istDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(istDate.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getQuickPickISODate(
  pick: QuickPickChoice,
  customDateStr: string,
  customTimeStr: string = "10:00"
): string {
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const nowIST = new Date(Date.now() + istOffsetMs);
  let dateStr = nowIST.toISOString().split("T")[0];

  if (pick === "tomorrow") {
    const tom = new Date(Date.now() + 24 * 60 * 60 * 1000 + istOffsetMs);
    dateStr = tom.toISOString().split("T")[0];
  } else if (pick === "2days") {
    const d2 = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + istOffsetMs);
    dateStr = d2.toISOString().split("T")[0];
  } else if (pick === "1week") {
    const d7 = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + istOffsetMs);
    dateStr = d7.toISOString().split("T")[0];
  } else if (pick === "custom" && customDateStr) {
    dateStr = customDateStr;
  }
  return parseISTDateTimeToUTC(dateStr, customTimeStr || "10:00");
}

interface ApiError {
  response?: {
    data?: {
      error?: {
        message?: string;
      };
    };
  };
}

export function FollowUpOutcomeModal({
  isOpen,
  onClose,
  followUp,
  onSuccess,
}: FollowUpOutcomeModalProps) {
  const queryClient = useQueryClient();

  const [outcomeChoice, setOutcomeChoice] = useState<OutcomeChoice>("reached");
  const [note, setNote] = useState("");
  const [quickPick, setQuickPick] = useState<QuickPickChoice>("tomorrow");
  const [customDate, setCustomDate] = useState(getTodayISTDateString());
  const [customTime, setCustomTime] = useState("10:00");
  const [selectedLostReason, setSelectedLostReason] = useState(LOST_REASONS[0]);
  const [customLostReason, setCustomLostReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setOutcomeChoice("reached");
      setNote("");
      setQuickPick("tomorrow");
      setCustomDate(getTodayISTDateString());
      setSelectedLostReason(LOST_REASONS[0]);
      setCustomLostReason("");
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen || !followUp) return null;

  const customerName = followUp.lead?.customer?.name || "Customer";
  const customerPhone = followUp.lead?.customer?.phone;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUp) return;

    const leadId = followUp.lead_id;
    const fuId = followUp.id;

    setIsSubmitting(true);
    let stageAutoAdvanced = false;

    try {
      if (outcomeChoice === "reached") {
        const chosenNextISO = getQuickPickISODate(
          quickPick,
          customDate,
          customTime
        );

        await leadApi.updateFollowUp(leadId, fuId, {
          status: "done",
          outcome_note: note.trim() || undefined,
        });

        await leadApi.scheduleFollowUp(leadId, {
          due_at: chosenNextISO,
        });

        if (note.trim()) {
          await leadApi.logActivity(leadId, {
            type: "note",
            note: `Follow-up outcome: ${note.trim()}`,
          });
        }

        let currentStage = followUp.lead?.stage;
        if (!currentStage) {
          try {
            const leadDetail = await leadApi.getById(leadId);
            currentStage = leadDetail.stage;
          } catch {
            // fallback if getById fails
          }
        }

        if (currentStage === "new") {
          await leadApi.changeStage(leadId, {
            to_stage: "contacted",
            notes: "Auto-advanced: reached on follow-up",
          });
          stageAutoAdvanced = true;
        }
      } else if (outcomeChoice === "no_answer") {
        const chosenISO = getQuickPickISODate(
          quickPick,
          customDate,
          customTime
        );

        await leadApi.updateFollowUp(leadId, fuId, {
          due_at: chosenISO,
        });

        const logNote = note.trim()
          ? `No answer: ${note.trim()}`
          : "No answer — rescheduled";

        await leadApi.logActivity(leadId, {
          type: "call",
          note: logNote,
        });
      } else if (outcomeChoice === "lost") {
        const finalReason =
          selectedLostReason === "Other"
            ? customLostReason.trim()
            : selectedLostReason;

        if (!finalReason) {
          toast.error("Please specify a reason for loss");
          setIsSubmitting(false);
          return;
        }

        await leadApi.updateFollowUp(leadId, fuId, {
          status: "done",
          outcome_note: note.trim() || undefined,
        });

        await leadApi.changeStage(leadId, {
          to_stage: "lost",
          lost_reason: finalReason,
          notes: note.trim() || undefined,
        });
      } else if (outcomeChoice === "cancelled") {
        await leadApi.updateFollowUp(leadId, fuId, {
          status: "cancelled",
        });
      }

      const successMsg = stageAutoAdvanced
        ? "Follow-up recorded & lead moved to Contacted"
        : "Follow-up result recorded";
      toast.success(successMsg);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.followUps.all }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.leads.detail(leadId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.leads.followUps(leadId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.leads.activities(leadId),
        }),
        queryClient.invalidateQueries({ queryKey: queryKeys.leads.all }),
      ]);

      onClose();
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      const apiErr = err as ApiError;
      const message =
        apiErr.response?.data?.error?.message ||
        "Failed to log follow-up outcome";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-110 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="pointer-events-auto relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line bg-elevated font-sans shadow-float select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-light text-accent">
              <ClipboardCheck className="size-4.5" strokeWidth={2.25} />
            </span>
            <div>
              <h3 className="font-heading text-base font-extrabold tracking-tight text-ink">
                Record follow-up result
              </h3>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-muted">
                <User className="size-3 text-ink-subtle" />
                <span>{customerName}</span>
                {customerPhone && (
                  <span className="font-mono text-[11px] text-ink-subtle tabular-nums">
                    · {customerPhone}
                  </span>
                )}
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

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="max-h-[calc(90vh-132px)] space-y-5 overflow-y-auto overscroll-contain p-5 touch-pan-y">
            {/* Step 1: Outcome Selection */}
            <div className="space-y-2">
              <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                What happened?
              </label>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {/* Reached */}
                <button
                  type="button"
                  onClick={() => setOutcomeChoice("reached")}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                    outcomeChoice === "reached"
                      ? "border-success/40 bg-success-light text-ink"
                      : "border-line bg-canvas text-ink-muted hover:border-ink/25 hover:text-ink"
                  }`}
                >
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-lg ${
                      outcomeChoice === "reached"
                        ? "bg-success text-inverse"
                        : "bg-success-light text-success"
                    }`}
                  >
                    <CheckCircle2 className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink">
                      Reached customer
                    </p>
                    <p className="mt-0.5 text-[11px] leading-tight text-ink-muted">
                      Connected &amp; set next follow-up
                    </p>
                  </div>
                </button>

                {/* No Answer */}
                <button
                  type="button"
                  onClick={() => setOutcomeChoice("no_answer")}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                    outcomeChoice === "no_answer"
                      ? "border-warning/40 bg-warning-light text-ink"
                      : "border-line bg-canvas text-ink-muted hover:border-ink/25 hover:text-ink"
                  }`}
                >
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-lg ${
                      outcomeChoice === "no_answer"
                        ? "bg-warning text-inverse"
                        : "bg-warning-light text-warning"
                    }`}
                  >
                    <PhoneOff className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink">
                      No answer / busy
                    </p>
                    <p className="mt-0.5 text-[11px] leading-tight text-ink-muted">
                      Log attempt &amp; reschedule
                    </p>
                  </div>
                </button>

                {/* Lost */}
                <button
                  type="button"
                  onClick={() => setOutcomeChoice("lost")}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                    outcomeChoice === "lost"
                      ? "border-danger/40 bg-danger-light text-ink"
                      : "border-line bg-canvas text-ink-muted hover:border-ink/25 hover:text-ink"
                  }`}
                >
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-lg ${
                      outcomeChoice === "lost"
                        ? "bg-danger text-inverse"
                        : "bg-danger-light text-danger"
                    }`}
                  >
                    <XCircle className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink">
                      Not interested / lost
                    </p>
                    <p className="mt-0.5 text-[11px] leading-tight text-ink-muted">
                      Close follow-up &amp; mark lost
                    </p>
                  </div>
                </button>

                {/* Cancel Reminder */}
                <button
                  type="button"
                  onClick={() => setOutcomeChoice("cancelled")}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-all ${
                    outcomeChoice === "cancelled"
                      ? "border-ink/30 bg-inset text-ink"
                      : "border-line bg-canvas text-ink-muted hover:border-ink/25 hover:text-ink"
                  }`}
                >
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-lg ${
                      outcomeChoice === "cancelled"
                        ? "bg-cta text-cta-ink"
                        : "bg-inset text-ink-muted"
                    }`}
                  >
                    <Ban className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink">
                      Cancel reminder
                    </p>
                    <p className="mt-0.5 text-[11px] leading-tight text-ink-muted">
                      No longer needed
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Dynamic Step 2: Reached */}
            {outcomeChoice === "reached" && (
              <div className="space-y-4 border-t border-line pt-4">
                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    Conversation note (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Customer interested in Skoda Slavia, asked to call back…"
                    className="w-full resize-none rounded-xl border border-line bg-canvas p-3 text-xs text-ink placeholder:text-ink-subtle focus:border-ink/30 focus:outline-none"
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                      Schedule next follow-up
                    </label>
                    <span className="font-mono text-[10px] text-ink-subtle">
                      Default 10:00 AM IST
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {(
                      [
                        { id: "tomorrow", label: "Tomorrow" },
                        { id: "2days", label: "+2 Days" },
                        { id: "1week", label: "+1 Week" },
                        { id: "custom", label: "Custom" },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setQuickPick(p.id)}
                        className={`cursor-pointer rounded-full border px-3 py-1.5 text-center text-xs font-semibold transition-all ${
                          quickPick === p.id
                            ? "border-cta bg-cta text-cta-ink shadow-bento"
                            : "border-line bg-canvas text-ink-muted hover:text-ink"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  {quickPick === "custom" ? (
                    <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                      <DatePicker
                        value={customDate}
                        onChange={(d) => setCustomDate(d)}
                        align="left"
                      />
                      <input
                        type="time"
                        value={customTime}
                        onChange={(e) =>
                          setCustomTime(e.target.value || "10:00")
                        }
                        className="h-10 w-full cursor-pointer rounded-xl border border-line bg-canvas px-3 py-2 font-mono text-xs font-semibold text-ink focus:border-ink/30 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs font-medium text-ink-muted">
                        Follow-up time (IST)
                      </span>
                      <input
                        type="time"
                        value={customTime}
                        onChange={(e) =>
                          setCustomTime(e.target.value || "10:00")
                        }
                        className="h-9 w-36 cursor-pointer rounded-xl border border-line bg-canvas px-3 py-1 font-mono text-xs font-semibold text-ink focus:border-ink/30 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Dynamic Step 2: No Answer */}
            {outcomeChoice === "no_answer" && (
              <div className="space-y-4 border-t border-line pt-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                      Reschedule follow-up
                    </label>
                    <span className="text-[11px] font-medium text-warning">
                      Keeps reminder open
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {(
                      [
                        { id: "tomorrow", label: "Tomorrow" },
                        { id: "2days", label: "+2 Days" },
                        { id: "1week", label: "+1 Week" },
                        { id: "custom", label: "Custom" },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setQuickPick(p.id)}
                        className={`cursor-pointer rounded-full border px-3 py-1.5 text-center text-xs font-semibold transition-all ${
                          quickPick === p.id
                            ? "border-cta bg-cta text-cta-ink shadow-bento"
                            : "border-line bg-canvas text-ink-muted hover:text-ink"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  {quickPick === "custom" ? (
                    <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                      <DatePicker
                        value={customDate}
                        onChange={(d) => setCustomDate(d)}
                        align="left"
                      />
                      <input
                        type="time"
                        value={customTime}
                        onChange={(e) =>
                          setCustomTime(e.target.value || "10:00")
                        }
                        className="h-10 w-full cursor-pointer rounded-xl border border-line bg-canvas px-3 py-2 font-mono text-xs font-semibold text-ink focus:border-ink/30 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-xs font-medium text-ink-muted">
                        Follow-up time (IST)
                      </span>
                      <input
                        type="time"
                        value={customTime}
                        onChange={(e) =>
                          setCustomTime(e.target.value || "10:00")
                        }
                        className="h-9 w-36 cursor-pointer rounded-xl border border-line bg-canvas px-3 py-1 font-mono text-xs font-semibold text-ink focus:border-ink/30 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    Attempt note (optional)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Phone rang out, sent WhatsApp follow-up…"
                    className="h-10 w-full rounded-xl border border-line bg-canvas px-3 text-xs text-ink outline-none placeholder:text-ink-subtle focus:border-ink/30"
                  />
                </div>
              </div>
            )}

            {/* Dynamic Step 2: Lost */}
            {outcomeChoice === "lost" && (
              <div className="space-y-4 border-t border-line pt-4">
                <div className="space-y-2">
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    Reason for loss <span className="text-danger">*</span>
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    {LOST_REASONS.map((reason) => {
                      const isSelected = selectedLostReason === reason;
                      const Icon = LOST_REASON_ICONS[reason] || MoreHorizontal;

                      return (
                        <button
                          key={reason}
                          type="button"
                          onClick={() => setSelectedLostReason(reason)}
                          className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-left transition-all ${
                            isSelected
                              ? "border-danger/40 bg-danger-light text-ink"
                              : "border-line bg-canvas text-ink-muted hover:border-ink/25 hover:text-ink"
                          }`}
                        >
                          <Icon
                            className={`size-3.5 shrink-0 ${
                              isSelected ? "text-danger" : "text-ink-subtle"
                            }`}
                          />
                          <span className="truncate text-xs font-medium">
                            {reason}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedLostReason === "Other" && (
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                      Specify reason <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      value={customLostReason}
                      onChange={(e) => setCustomLostReason(e.target.value)}
                      placeholder="Enter loss details…"
                      className="h-10 w-full rounded-xl border border-line bg-canvas px-3 text-xs text-ink outline-none placeholder:text-ink-subtle focus:border-ink/30"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                    Additional notes (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Bought a Creta from another showroom…"
                    className="w-full resize-none rounded-xl border border-line bg-canvas p-3 text-xs text-ink outline-none placeholder:text-ink-subtle focus:border-ink/30"
                  />
                </div>
              </div>
            )}

            {/* Dynamic Step 2: Cancelled */}
            {outcomeChoice === "cancelled" && (
              <div className="border-t border-line pt-4">
                <div className="space-y-1 rounded-xl border border-line bg-canvas p-4 text-xs">
                  <p className="flex items-center gap-1.5 font-semibold text-ink">
                    <Ban className="size-4 text-ink-muted" />
                    <span>Cancel follow-up reminder</span>
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    This cancels the reminder without changing the lead&apos;s current stage.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-line px-5 py-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold shadow-bento transition-all active:scale-[0.98] disabled:opacity-50 ${
                outcomeChoice === "lost"
                  ? "bg-danger text-inverse hover:opacity-90"
                  : "bg-cta text-cta-ink hover:bg-cta-hover"
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <Calendar className="size-3.5" />
                  <span>
                    {outcomeChoice === "reached"
                      ? "Confirm & schedule next"
                      : outcomeChoice === "no_answer"
                        ? "Reschedule follow-up"
                        : outcomeChoice === "lost"
                          ? "Confirm & mark lost"
                          : "Cancel reminder"}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
