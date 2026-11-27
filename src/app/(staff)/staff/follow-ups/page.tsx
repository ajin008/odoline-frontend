"use client";

/* eslint-disable security/detect-object-injection */
import { formatISTDateTime } from "@/src/lib/formatters";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useActionFollowUps } from "@/src/features/leads/hooks/use-lead-follow-ups";
import type {
  LeadPriority,
  FollowUp,
} from "@/src/features/leads/types/lead-types";
import { FollowUpOutcomeModal } from "@/src/features/leads/components/follow-up-outcome-modal";
import {
  ArrowRight,
  Clock,
  CheckCircle2,
  Loader2,
  Calendar,
  ClipboardCheck,
} from "lucide-react";

type BucketType = "today" | "overdue" | "upcoming";

const PRIORITY_CONFIG: Record<
  LeadPriority,
  { label: string; badgeClass: string }
> = {
  very_hot: {
    label: "Very hot",
    badgeClass: "bg-danger-light text-danger",
  },
  hot: {
    label: "Hot",
    badgeClass: "bg-warning-light text-warning",
  },
  warm: {
    label: "Warm",
    badgeClass: "bg-highlight text-ink",
  },
  cold: {
    label: "Cold",
    badgeClass: "bg-accent-light text-accent",
  },
};

const STAGE_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  test_drive: "Test drive",
  discussion: "Discussion",
  won: "Won",
  lost: "Lost",
};

function getStageLabel(stage?: string | null): string {
  if (!stage) return "New";
  if (Object.prototype.hasOwnProperty.call(STAGE_LABELS, stage)) {
    return STAGE_LABELS[stage as keyof typeof STAGE_LABELS];
  }
  return stage;
}

