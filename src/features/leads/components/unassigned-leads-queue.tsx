"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Clock,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Loader2,
  ChevronDown,
  X,
  ShieldAlert,
} from "lucide-react";
import {
  useUnassignedLeads,
  useAssignLead,
  useStaffLoad,
  useBulkAssign,
} from "../hooks/use-unassigned-leads";
import { useStaff } from "@/src/features/team/hooks/use-staff";
import { CustomSelect } from "@/src/components/ui/custom-select";
import { formatISTDateTime } from "@/src/lib/formatters";
import type { LeadPriority } from "../types/lead-types";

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

export function UnassignedLeadsQueue() {
  const { data: leads = [], isLoading, isError, refetch } = useUnassignedLeads();
  const { data: staffList = [] } = useStaff("active");
  const { data: staffLoadList = [] } = useStaffLoad();
  const assignMutation = useAssignLead();
  const bulkAssignMutation = useBulkAssign();

  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [assigningLeadId, setAssigningLeadId] = useState<string | null>(null);
  const [confirmAssignAllStaff, setConfirmAssignAllStaff] = useState<{
    id: string;
    name: string;
    loadCount: number;
  } | null>(null);

  const loadMap = new Map<string, number>();
  staffLoadList.forEach((item) => {
    loadMap.set(item.staff_id, item.active_lead_count);
  });

  const repPickerOptions = staffList.map((staff) => {
    const activeCount = loadMap.get(staff.id) ?? 0;
    return {
      id: staff.id,
      name: staff.name,
      activeCount,
      label: `${staff.name} — ${activeCount} active`,
    };
  });

  const isAllSelected =
    leads.length > 0 && selectedLeadIds.length === leads.length;

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(leads.map((l) => l.id));
    }
  };

  const handleToggleSelectLead = (leadId: string) => {
    setSelectedLeadIds((prev) =>
      prev.includes(leadId)
        ? prev.filter((id) => id !== leadId)
        : [...prev, leadId]
    );
  };

  const handleAssignSingle = (leadId: string, targetStaffId: string) => {
    if (!targetStaffId) return;
    setAssigningLeadId(leadId);
    assignMutation.mutate(
      { id: leadId, assignedTo: targetStaffId },
      {
        onSettled: () => {
          setAssigningLeadId(null);
        },
      }
    );
  };

  const handleBulkAssignSelected = (targetStaffId: string) => {
    if (!targetStaffId || selectedLeadIds.length === 0) return;
    const targetRep = repPickerOptions.find((r) => r.id === targetStaffId);

    bulkAssignMutation.mutate(
      {
        assigned_to: targetStaffId,
        lead_ids: selectedLeadIds,
        staffName: targetRep?.name,
      },
      {
        onSuccess: () => {
          setSelectedLeadIds([]);
        },
      }
    );
  };

  const handleConfirmAssignAll = () => {
    if (!confirmAssignAllStaff) return;

    bulkAssignMutation.mutate(
      {
        assigned_to: confirmAssignAllStaff.id,
        assign_all: true,
        staffName: confirmAssignAllStaff.name,
      },
      {
        onSuccess: () => {
          setConfirmAssignAllStaff(null);
          setSelectedLeadIds([]);
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-3 font-sans select-none">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-24 space-y-3 rounded-2xl border border-line bg-canvas p-4"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-36 rounded bg-inset" />
              <div className="h-4 w-20 rounded bg-inset" />
            </div>
            <div className="h-3.5 w-48 rounded bg-inset" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-3 rounded-2xl border border-danger/25 bg-danger-light p-5 font-sans text-danger select-none">
        <div className="flex items-center gap-2">
          <AlertCircle className="size-4.5 shrink-0" />
          <h3 className="text-sm font-bold">Couldn&apos;t load unassigned leads</h3>
        </div>
        <p className="text-xs opacity-90">
          Something went wrong while fetching the queue. Please try again.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-3.5 py-1.5 text-xs font-semibold text-cta-ink transition-colors hover:bg-cta-hover"
        >
          <RefreshCw className="size-3.5" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  if (leads.length === 0) {
    return (
      <div className="mx-auto my-8 max-w-md space-y-3 rounded-2xl border border-dashed border-line bg-canvas p-10 text-center select-none">
        <div className="mx-auto grid size-11 place-items-center rounded-xl bg-success-light text-success">
          <CheckCircle2 className="size-5" strokeWidth={2} />
        </div>
        <div className="space-y-1">
          <h3 className="font-heading text-base font-bold tracking-tight text-ink">
            All leads assigned
          </h3>
          <p className="text-xs text-ink-muted">
            Every open enquiry is currently assigned to a sales team member.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 font-sans select-none">
      {/* Control Bar */}
      <div className="space-y-3 rounded-2xl border border-line bg-canvas p-3.5 sm:p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink transition-colors hover:text-accent">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={handleToggleSelectAll}
                className="size-4 cursor-pointer rounded border-line accent-accent"
              />
              <span>Select all</span>
            </label>

            <span className="text-xs text-ink-subtle" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-ink-muted">
              {leads.length} {leads.length === 1 ? "unassigned lead" : "unassigned leads"}
            </span>
          </div>

          <div className="relative w-full shrink-0 sm:w-auto">
            <select
              value=""
              onChange={(e) => {
                const staffId = e.target.value;
                if (!staffId) return;
                const rep = repPickerOptions.find((r) => r.id === staffId);
                if (rep) {
                  setConfirmAssignAllStaff({
                    id: rep.id,
                    name: rep.name,
                    loadCount: rep.activeCount,
                  });
                }
              }}
              disabled={bulkAssignMutation.isPending}
              className="h-9 w-full cursor-pointer appearance-none rounded-full border border-line bg-card pl-3.5 pr-8 text-xs font-semibold text-ink transition-colors hover:border-line-focus focus:border-accent focus:outline-none disabled:opacity-50 sm:w-auto"
            >
              <option value="">Assign all to…</option>
              {repPickerOptions.map((rep) => (
                <option key={rep.id} value={rep.id}>
                  {rep.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-subtle" />
          </div>
        </div>

        {/* Multi-Select Bulk Action Bar */}
        {selectedLeadIds.length > 0 && (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-accent-light px-3.5 py-2.5 text-xs font-semibold text-ink">
            <div className="flex items-center gap-2">
              <UserCheck className="size-4 shrink-0 text-accent" />
              <span>{selectedLeadIds.length} selected</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <select
                  value=""
                  onChange={(e) => handleBulkAssignSelected(e.target.value)}
                  disabled={bulkAssignMutation.isPending}
                  className="h-8 cursor-pointer appearance-none rounded-full bg-cta pl-3.5 pr-7 text-xs font-semibold text-cta-ink transition-colors hover:bg-cta-hover disabled:opacity-50"
                >
                  <option value="" className="bg-card text-ink">
                    Assign selected to…
                  </option>
                  {repPickerOptions.map((rep) => (
                    <option key={rep.id} value={rep.id} className="bg-card text-ink">
                      {rep.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3 -translate-y-1/2 text-cta-ink" />
              </div>

              <button
                type="button"
                onClick={() => setSelectedLeadIds([])}
                className="cursor-pointer rounded-full p-1 text-ink-subtle transition-colors hover:bg-card hover:text-ink"
                aria-label="Clear selection"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Queue Rows */}
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-canvas">
        {leads.map((lead) => {
          const customerName = lead.customer?.name || "Customer";
          const customerPhone = lead.customer?.phone || "No phone";
          const priority = PRIORITY_CONFIG[lead.priority] || PRIORITY_CONFIG.warm;
          const stageLabel = STAGE_LABELS[lead.stage] || lead.stage;
          const sourceLabel = SOURCE_LABELS[lead.source] || lead.source;

          const isSelected = selectedLeadIds.includes(lead.id);
          const isCurrentlyAssigning =
            assigningLeadId === lead.id && assignMutation.isPending;

          const createdDateStr = new Date(lead.created_at).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          });

          const nextFu = lead.next_follow_up;
          const isOverdue = nextFu?.due_state === "overdue";
          const isDueToday = nextFu?.due_state === "due_today";

          return (
            <div
              key={lead.id}
              className={[
                "flex flex-col justify-between gap-3 p-4 transition-colors sm:flex-row sm:items-center",
                isSelected ? "bg-accent-light/50" : "hover:bg-card/70",
              ].join(" ")}
            >
              {/* Left: Checkbox + Customer Info */}
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => handleToggleSelectLead(lead.id)}
                  className="mt-1 size-4 shrink-0 cursor-pointer rounded border-line accent-accent"
                />

                <div className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-light font-heading text-xs font-bold text-accent">
                  {customerName.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      href={`/owner/crm/leads/${lead.id}`}
                      className="truncate text-sm font-bold text-ink transition-colors hover:text-accent"
                    >
                      {customerName}
                    </Link>

                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${priority.className}`}
                    >
                      {priority.label}
                    </span>

                    <span className="inline-flex items-center rounded-full border border-line bg-card px-2 py-0.5 text-[10px] font-medium text-ink-muted">
                      {stageLabel}
                    </span>

                    <span className="inline-flex items-center rounded-full bg-inset px-2 py-0.5 text-[10px] font-medium text-ink-subtle">
                      {sourceLabel}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-ink-subtle">
                    <span>{customerPhone}</span>
                    <span aria-hidden="true">·</span>
                    <span>Added {createdDateStr}</span>

                    {nextFu && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span
                          className={[
                            "inline-flex items-center gap-1 font-sans text-[11px] font-semibold",
                            isOverdue
                              ? "text-danger"
                              : isDueToday
                                ? "text-warning"
                                : "text-ink-subtle",
                          ].join(" ")}
                        >
                          <Clock className="size-3" />
                          <span>
                            {isOverdue
                              ? "Overdue"
                              : isDueToday
                                ? "Due today"
                                : `Due ${formatISTDateTime(nextFu.due_at)}`}
                          </span>
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Single Assign Picker */}
              <div className="w-full shrink-0 sm:w-56">
                <CustomSelect
                  options={repPickerOptions.map((staff) => ({
                    value: staff.id,
                    label: staff.name,
                    description: `${staff.activeCount} active lead${staff.activeCount === 1 ? "" : "s"}`,
                    icon: <UserCheck className="size-3.5 text-ink-muted" />,
                  }))}
                  value=""
                  disabled={isCurrentlyAssigning || bulkAssignMutation.isPending}
                  onChange={(staffId) => handleAssignSingle(lead.id, staffId)}
                  placeholder={isCurrentlyAssigning ? "Assigning…" : "Assign to sales rep…"}
                  className="w-full"
                  buttonClassName="w-full h-9 bg-card text-xs font-semibold text-ink rounded-full border border-line hover:border-line-focus"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Assign All Confirmation Modal */}
      {confirmAssignAllStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-line bg-elevated p-5 font-sans shadow-float">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h4 className="flex items-center gap-2 font-heading text-base font-bold text-ink">
                <UserCheck className="size-4 text-accent" />
                Confirm bulk assignment
              </h4>
              <button
                type="button"
                onClick={() => setConfirmAssignAllStaff(null)}
                className="cursor-pointer rounded-full p-1 text-ink-subtle transition-colors hover:bg-inset hover:text-ink"
                aria-label="Close modal"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-ink">
              <p className="text-sm font-semibold">
                Assign all{" "}
                <span className="font-mono font-bold text-accent">{leads.length}</span>{" "}
                unassigned leads to{" "}
                <span className="font-bold">{confirmAssignAllStaff.name}</span>?
              </p>
              <p className="text-ink-muted">
                Current active load:{" "}
                <span className="font-mono font-semibold text-ink">
                  {confirmAssignAllStaff.loadCount} leads
                </span>
              </p>

              <div className="space-y-1 rounded-xl bg-warning-light p-3 text-[11px] text-warning">
                <p className="flex items-center gap-1.5 font-semibold">
                  <ShieldAlert className="size-3.5 shrink-0" />
                  Note
                </p>
                <p>
                  All currently open unassigned leads will be assigned to this team member immediately.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAssignAllStaff(null)}
                disabled={bulkAssignMutation.isPending}
                className="cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-line-focus"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAssignAll}
                disabled={bulkAssignMutation.isPending}
                className="flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-colors hover:bg-cta-hover disabled:opacity-50"
              >
                {bulkAssignMutation.isPending && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                <span>Assign all</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
