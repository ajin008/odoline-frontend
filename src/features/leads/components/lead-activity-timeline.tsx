/* eslint-disable security/detect-object-injection */
"use client";

import { useState } from "react";
import Image from "next/image";
import {
  useLeadActivities,
  useLogActivity,
} from "../hooks/use-lead-activities";
import type { LeadActivityType } from "../types/lead-types";
import {
  TrendingUp,
  Flame,
  UserCheck,
  History,
  Loader2,
  X,
  Send,
  Clock,
  type LucideIcon,
} from "lucide-react";

interface LeadActivityTimelineProps {
  leadId: string;
  customerPhone?: string;
  readOnly?: boolean;
}

const TYPE_CONFIG: Record<
  LeadActivityType,
  {
    label: string;
    icon?: LucideIcon;
    imageSrc?: string;
    iconBg: string;
    textClass: string;
  }
> = {
  call: {
    label: "Phone call",
    imageSrc: "/icons/phonecall-icon.png",
    iconBg: "bg-accent-light border-accent/20",
    textClass: "text-ink",
  },
  whatsapp: {
    label: "WhatsApp",
    imageSrc: "/icons/whatsappIcon.png",
    iconBg: "bg-success-light border-success/20",
    textClass: "text-success",
  },
  visit: {
    label: "Showroom visit",
    imageSrc: "/icons/location-visit.png",
    iconBg: "bg-accent-light border-accent/20",
    textClass: "text-accent",
  },
  note: {
    label: "Note added",
    imageSrc: "/icons/Note-icon.png",
    iconBg: "bg-warning-light border-warning/20",
    textClass: "text-warning",
  },
  stage_change: {
    label: "Stage changed",
    icon: TrendingUp,
    iconBg: "bg-accent-light text-accent border-accent/20",
    textClass: "text-accent",
  },
  priority_change: {
    label: "Priority updated",
    icon: Flame,
    iconBg: "bg-danger-light text-danger border-danger/20",
    textClass: "text-danger",
  },
  reassigned: {
    label: "Lead reassigned",
    icon: UserCheck,
    iconBg: "bg-accent-light text-accent border-accent/20",
    textClass: "text-accent",
  },
};

function getTypeConfig(type: LeadActivityType) {
  if (type && Object.prototype.hasOwnProperty.call(TYPE_CONFIG, type)) {
    return TYPE_CONFIG[type];
  }
  return TYPE_CONFIG.note;
}