export default function StaffFollowUpsPage() {
  const searchParams = useSearchParams();
  const bucketParam = searchParams.get("bucket") as BucketType | null;
  const [activeBucket, setActiveBucket] = useState<BucketType>(() => {
    return bucketParam && ["today", "overdue", "upcoming"].includes(bucketParam)
      ? bucketParam
      : "today";
  });
  const [prevBucketParam, setPrevBucketParam] = useState(bucketParam);

  if (bucketParam !== prevBucketParam) {
    setPrevBucketParam(bucketParam);
    if (bucketParam && ["today", "overdue", "upcoming"].includes(bucketParam)) {
      setActiveBucket(bucketParam);
    }
  }

  const [selectedOutcomeFu, setSelectedOutcomeFu] = useState<FollowUp | null>(
    null
  );

  const { data: todayList } = useActionFollowUps("today");
  const { data: overdueList } = useActionFollowUps("overdue");
  const { data: upcomingList } = useActionFollowUps("upcoming");

  const currentQuery =
    activeBucket === "today"
      ? todayList
      : activeBucket === "overdue"
        ? overdueList
        : upcomingList;

  const overdueCount = overdueList?.length || 0;

  const handleCall = (phone?: string) => {
    if (phone) {
      const cleanPhone = phone.replace(/\D/g, "");
      window.open(`tel:${cleanPhone}`, "_self");
    }
  };

  const handleWhatsApp = (phone?: string) => {
    if (phone) {
      let cleanPhone = phone.replace(/\D/g, "");
      if (cleanPhone.length === 10) {
        cleanPhone = `91${cleanPhone}`;
      }
      window.open(`https://wa.me/${cleanPhone}`, "_blank");
    }
  };

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Sticky Header & Bucket Tabs */}
      <div className="sticky -top-5 z-20 -mx-4 space-y-4 border-b border-line bg-card/95 px-4 pb-4 pt-1 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-7 lg:px-7">
        <div>
          <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
            Follow-ups
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Daily outreach list for customer callbacks, test drive reminders, and follow-ups.
          </p>
        </div>

        {/* Segmented Bucket Tabs */}
        <div className="no-scrollbar flex w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
          <button
            type="button"
            onClick={() => setActiveBucket("today")}
            className={[
              "flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:flex-initial",
              activeBucket === "today"
                ? "bg-cta text-cta-ink shadow-bento"
                : "text-ink-muted hover:text-ink",
            ].join(" ")}
          >
            <Clock className="size-3.5 shrink-0" />
            <span>Today</span>
            {todayList && todayList.length > 0 && (
              <span
                className={[
                  "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums",
                  activeBucket === "today"
                    ? "bg-card/20 text-cta-ink"
                    : "bg-inset text-ink-muted",
                ].join(" ")}
              >
                {todayList.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveBucket("overdue")}
            className={[
              "flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:flex-initial",
              activeBucket === "overdue"
                ? "bg-cta text-cta-ink shadow-bento"
                : "text-ink-muted hover:text-ink",
            ].join(" ")}
          >
            <Clock className="size-3.5 shrink-0" />
            <span>Overdue</span>
            {overdueCount > 0 && (
              <span className="rounded-full bg-danger px-1.5 py-0.5 font-mono text-[10px] font-bold text-inverse tabular-nums">
                {overdueCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveBucket("upcoming")}
            className={[
              "flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:flex-initial",
              activeBucket === "upcoming"
                ? "bg-cta text-cta-ink shadow-bento"
                : "text-ink-muted hover:text-ink",
            ].join(" ")}
          >
            <Calendar className="size-3.5 shrink-0" />
            <span>Upcoming</span>
            {upcomingList && upcomingList.length > 0 && (
              <span
                className={[
                  "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums",
                  activeBucket === "upcoming"
                    ? "bg-card/20 text-cta-ink"
                    : "bg-inset text-ink-muted",
                ].join(" ")}
              >
                {upcomingList.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Follow-up Action List */}
      {!currentQuery ? (
        <div className="flex items-center justify-center gap-2 py-16 text-xs text-ink-muted">
          <Loader2 className="size-4 animate-spin text-accent" />
          <span>Loading follow-ups…</span>
        </div>
      ) : currentQuery.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-dashed border-line bg-canvas p-10 text-center">
          <div className="mx-auto grid size-11 place-items-center rounded-xl bg-success-light text-success">
            <CheckCircle2 className="size-5" strokeWidth={2.25} />
          </div>
          <div className="space-y-1">
            <h3 className="font-heading text-sm font-bold text-ink">
              {activeBucket === "today"
                ? "Nothing due today"
                : activeBucket === "overdue"
                  ? "No overdue follow-ups"
                  : "No upcoming follow-ups scheduled"}
            </h3>
            <p className="mx-auto max-w-sm text-xs text-ink-muted">
              All customer follow-ups in this list are up to date.
            </p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-canvas">
          {currentQuery.map((fu) => {
            const customerName = fu.lead?.customer?.name || "Customer";
            const customerPhone = fu.lead?.customer?.phone || "N/A";
            const leadPriority = fu.lead?.priority || "warm";
            const priority =
              PRIORITY_CONFIG[leadPriority] || PRIORITY_CONFIG.warm;
            const stageLabel = getStageLabel(fu.lead?.stage);
            const dueStr = formatISTDateTime(fu.due_at);

            return (
              <div
                key={fu.id}
                className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-inset/50 sm:flex-row sm:items-center"
              >
                {/* Left: Customer Info & Due Time */}
                <div className="flex min-w-0 flex-1 items-start justify-between gap-3 sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-light font-heading text-sm font-bold text-accent">
                      {customerName.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          href={`/staff/leads/${fu.lead_id}`}
                          className="truncate font-heading text-sm font-bold text-ink transition-colors hover:text-accent"
                        >
                          {customerName}
                        </Link>
                        <span
                          className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${priority.badgeClass}`}
                        >
                          {priority.label}
                        </span>
                        <span className="inline-flex items-center whitespace-nowrap rounded-full border border-line bg-card px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                          {stageLabel}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                        <span className="font-mono font-medium tabular-nums">
                          {customerPhone}
                        </span>
                        <span className="text-line">·</span>
                        <span
                          className={[
                            "inline-flex items-center gap-1 font-mono text-[11px] tabular-nums",
                            activeBucket === "overdue"
                              ? "font-semibold text-danger"
                              : "text-ink-muted",
                          ].join(" ")}
                        >
                          <Clock
                            className={`size-3 shrink-0 ${
                              activeBucket === "overdue"
                                ? "text-danger"
                                : "text-ink-subtle"
                            }`}
                          />
                          <span>Due {dueStr}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Arrow */}
                  <Link
                    href={`/staff/leads/${fu.lead_id}`}
                    className="grid size-8 shrink-0 place-items-center rounded-full border border-line bg-card text-ink-muted transition-colors hover:text-ink sm:hidden"
                    title="View lead"
                  >
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>

                {/* Right: Outreach & Record Result */}
                <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2 border-t border-line pt-3 sm:w-auto sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCall(customerPhone)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-inset"
                      title="Call customer"
                    >
                      <Image
                        src="/icons/phonecall-icon.png"
                        alt="Call"
                        width={14}
                        height={14}
                        className="size-3.5 shrink-0 object-contain"
                      />
                      <span>Call</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleWhatsApp(customerPhone)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-success-light px-3 py-1.5 text-xs font-semibold text-success transition-opacity hover:opacity-85"
                      title="WhatsApp customer"
                    >
                      <Image
                        src="/icons/whatsappIcon.png"
                        alt="WhatsApp"
                        width={14}
                        height={14}
                        className="size-3.5 shrink-0 object-contain"
                      />
                      <span>WhatsApp</span>
                    </button>
                  </div>

                  <div className="flex flex-1 items-center justify-end gap-1.5 sm:flex-initial">
                    <button
                      type="button"
                      onClick={() => setSelectedOutcomeFu(fu)}
                      className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-cta px-3.5 py-1.5 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] sm:w-auto"
                    >
                      <ClipboardCheck className="size-3.5 shrink-0" />
                      <span>Record result</span>
                    </button>

                    <Link
                      href={`/staff/leads/${fu.lead_id}`}
                      className="hidden size-8 shrink-0 place-items-center rounded-full border border-line bg-card text-ink-muted transition-colors hover:border-ink/25 hover:text-ink sm:grid"
                      title="View lead"
                    >
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Outcome Modal */}
      <FollowUpOutcomeModal
        isOpen={!!selectedOutcomeFu}
        onClose={() => setSelectedOutcomeFu(null)}
        followUp={selectedOutcomeFu}
      />
    </div>
  );
}
