"use client";

import { useState } from "react";
import {
  useLeadFollowUps,
  useScheduleFollowUp,
} from "../hooks/use-lead-follow-ups";
import type {
  FollowUp,
  NextFollowUpInfo,
  FollowUpDueState,
} from "../types/lead-types";
import { DatePicker } from "@/src/components/ui/date-picker";
import { FollowUpOutcomeModal } from "./follow-up-outcome-modal";
import { formatISTDateTime, parseISTDateTimeToUTC } from "@/src/lib/formatters";
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Calendar,
  Plus,
  Loader2,
  X,
  ClipboardCheck,
} from "lucide-react";

interface LeadFollowUpsProps {
  leadId: string;
  nextFollowUp?: NextFollowUpInfo | null;
  readOnly?: boolean;
}

const DUE_STATE_CONFIG: Record<
  FollowUpDueState,
  { label: string; cardClass: string; badgeClass: string; iconClass: string }
> = {
  overdue: {
    label: "Overdue",
    cardClass: "border-danger/25 bg-danger-light",
    badgeClass: "bg-danger text-inverse",
    iconClass: "text-danger",
  },
  due_today: {
    label: "Due today",
    cardClass: "border-warning/25 bg-warning-light",
    badgeClass: "bg-highlight text-ink",
    iconClass: "text-warning",
  },
  upcoming: {
    label: "Upcoming",
    cardClass: "border-accent/25 bg-accent-light",
    badgeClass: "bg-accent text-inverse",
    iconClass: "text-accent",
  },
  none: {
    label: "No reminder",
    cardClass: "border-line bg-card",
    badgeClass: "bg-inset text-ink-subtle",
    iconClass: "text-ink-subtle",
  },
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

export function LeadFollowUps({
  leadId,
  nextFollowUp,
  readOnly = false,
}: LeadFollowUpsProps) {
  const { data: followUps, isLoading, isError } = useLeadFollowUps(leadId);
  const scheduleMutation = useScheduleFollowUp(leadId);

  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState(getTodayISTDateString());
  const [scheduleTime, setScheduleTime] = useState("10:00");
  const [selectedOutcomeFu, setSelectedOutcomeFu] = useState<FollowUp | null>(
    null
  );

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isoDateTime = parseISTDateTimeToUTC(
      scheduleDate,
      scheduleTime || "10:00"
    );

    scheduleMutation.mutate(
      { due_at: isoDateTime },
      {
        onSuccess: () => {
          setIsScheduleOpen(false);
          setScheduleTime("10:00");
        },
      }
    );
  };

  const openFollowUps = followUps?.filter((f) => f.status === "open") || [];
  const activeNextFollowUp = openFollowUps[0] ?? null;
  const otherFollowUps =
    followUps?.filter((f) => f.id !== activeNextFollowUp?.id) || [];

  const dueStateConfig =
    DUE_STATE_CONFIG[nextFollowUp?.due_state || "none"] ||
    DUE_STATE_CONFIG.none;

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-3 rounded-2xl border border-line bg-canvas p-5 font-sans select-none">
        <div className="h-4 w-36 rounded bg-inset" />
        <div className="h-20 rounded-xl bg-inset" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-danger/25 bg-danger-light p-4 font-sans text-xs font-medium text-danger select-none">
        Failed to load follow-up reminders.
      </div>
    );
  }

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5 font-sans select-none">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
        <h3 className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          <CalendarCheck className="size-3.5 text-ink-muted" />
          <span>Follow-up reminders</span>
        </h3>

        {!readOnly && (
          <button
            type="button"
            onClick={() => setIsScheduleOpen(true)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-inset"
          >
            <Plus className="size-3.5" />
            <span>Schedule</span>
          </button>
        )}
      </div>

      {/* Active Next Follow-up Card */}
      {nextFollowUp && activeNextFollowUp ? (
        <div
          className={`space-y-3 rounded-xl border p-4 ${dueStateConfig.cardClass}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] ${dueStateConfig.badgeClass}`}
            >
              {dueStateConfig.label}
            </span>

            {!readOnly && (
              <button
                type="button"
                onClick={() => setSelectedOutcomeFu(activeNextFollowUp)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-3.5 py-1.5 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98]"
              >
                <ClipboardCheck className="size-3.5" />
                <span>Record result</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-ink tabular-nums">
            <Calendar className={`size-4 shrink-0 ${dueStateConfig.iconClass}`} />
            <span>Due {formatISTDateTime(nextFollowUp.due_at)}</span>
          </div>
        </div>
      ) : (
        <div className="space-y-1 rounded-xl border border-dashed border-line bg-card p-5 text-center">
          <p className="text-xs font-semibold text-ink">No open follow-up</p>
          <p className="text-[11px] text-ink-muted">
            Schedule a reminder date to keep this lead on track.
          </p>
        </div>
      )}

      {/* Past / Other Reminders (no duplicate of the active reminder above) */}
      {otherFollowUps.length > 0 && (
        <div className="space-y-2 border-t border-line pt-3.5">
          <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            History ({otherFollowUps.length})
          </span>

          <div className="max-h-[220px] space-y-2 overflow-y-auto pr-1">
            {otherFollowUps.map((fu) => {
              const dueStr = formatISTDateTime(fu.due_at);

              if (fu.status === "open") {
                return (
                  <div
                    key={fu.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-line bg-card p-3 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Clock className="size-3.5 shrink-0 text-warning" />
                      <span className="truncate font-medium text-ink tabular-nums">
                        {dueStr}
                      </span>
                    </div>

                    {!readOnly ? (
                      <button
                        type="button"
                        onClick={() => setSelectedOutcomeFu(fu)}
                        className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-cta px-3 py-1 text-[11px] font-semibold text-cta-ink transition-colors hover:bg-cta-hover"
                      >
                        <ClipboardCheck className="size-3" />
                        <span>Record</span>
                      </button>
                    ) : (
                      <span className="shrink-0 rounded-full bg-warning-light px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-warning">
                        Pending
                      </span>
                    )}
                  </div>
                );
              }

              return (
                <div
                  key={fu.id}
                  className="space-y-1 rounded-xl border border-line bg-card p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-ink tabular-nums">
                      {fu.status === "done" ? (
                        <CheckCircle2 className="size-3.5 shrink-0 text-success" />
                      ) : (
                        <XCircle className="size-3.5 shrink-0 text-danger" />
                      )}
                      <span className="font-medium">{dueStr}</span>
                    </span>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-subtle">
                      {fu.status}
                    </span>
                  </div>

                  {fu.outcome_note && (
                    <p className="pl-5 text-[11px] italic text-ink-muted">
                      &ldquo;{fu.outcome_note}&rdquo;
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {isScheduleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm space-y-4 rounded-2xl border border-line bg-elevated p-5 shadow-float">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h4 className="flex items-center gap-2 font-heading text-sm font-bold text-ink">
                <CalendarCheck className="size-4 text-accent" />
                <span>Schedule follow-up</span>
              </h4>
              <button
                type="button"
                onClick={() => setIsScheduleOpen(false)}
                className="cursor-pointer rounded-full p-1 text-ink-subtle transition-colors hover:bg-inset hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Date &amp; time (IST)
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <DatePicker
                    value={scheduleDate}
                    onChange={(d) => setScheduleDate(d)}
                    align="left"
                  />
                  <input
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value || "10:00")}
                    className="h-10 w-full cursor-pointer rounded-xl border border-line bg-canvas px-3 py-2 font-mono text-xs font-semibold text-ink focus:border-ink/30 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsScheduleOpen(false)}
                  className="cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={scheduleMutation.isPending}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover disabled:opacity-50"
                >
                  {scheduleMutation.isPending && (
                    <Loader2 className="size-3.5 animate-spin" />
                  )}
                  <span>Save reminder</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Outcome Modal */}
      <FollowUpOutcomeModal
        isOpen={!!selectedOutcomeFu}
        onClose={() => setSelectedOutcomeFu(null)}
        followUp={selectedOutcomeFu}
      />
    </section>
  );
}