export function LeadActivityTimeline({
  leadId,
  customerPhone,
  readOnly = false,
}: LeadActivityTimelineProps) {
  const [nowMs] = useState(() => Date.now());
  const { data: activities, isLoading, isError } = useLeadActivities(leadId);
  const logActivityMutation = useLogActivity(leadId);

  const [activeModalType, setActiveModalType] = useState<
    "visit" | "note" | null
  >(null);
  const [noteInput, setNoteInput] = useState("");

  const handleCall = () => {
    if (customerPhone) {
      const cleanPhone = customerPhone.replace(/\D/g, "");
      window.open(`tel:${cleanPhone}`, "_self");
    }
    logActivityMutation.mutate({ type: "call" });
  };

  const handleWhatsApp = () => {
    if (customerPhone) {
      let cleanPhone = customerPhone.replace(/\D/g, "");
      if (cleanPhone.length === 10) {
        cleanPhone = `91${cleanPhone}`;
      }
      window.open(`https://wa.me/${cleanPhone}`, "_blank");
    }
    logActivityMutation.mutate({ type: "whatsapp" });
  };

  const handleOpenNoteModal = (type: "visit" | "note") => {
    setActiveModalType(type);
    setNoteInput("");
  };

  const handleSubmitNoteModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalType) return;

    logActivityMutation.mutate(
      {
        type: activeModalType,
        note: noteInput.trim() || undefined,
      },
      {
        onSuccess: () => {
          setActiveModalType(null);
          setNoteInput("");
        },
      }
    );
  };

  const lastContactActivity = activities?.find((a) =>
    ["call", "whatsapp", "visit"].includes(a.type)
  );

  let lastContactLabel = "No contact logged yet";
  if (lastContactActivity) {
    const diffMs = nowMs - new Date(lastContactActivity.created_at).getTime();
    const days = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
    if (days === 0) {
      lastContactLabel = "Last contact: Today";
    } else if (days === 1) {
      lastContactLabel = "Last contact: Yesterday";
    } else {
      lastContactLabel = `Last contact: ${days}d ago`;
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5 font-sans select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
        <h3 className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          <History className="size-3.5 shrink-0 text-ink-muted" />
          <span>Activity &amp; timeline</span>
        </h3>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 text-[11px] font-medium text-ink-muted">
          <Clock className="size-3 shrink-0 text-ink-subtle" />
          <span>{lastContactLabel}</span>
        </span>
      </div>

      {/* Quick Log Actions */}
      {!readOnly && (
        <div className="space-y-2">
          <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Quick log
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCall}
              disabled={logActivityMutation.isPending}
              className="flex min-w-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 py-2.5 text-xs font-semibold text-ink transition-all hover:border-ink/25 hover:bg-inset active:scale-[0.98] disabled:opacity-50"
            >
              <Image
                src="/icons/phonecall-icon.png"
                alt="Phone Call"
                width={15}
                height={15}
                className="size-3.5 shrink-0 object-contain"
              />
              <span className="truncate">Call</span>
            </button>

            <button
              type="button"
              onClick={handleWhatsApp}
              disabled={logActivityMutation.isPending}
              className="flex min-w-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 py-2.5 text-xs font-semibold text-ink transition-all hover:border-ink/25 hover:bg-inset active:scale-[0.98] disabled:opacity-50"
            >
              <Image
                src="/icons/whatsappIcon.png"
                alt="WhatsApp"
                width={15}
                height={15}
                className="size-3.5 shrink-0 object-contain"
              />
              <span className="truncate">WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenNoteModal("visit")}
              disabled={logActivityMutation.isPending}
              className="flex min-w-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 py-2.5 text-xs font-semibold text-ink transition-all hover:border-ink/25 hover:bg-inset active:scale-[0.98] disabled:opacity-50"
            >
              <Image
                src="/icons/location-visit.png"
                alt="Visit"
                width={15}
                height={15}
                className="size-3.5 shrink-0 object-contain"
              />
              <span className="truncate">Visit</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenNoteModal("note")}
              disabled={logActivityMutation.isPending}
              className="flex min-w-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-card px-3 py-2.5 text-xs font-semibold text-ink transition-all hover:border-ink/25 hover:bg-inset active:scale-[0.98] disabled:opacity-50"
            >
              <Image
                src="/icons/Note-icon.png"
                alt="Note"
                width={15}
                height={15}
                className="size-3.5 shrink-0 object-contain"
              />
              <span className="truncate">Note</span>
            </button>
          </div>
        </div>
      )}

      {/* Timeline List */}
      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-6 text-xs text-ink-muted">
          <Loader2 className="size-4 animate-spin text-accent" />
          <span>Loading timeline…</span>
        </div>
      ) : isError ? (
        <p className="py-4 text-center text-xs text-danger">
          Could not load activity log.
        </p>
      ) : !activities || activities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-card p-6 text-center text-xs text-ink-muted">
          No activity history yet. Use the quick log actions above to record a call, message, or note.
        </div>
      ) : (
        <div className="relative my-2 ml-2.5 space-y-4 border-l border-line pl-5">
          {activities.map((item) => {
            const config = getTypeConfig(item.type);
            const Icon = config.icon;

            const dateStr = new Date(item.created_at).toLocaleString("en-IN", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div key={item.id} className="relative">
                {/* Timeline Dot */}
                <div
                  className={`absolute -left-[33px] top-0.5 flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-card ${config.iconBg}`}
                >
                  {config.imageSrc ? (
                    <Image
                      src={config.imageSrc}
                      alt={config.label}
                      width={14}
                      height={14}
                      className="size-3.5 shrink-0 object-contain"
                    />
                  ) : Icon ? (
                    <Icon className="size-3 shrink-0" />
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-semibold ${config.textClass}`}>
                      {config.label}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-ink-subtle tabular-nums">
                      {dateStr}
                    </span>
                  </div>

                  {item.note && (
                    <p className="rounded-xl border border-line bg-card px-3 py-2 text-xs leading-relaxed text-ink">
                      {item.note}
                    </p>
                  )}

                  <p className="text-[11px] text-ink-subtle">
                    By{" "}
                    <span className="font-semibold text-ink-muted">
                      {item.performed_by?.name || "System"}
                    </span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal for Visit / Note */}
      {activeModalType && (
        <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="pointer-events-auto w-full max-w-sm space-y-4 rounded-2xl border border-line bg-elevated p-5 shadow-float">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h4 className="flex items-center gap-2 font-heading text-sm font-bold text-ink">
                {activeModalType === "visit" ? (
                  <>
                    <Image
                      src="/icons/location-visit.png"
                      alt="Visit"
                      width={18}
                      height={18}
                      className="size-4.5 shrink-0 object-contain"
                    />
                    <span>Log showroom visit</span>
                  </>
                ) : (
                  <>
                    <Image
                      src="/icons/Note-icon.png"
                      alt="Note"
                      width={18}
                      height={18}
                      className="size-4.5 shrink-0 object-contain"
                    />
                    <span>Add activity note</span>
                  </>
                )}
              </h4>
              <button
                type="button"
                onClick={() => setActiveModalType(null)}
                className="cursor-pointer rounded-full p-1 text-ink-subtle transition-colors hover:bg-inset hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitNoteModal} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Notes / remarks (optional)
                </label>
                <textarea
                  rows={3}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder={
                    activeModalType === "visit"
                      ? "e.g. Inspected Harrier, discussed exchange value…"
                      : "e.g. Customer requested price quote over phone…"
                  }
                  className="w-full rounded-xl border border-line bg-canvas p-3 text-xs text-ink placeholder:text-ink-subtle focus:border-ink/30 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveModalType(null)}
                  className="cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={logActivityMutation.isPending}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover disabled:opacity-50"
                >
                  {logActivityMutation.isPending ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Send className="size-3.5" />
                  )}
                  <span>Save activity</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
