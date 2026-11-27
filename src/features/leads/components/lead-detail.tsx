"use client";

import { useState } from "react";
import Link from "next/link";
import { useLead } from "../hooks/use-lead";
import { useMe } from "@/src/features/auth/hooks/use-me";
import { LeadActivityTimeline } from "./lead-activity-timeline";
import { LeadFollowUps } from "./lead-follow-ups";
import { LeadStageControl } from "./lead-stage-control";
import { LeadInterestedCars } from "./lead-interested-cars";
import { EditLeadModal } from "./edit-lead-modal";
import type { LeadPriority } from "../types/lead-types";
import {
  ArrowLeft,
  User,
  Phone,
  Globe,
  IndianRupee,
  Calendar,
  MessageSquare,
  AlertTriangle,
  Edit3,
} from "lucide-react";

interface LeadDetailProps {
  leadId: string;
}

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
  new: "New lead",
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
  if (Number.isNaN(num)) return amountStr;
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(1)}L`;
  }
  return `₹${num.toLocaleString("en-IN")}`;
}

export function LeadDetail({ leadId }: LeadDetailProps) {
  const { data: user } = useMe();
  const { data: lead, isLoading, isError } = useLead(leadId);
  const [isEditOpen, setIsEditOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="w-full animate-pulse space-y-5 font-sans select-none">
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-full border border-line bg-canvas" />
          <div className="h-6 w-48 rounded-lg bg-inset" />
        </div>
        <div className="h-28 rounded-2xl border border-line bg-canvas" />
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
          href="/staff/leads"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to leads</span>
        </Link>

        <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-danger/25 bg-danger-light p-8 text-center">
          <div className="mx-auto grid size-10 place-items-center rounded-xl bg-danger text-inverse">
            <AlertTriangle className="size-5" />
          </div>
          <h3 className="font-heading text-base font-bold text-ink">
            Lead not found
          </h3>
          <p className="text-xs text-ink-muted">
            This lead does not exist or you do not have permission to view it.
          </p>
        </div>
      </div>
    );
  }

  const priority = PRIORITY_CONFIG[lead.priority] || PRIORITY_CONFIG.warm;
  const customerName = lead.customer?.name || "Customer";
  const customerPhone = lead.customer?.phone || "N/A";
  const stageLabel = STAGE_LABELS[lead.stage] || lead.stage;
  const sourceLabel = SOURCE_LABELS[lead.source] || lead.source;
  const isTerminal = lead.stage === "won" || lead.stage === "lost";

  const canEdit =
    !isTerminal &&
    user?.role !== "owner" &&
    (user?.role === "cro" ||
      (user?.role === "sales" && lead.assigned_to === user.id));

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

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-line pb-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/staff/leads"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-canvas text-ink-muted transition-colors hover:bg-inset hover:text-ink"
            aria-label="Back to leads"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate font-heading text-lg font-extrabold tracking-[-0.025em] text-ink sm:text-xl">
                {customerName}
              </h1>
              <span
                className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${priority.badgeClass}`}
              >
                {priority.label}
              </span>
              <span className="inline-flex items-center whitespace-nowrap rounded-full border border-line bg-canvas px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                {stageLabel}
              </span>
            </div>
            <p className="mt-0.5 truncate font-mono text-[11px] text-ink-subtle">
              Lead #{lead.id.length > 12 ? `${lead.id.slice(0, 8)}` : lead.id}
            </p>
          </div>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-line bg-canvas px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-inset active:scale-95"
          >
            <Edit3 className="size-3.5" />
            <span>Edit details</span>
          </button>
        )}
      </div>

      {/* Stage Stepper */}
      <LeadStageControl lead={lead} />

      {/* Main 7/5 Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-5 lg:col-span-7">
          {/* Customer Information */}
          <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5">
            <h3 className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              <User className="size-3.5 text-ink-muted" />
              <span>Customer information</span>
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-card p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Full name
                </span>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {customerName}
                </p>
              </div>

              <div className="rounded-xl border border-line bg-card p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Mobile phone
                </span>
                <a
                  href={`tel:${customerPhone}`}
                  className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-accent tabular-nums hover:underline"
                >
                  <Phone className="size-3.5 shrink-0" />
                  <span>{customerPhone}</span>
                </a>
              </div>

              <div className="rounded-xl border border-line bg-card p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Lead source
                </span>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <Globe className="size-3.5 shrink-0 text-ink-subtle" />
                  <span>{sourceLabel}</span>
                  {lead.source_note && (
                    <span className="font-normal text-ink-muted">
                      ({lead.source_note})
                    </span>
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-line bg-card p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Created on
                </span>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-ink tabular-nums">
                  <Calendar className="size-3.5 shrink-0 text-ink-subtle" />
                  <span>{createdDateStr}</span>
                </p>
              </div>
            </div>
          </section>

          {/* Budget & Requirements */}
          <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5">
            <h3 className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              <IndianRupee className="size-3.5 text-ink-muted" />
              <span>Budget &amp; requirements</span>
            </h3>

            <div className="space-y-3">
              <div className="rounded-xl border border-line bg-card p-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Target budget range
                </span>
                <p className="mt-1 font-heading text-base font-bold text-ink tabular-nums">
                  {budgetDisplay}
                </p>
              </div>

              {lead.remark ? (
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                    <MessageSquare className="size-3" />
                    <span>Initial remark</span>
                  </span>
                  <div className="rounded-xl border border-line bg-card p-3.5 text-xs leading-relaxed text-ink">
                    {lead.remark}
                  </div>
                </div>
              ) : (
                <p className="text-xs italic text-ink-subtle">
                  No remark provided.
                </p>
              )}
            </div>
          </section>

          {/* Interested Vehicles */}
          <LeadInterestedCars
            leadId={lead.id}
            interestedCars={lead.interested_cars}
            readOnly={isTerminal}
          />
        </div>

        {/* Right Column */}
        <div className="space-y-5 lg:col-span-5">
          <LeadFollowUps
            leadId={lead.id}
            nextFollowUp={lead.next_follow_up}
            readOnly={isTerminal}
          />

          <LeadActivityTimeline
            leadId={lead.id}
            customerPhone={lead.customer?.phone}
            readOnly={isTerminal}
          />
        </div>
      </div>

      {/* Edit Lead Modal */}
      {canEdit && (
        <EditLeadModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          lead={lead}
        />
      )}
    </div>
  );
}
