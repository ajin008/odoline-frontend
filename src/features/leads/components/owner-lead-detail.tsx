"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useLead } from "../hooks/use-lead";
import { useLeadStageHistory } from "../hooks/use-lead-stage";
import { useAssignLead } from "../hooks/use-unassigned-leads";
import { useStaff } from "@/src/features/team/hooks/use-staff";
import { LeadActivityTimeline } from "./lead-activity-timeline";
import { LeadFollowUps } from "./lead-follow-ups";
import { LeadInterestedCars } from "./lead-interested-cars";
import type { LeadPriority } from "../types/lead-types";
import { CustomSelect } from "@/src/components/ui/custom-select";
import {
  ArrowLeft,
  User,
  Phone,
  Globe,
  Calendar,
  MessageSquare,
  AlertTriangle,
  UserCheck,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
  X,
} from "lucide-react";

interface OwnerLeadDetailProps {
  leadId: string;
}

const PRIORITY_CONFIG: Record<
  LeadPriority,
  { label: string; className: string }
> = {
  very_hot: {
    label: "Very hot",
    className: "bg-danger-light text-danger",
  },
  hot: {
    label: "Hot",
    className: "bg-warning-light text-warning",
  },
  warm: {
    label: "Warm",
    className: "bg-highlight-light text-ink",
  },
  cold: {
    label: "Cold",
    className: "bg-inset text-ink-muted",
  },
};

const STAGE_STEPS = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "test_drive", label: "Test drive" },
  { key: "discussion", label: "Discussion" },
  { key: "won", label: "Won" },
] as const;

const STAGE_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  test_drive: "Test drive",
  discussion: "Discussion",
  won: "Won",
  lost: "Lost",
};

const SOURCE_LABELS: Record<string, string> = {
  walk_in: "Walk-in",
  whatsapp: "WhatsApp",
  phone: "Phone call",
  referral: "Referral",
  instagram: "Instagram",
  olx: "OLX",
  other: "Other",
};

