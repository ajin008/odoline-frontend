"use client";

import Link from "next/link";
import type { Lead, LeadPriority } from "../types/lead-types";
import {
  User,
  UserX,
  Phone,
  Globe,
  IndianRupee,
  Calendar,
  CheckCircle2,
  XCircle,
  Car as CarIcon,
} from "lucide-react";

interface LeadCardProps {
  lead: Lead;
  onClick?: () => void;
  showAssignedRep?: boolean;
  href?: string;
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

function formatCurrency(amountStr?: string | null): string {
  if (!amountStr) return "";
  const num = Number(amountStr);
  if (isNaN(num)) return amountStr;
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(1)}L`;
  }
  return `₹${num.toLocaleString("en-IN")}`;
}

export function LeadCard({
  lead,
  onClick,
  showAssignedRep,
  href,
}: LeadCardProps) {
  const isWon = lead.stage === "won";
  const isLost = lead.stage === "lost";
  const priority = PRIORITY_CONFIG[lead.priority] || PRIORITY_CONFIG.warm;
  const linkTarget = href || `/staff/leads/${lead.id}`;

  const customerName = lead.customer?.name || "Customer";
  const customerPhone = lead.customer?.phone || "No phone";
  const stageLabel = STAGE_LABELS[lead.stage] || lead.stage;
  const sourceLabel = SOURCE_LABELS[lead.source] || lead.source;

  const minBudget = formatCurrency(lead.budget_min);
  const maxBudget = formatCurrency(lead.budget_max);
  let budgetDisplay = "";
  if (minBudget && maxBudget) {
    budgetDisplay = `${minBudget} – ${maxBudget}`;
  } else if (minBudget) {
    budgetDisplay = `From ${minBudget}`;
  } else if (maxBudget) {
    budgetDisplay = `Up to ${maxBudget}`;
  }

  const createdDateStr = new Date(lead.created_at).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const wonDateStr = lead.won_at
    ? new Date(lead.won_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  const lostDateStr = lead.lost_at
    ? new Date(lead.lost_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  const cardContent = (
    <div className="group flex h-full cursor-pointer flex-col justify-between rounded-2xl border border-line bg-canvas p-4 font-sans transition-all duration-200 hover:-translate-y-0.5 hover:border-line-focus hover:shadow-bento select-none">
      <div className="space-y-3">
        {/* Header: Avatar, Name, Phone & Priority/Status */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-light font-heading text-xs font-bold text-accent">
              {customerName.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <h3 className="truncate font-heading text-sm font-bold text-ink transition-colors group-hover:text-accent">
                {customerName}
              </h3>
              <div className="flex items-center gap-1 font-mono text-[11px] text-ink-subtle">
                <Phone className="size-3 shrink-0" />
                <span className="truncate">{customerPhone}</span>
              </div>
            </div>
          </div>

          {isWon ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-light px-2.5 py-0.5 text-[10px] font-semibold text-success">
              <CheckCircle2 className="size-3" />
              <span>Won</span>
            </span>
          ) : isLost ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-danger-light px-2.5 py-0.5 text-[10px] font-semibold text-danger">
              <XCircle className="size-3" />
              <span>Lost</span>
            </span>
          ) : (
            <span
              className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${priority.className}`}
            >
              {priority.label}
            </span>
          )}
        </div>

        {/* Won Details */}
        {isWon && (
          <div className="space-y-1.5 rounded-xl border border-line bg-card p-3 text-xs">
            <div className="flex items-center gap-1.5 font-heading font-bold text-ink">
              <CarIcon className="size-3.5 shrink-0 text-success" />
              <span className="truncate">
                {lead.won_car
                  ? `${lead.won_car.year} ${lead.won_car.make} ${lead.won_car.model}`
                  : "Purchased vehicle"}
              </span>
            </div>

            {lead.won_car?.reg_number && (
              <p className="font-mono text-[11px] text-ink-subtle">
                {lead.won_car.reg_number}
              </p>
            )}

            {lead.won_price && (
              <div className="flex items-center justify-between border-t border-line pt-1.5">
                <span className="text-[11px] text-ink-subtle">Deal value</span>
                <span className="font-mono text-xs font-bold tabular-nums text-success">
                  {formatCurrency(lead.won_price)}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Lost Details */}
        {isLost && (
          <div className="space-y-1 rounded-xl border border-line bg-card p-3 text-xs">
            <span className="block text-[11px] font-semibold text-danger">
              Reason for loss
            </span>
            <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
              {lead.lost_reason || "No reason specified"}
            </p>
          </div>
        )}

        {/* Active Details */}
        {!isWon && !isLost && (
          <>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center rounded-full border border-line bg-card px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                {stageLabel}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                <Globe className="size-3 text-ink-subtle" />
                <span>{sourceLabel}</span>
                {lead.source_note && (
                  <span className="text-ink-subtle">({lead.source_note})</span>
                )}
              </span>
            </div>

            {budgetDisplay && (
              <div className="flex items-center gap-1.5 rounded-xl border border-line bg-card px-3 py-2 text-xs">
                <IndianRupee className="size-3.5 shrink-0 text-ink-subtle" />
                <span className="font-mono font-semibold tabular-nums text-ink">
                  {budgetDisplay}
                </span>
              </div>
            )}

            {lead.remark && (
              <p className="line-clamp-2 text-xs text-ink-muted">
                &ldquo;{lead.remark}&rdquo;
              </p>
            )}
          </>
        )}
      </div>

      {/* Footer: Date & Assigned Rep */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-[11px] text-ink-subtle">
        <div className="flex min-w-0 items-center gap-1 font-mono text-[10px]">
          <Calendar className="size-3 shrink-0" />
          <span className="truncate">
            {isWon && wonDateStr
              ? `Won ${wonDateStr}`
              : isLost && lostDateStr
                ? `Lost ${lostDateStr}`
                : `Added ${createdDateStr}`}
          </span>
        </div>

        {showAssignedRep &&
          (lead.assigned_rep?.name ? (
            <span className="inline-flex max-w-[140px] shrink-0 items-center gap-1 rounded-full bg-accent-light px-2 py-0.5 text-[10px] font-semibold text-accent">
              <User className="size-3 shrink-0" />
              <span className="truncate">{lead.assigned_rep.name}</span>
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-inset px-2 py-0.5 text-[10px] font-medium text-ink-subtle">
              <UserX className="size-3 shrink-0" />
              <span>Unassigned</span>
            </span>
          ))}
      </div>
    </div>
  );

  if (onClick) {
    return <div onClick={onClick}>{cardContent}</div>;
  }

  return (
    <Link href={linkTarget} className="block h-full">
      {cardContent}
    </Link>
  );
}