function formatCurrency(amountStr: string | null): string {
  if (!amountStr) return "";
  const num = Number(amountStr);
  if (isNaN(num)) return amountStr;
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(1)}L`;
  }
  return `₹${num.toLocaleString("en-IN")}`;
}

export function OwnerLeadDetail({ leadId }: OwnerLeadDetailProps) {
  const { data: lead, isLoading, isError } = useLead(leadId);
  const { data: stageHistory = [] } = useLeadStageHistory(leadId);
  const { data: staffList = [] } = useStaff("active");
  const assignMutation = useAssignLead();

  const [isAuditExpanded, setIsAuditExpanded] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState("");

  useEffect(() => {
    if (!isAssignOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsAssignOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isAssignOpen]);

  if (isLoading) {
    return (
      <div className="w-full animate-pulse space-y-5 font-sans select-none">
        <div className="h-5 w-32 rounded bg-inset" />
        <div className="h-28 rounded-2xl border border-line bg-canvas" />
        <div className="h-24 rounded-2xl border border-line bg-canvas" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="h-64 rounded-2xl border border-line bg-canvas lg:col-span-7" />
          <div className="h-64 rounded-2xl border border-line bg-canvas lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (isError || !lead) {
    return (
      <div className="w-full space-y-5 font-sans select-none">
        <Link
          href="/owner/crm?tab=all"
          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to leads</span>
        </Link>

        <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-danger/25 bg-danger-light p-8 text-center">
          <div className="mx-auto grid size-10 place-items-center rounded-xl bg-card text-danger">
            <AlertTriangle className="size-5" />
          </div>
          <h2 className="font-heading text-base font-bold text-danger">
            Lead not found
          </h2>
          <p className="text-xs text-ink-muted">
            This lead doesn&apos;t exist or has been removed.
          </p>
        </div>
      </div>
    );
  }

  const priority = PRIORITY_CONFIG[lead.priority] || PRIORITY_CONFIG.warm;
  const customerName = lead.customer?.name || "Customer";
  const customerPhone = lead.customer?.phone || "No phone";
  const stageLabel = STAGE_LABELS[lead.stage] || lead.stage;
  const sourceLabel = SOURCE_LABELS[lead.source] || lead.source;

  const isWon = lead.stage === "won";
  const isLost = lead.stage === "lost";
  const isTerminal = isWon || isLost;

  const minBudget = formatCurrency(lead.budget_min);
  const maxBudget = formatCurrency(lead.budget_max);
  let budgetDisplay = "Not specified";
  if (minBudget && maxBudget) {
    budgetDisplay = `${minBudget} – ${maxBudget}`;
  } else if (minBudget) {
    budgetDisplay = `From ${minBudget}`;
  } else if (maxBudget) {
    budgetDisplay = `Up to ${maxBudget}`;
  }

  const createdDateStr = new Date(lead.created_at).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const stageOrder = ["new", "contacted", "test_drive", "discussion", "won"];
  const currentStageIdx = stageOrder.indexOf(lead.stage);

  const getStepStatus = (stepKey: string) => {
    if (isLost) return "lost";
    if (lead.stage === stepKey) return "current";
    const stepIndex = stageOrder.indexOf(stepKey);
    if (currentStageIdx > stepIndex || lead.stage === "won") return "completed";
    return "upcoming";
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffId) return;

    assignMutation.mutate(
      { id: lead.id, assignedTo: selectedStaffId },
      {
        onSuccess: () => {
          setIsAssignOpen(false);
        },
      }
    );
  };

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Back Link */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/owner/crm?tab=all"
          className="group inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to leads</span>
        </Link>

        <span className="rounded-full border border-line bg-canvas px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
          Owner view
        </span>
      </div>

      {/* Header Card */}
      <section className="rounded-2xl border border-line bg-canvas p-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent-light font-heading text-base font-extrabold text-accent">
              {customerName.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
                  {customerName}
                </h1>
                {!isTerminal && (
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${priority.className}`}
                  >
                    {priority.label}
                  </span>
                )}
                <span
                  className={[
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                    isWon
                      ? "bg-success-light text-success"
                      : isLost
                        ? "bg-danger-light text-danger"
                        : "border border-line bg-card text-ink",
                  ].join(" ")}
                >
                  {stageLabel}
                </span>
              </div>
              <p className="truncate font-mono text-[11px] text-ink-subtle">
                {customerPhone} · Added {createdDateStr}
              </p>
            </div>
          </div>

          {/* Assigned Staff + Reassign Control */}
          <div className="flex w-full shrink-0 items-center justify-between gap-3 rounded-xl border border-line bg-card p-2.5 pl-3.5 md:w-auto md:justify-start">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-inset text-ink-muted">
                <UserCheck className="size-4" strokeWidth={1.75} />
              </span>
              <div className="min-w-0">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  {isTerminal ? "Worked by" : "Assigned to"}
                </span>
                <span className="block truncate text-xs font-bold text-ink">
                  {lead.assigned_rep?.name || "Unassigned"}
                </span>
              </div>
            </div>

            {!isTerminal && (
              <button
                type="button"
                onClick={() => {
                  setSelectedStaffId(lead.assigned_to || "");
                  setIsAssignOpen(true);
                }}
                className="shrink-0 cursor-pointer rounded-full bg-cta px-3.5 py-1.5 text-xs font-semibold text-cta-ink transition-all hover:bg-cta-hover active:scale-[0.98]"
              >
                Reassign
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Pipeline Journey Line & Stage History */}
      <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-[15px] font-bold tracking-tight text-ink">
              Sales pipeline
            </h2>
            <p className="text-xs text-ink-subtle">
              Current stage and transition history
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAuditExpanded((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:border-line-focus hover:text-ink"
          >
            <span>
              {isAuditExpanded
                ? "Hide history"
                : `Stage history (${stageHistory.length})`}
            </span>
            {isAuditExpanded ? (
              <ChevronUp className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </button>
        </div>

        {/* Signature Continuous-Line Stage Track */}
        <div className="rounded-xl border border-line bg-card px-4 py-5 sm:px-6">
          <ol className="flex items-center">
            {STAGE_STEPS.map((step, i) => {
              const status = getStepStatus(step.key);
              const isCompleted = status === "completed";
              const isCurrent = status === "current";
              const isLostState = status === "lost";

              return (
                <li
                  key={step.key}
                  className="flex flex-1 flex-col items-center last:flex-none"
                >
                  <div className="flex w-full items-center">
                    <span
                      className={[
                        "size-3.5 shrink-0 rounded-full transition-all",
                        isCompleted
                          ? "bg-accent"
                          : isCurrent
                            ? isWon
                              ? "bg-success ring-4 ring-success-light"
                              : "bg-highlight ring-4 ring-highlight/25"
                            : isLostState
                              ? "bg-danger/40"
                              : "border-2 border-line bg-card",
                      ].join(" ")}
                    />
                    {i < STAGE_STEPS.length - 1 && (
                      <span
                        className={[
                          "h-0.5 flex-1",
                          isCompleted ? "bg-accent" : "bg-line",
                        ].join(" ")}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-3 flex justify-between gap-2 text-[11px]">
            {STAGE_STEPS.map((step) => {
              const status = getStepStatus(step.key);
              return (
                <span
                  key={step.key}
                  className={[
                    "truncate",
                    status === "current"
                      ? "font-bold text-ink"
                      : status === "completed"
                        ? "font-medium text-ink-muted"
                        : "text-ink-subtle",
                  ].join(" ")}
                >
                  {step.label}
                </span>
              );
            })}
          </div>
        </div>

        {/* Collapsible Stage History */}
        {isAuditExpanded && (
          <div className="space-y-2 border-t border-line pt-4">
            {stageHistory.length === 0 ? (
              <p className="py-2 text-xs text-ink-subtle">
                No stage changes recorded yet.
              </p>
            ) : (
              <div className="max-h-52 divide-y divide-line overflow-y-auto rounded-xl border border-line bg-card text-xs">
                {stageHistory.map((h) => {
                  const transitionDateStr = new Date(
                    h.created_at
                  ).toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  return (
                    <div
                      key={h.id}
                      className="flex flex-col justify-between gap-2 p-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 font-mono text-[11px] font-semibold">
                          <span className="uppercase text-ink-subtle">
                            {h.from_stage || "None"}
                          </span>
                          <span className="text-ink-subtle">→</span>
                          <span className="uppercase text-accent">
                            {h.to_stage}
                          </span>
                        </div>
                        {h.notes && (
                          <p className="text-xs text-ink-muted">
                            &ldquo;{h.notes}&rdquo;
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 text-[11px] text-ink-subtle sm:text-right">
                        <p className="font-medium text-ink">
                          {h.changed_by?.name || "System"}
                        </p>
                        <p className="font-mono text-[10px]">
                          {transitionDateStr}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Main 2-Column Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column (7/12): Buyer Details, Budget & Interested Cars */}
        <div className="space-y-5 lg:col-span-7">
          <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5">
            <h2 className="font-heading text-[15px] font-bold tracking-tight text-ink">
              Buyer &amp; requirements
            </h2>

            {/* Hairline 2x2 Spec-Sheet Grid */}
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
              <div className="space-y-1 bg-card p-3.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Mobile phone
                </span>
                <div>
                  <a
                    href={`tel:${customerPhone}`}
                    className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-ink transition-colors hover:text-accent"
                  >
                    <Phone className="size-3.5 text-ink-subtle" />
                    <span>{customerPhone}</span>
                  </a>
                </div>
              </div>

              <div className="space-y-1 bg-card p-3.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Target budget
                </span>
                <p className="font-heading text-sm font-extrabold tabular-nums text-ink">
                  {budgetDisplay}
                </p>
              </div>

              <div className="space-y-1 bg-card p-3.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Lead source
                </span>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <Globe className="size-3.5 text-ink-subtle" />
                  <span>{sourceLabel}</span>
                  {lead.source_note && (
                    <span className="font-normal text-ink-subtle">
                      ({lead.source_note})
                    </span>
                  )}
                </p>
              </div>

              <div className="space-y-1 bg-card p-3.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Created on
                </span>
                <p className="flex items-center gap-1.5 font-mono text-xs font-medium text-ink">
                  <Calendar className="size-3.5 text-ink-subtle" />
                  <span>{createdDateStr}</span>
                </p>
              </div>
            </div>

            {/* Won Deal Summary */}
            {isWon && (
              <div className="space-y-2 rounded-xl border border-success/20 bg-success-light p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-success">
                    <CheckCircle2 className="size-4" />
                    Closed won deal
                  </span>
                  {lead.won_price && (
                    <span className="font-heading text-sm font-extrabold tabular-nums text-success">
                      {formatCurrency(lead.won_price)}
                    </span>
                  )}
                </div>

                {lead.won_car && (
                  <div className="space-y-0.5 border-t border-success/20 pt-2 text-xs text-ink">
                    <p className="font-semibold">
                      {lead.won_car.year} {lead.won_car.make} {lead.won_car.model}
                    </p>
                    <p className="font-mono text-[11px] text-ink-muted">
                      {lead.won_car.reg_number}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Lost Summary */}
            {isLost && (
              <div className="space-y-1.5 rounded-xl border border-danger/20 bg-danger-light p-4">
                <span className="flex items-center gap-1.5 text-xs font-bold text-danger">
                  <XCircle className="size-4" />
                  Closed lost
                </span>
                <p className="text-xs leading-relaxed text-ink">
                  {lead.lost_reason || "No specific reason logged."}
                </p>
              </div>
            )}

            {/* Initial Remark */}
            {lead.remark && (
              <div className="space-y-1.5">
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  <MessageSquare className="size-3" />
                  Initial notes
                </span>
                <div className="rounded-xl border border-line bg-card p-3.5 text-xs leading-relaxed text-ink">
                  {lead.remark}
                </div>
              </div>
            )}
          </section>

          <LeadInterestedCars
            leadId={lead.id}
            interestedCars={lead.interested_cars}
            readOnly={true}
          />
        </div>

        {/* Right Column (5/12): Follow-ups & Activity Timeline */}
        <div className="space-y-5 lg:col-span-5">
          <LeadFollowUps
            leadId={lead.id}
            nextFollowUp={lead.next_follow_up}
            readOnly={true}
          />

          <LeadActivityTimeline
            leadId={lead.id}
            customerPhone={lead.customer?.phone}
            readOnly={true}
          />
        </div>
      </div>

      {/* Owner Reassignment Modal */}
      {isAssignOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setIsAssignOpen(false)}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-2xl border border-line bg-elevated p-5 shadow-float"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="flex items-center gap-2 font-heading text-base font-bold text-ink">
                <UserCheck className="size-4 text-accent" />
                Reassign lead
              </h3>
              <button
                type="button"
                onClick={() => setIsAssignOpen(false)}
                className="cursor-pointer rounded-full p-1 text-ink-subtle transition-colors hover:bg-inset hover:text-ink"
                aria-label="Close modal"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-medium text-ink">
                  Sales representative
                </label>
                <CustomSelect
                  options={staffList.map((staff) => ({
                    value: staff.id,
                    label: staff.name,
                    description: staff.position || "Sales Executive",
                    icon: <User className="size-3.5 text-ink-muted" />,
                  }))}
                  value={selectedStaffId}
                  onChange={(val) => setSelectedStaffId(val)}
                  placeholder="Select sales staff member…"
                  className="w-full"
                  buttonClassName="w-full h-10 bg-card text-xs font-semibold text-ink rounded-xl border border-line hover:border-line-focus transition-colors"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAssignOpen(false)}
                  className="cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-focus"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignMutation.isPending || !selectedStaffId}
                  className="flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover disabled:opacity-50"
                >
                  {assignMutation.isPending && (
                    <Loader2 className="size-3.5 animate-spin" />
                  )}
                  <span>Confirm reassignment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
