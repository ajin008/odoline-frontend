"use client";

import { useState } from "react";
import { useDepartments } from "../hooks/use-departments";
import { useDepartmentActions } from "../hooks/use-department-actions";
import { DepartmentModal } from "./department-modal";
import { ConfirmModal } from "@/src/components/ui/confirm-modal";
import type { Department } from "../types/department-types";
import { WEEKLY_HOLIDAY_LABELS } from "../types/department-types";
import {
  Layers,
  Plus,
  Clock,
  Calendar,
  Pencil,
  Power,
  RefreshCw,
  Users,
  CheckCircle2,
  PauseCircle,
  Building2,
} from "lucide-react";

function formatTime12h(timeStr: string) {
  if (!timeStr) return "—";
  const parts = timeStr.split(":");
  let h = parseInt(parts[0], 10);
  const m = parts[1] || "00";
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12;
  h = h ? h : 12;
  const formattedHour = h < 10 ? `0${h}` : `${h}`;
  return `${formattedHour}:${m} ${ampm}`;
}

export function DepartmentSettings() {
  const [statusFilter, setStatusFilter] = useState<
    "active" | "inactive" | "all"
  >("active");
  const { data: departments = [], isLoading } = useDepartments(statusFilter);
  const { deactivateDepartment, activateDepartment } = useDepartmentActions();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);

  const [deactivateTarget, setDeactivateTarget] = useState<Department | null>(
    null
  );
  const [activateTarget, setActivateTarget] = useState<Department | null>(null);

  const handleOpenAdd = () => {
    setSelectedDept(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dept: Department) => {
    setSelectedDept(dept);
    setIsModalOpen(true);
  };

  const handleConfirmDeactivate = () => {
    if (deactivateTarget) {
      deactivateDepartment.mutate(deactivateTarget.id, {
        onSuccess: () => setDeactivateTarget(null),
      });
    }
  };

  const handleConfirmActivate = () => {
    if (activateTarget) {
      activateDepartment.mutate(activateTarget.id, {
        onSuccess: () => setActivateTarget(null),
      });
    }
  };

  const filterTabs = [
    { key: "active" as const, label: "Active", icon: CheckCircle2 },
    { key: "inactive" as const, label: "Inactive", icon: PauseCircle },
    { key: "all" as const, label: "All", icon: Layers },
  ];

  return (
    <div className="space-y-5 font-sans select-none">
      {/* Header & CTA */}
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-heading text-base font-bold tracking-tight text-ink">
              Showroom departments
            </h2>
            <span className="rounded-full bg-accent-light px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-accent">
              {departments.length}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">
            Configure shift timings and weekly off days for your showroom staff.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98]"
        >
          <Plus className="size-4" strokeWidth={2.25} />
          <span>Add department</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="no-scrollbar flex w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
        {filterTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={[
                "flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:flex-initial",
                isActive
                  ? "bg-cta text-cta-ink shadow-bento"
                  : "text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              <Icon className="size-3.5" strokeWidth={isActive ? 2.25 : 1.75} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Department Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 min-[540px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-2xl border border-line bg-canvas"
            />
          ))}
        </div>
      ) : departments.length === 0 ? (
        <div className="mx-auto my-6 max-w-md space-y-3 rounded-2xl border border-dashed border-line bg-canvas p-10 text-center">
          <div className="mx-auto grid size-10 place-items-center rounded-xl border border-line bg-card text-ink-muted">
            <Building2 className="size-5" strokeWidth={1.75} />
          </div>
          <div className="space-y-1">
            <h3 className="font-heading text-base font-bold text-ink">
              No {statusFilter === "all" ? "" : `${statusFilter} `}departments
            </h3>
            <p className="text-xs text-ink-muted">
              Create departments like Sales or Refurbishment to set shift hours and weekly off days.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover"
          >
            <Plus className="size-3.5" strokeWidth={2.25} />
            <span>Add department</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 min-[540px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {departments.map((dept) => (
            <div
              key={dept.id}
              className={[
                "flex flex-col justify-between space-y-3.5 rounded-2xl border border-line bg-canvas p-4 transition-colors hover:border-line-focus",
                !dept.is_active ? "opacity-75" : "",
              ].join(" ")}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl border border-line bg-card text-ink">
                    <Building2 className="size-4" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <h3 className="line-clamp-2 font-heading text-sm font-bold leading-tight text-ink">
                      {dept.name}
                    </h3>
                    {dept.is_active ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-light px-2 py-0.5 text-[10px] font-semibold text-success">
                        <span className="size-1.5 rounded-full bg-success" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-warning-light px-2 py-0.5 text-[10px] font-semibold text-warning">
                        Inactive
                      </span>
                    )}
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(dept)}
                    className="cursor-pointer rounded-full border border-line bg-card p-1.5 text-ink-muted transition-colors hover:border-line-focus hover:text-ink"
                    title="Edit department"
                    aria-label={`Edit ${dept.name}`}
                  >
                    <Pencil className="size-3.5" />
                  </button>

                  {dept.is_active ? (
                    <button
                      type="button"
                      onClick={() => setDeactivateTarget(dept)}
                      className="cursor-pointer rounded-full bg-danger-light p-1.5 text-danger transition-opacity hover:opacity-85"
                      title="Deactivate department"
                      aria-label={`Deactivate ${dept.name}`}
                    >
                      <Power className="size-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActivateTarget(dept)}
                      className="cursor-pointer rounded-full bg-success-light p-1.5 text-success transition-opacity hover:opacity-85"
                      title="Reactivate department"
                      aria-label={`Reactivate ${dept.name}`}
                    >
                      <RefreshCw className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Shift & Off Day */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-card px-3 py-2 text-xs">
                  <span className="flex items-center gap-1.5 text-ink-muted">
                    <Clock className="size-3.5 text-ink-subtle" />
                    <span>Shift</span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-semibold text-ink">
                    {formatTime12h(dept.shift_start)} – {formatTime12h(dept.shift_end)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-card px-3 py-2 text-xs">
                  <span className="flex items-center gap-1.5 text-ink-muted">
                    <Calendar className="size-3.5 text-ink-subtle" />
                    <span>Off day</span>
                  </span>
                  <span className="shrink-0 text-[11px] font-semibold text-ink">
                    {WEEKLY_HOLIDAY_LABELS[dept.weekly_holiday] || "Sunday"}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between border-t border-line pt-2.5 text-xs">
                <span className="text-[11px] text-ink-subtle">Assigned staff</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-accent-light px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-accent">
                  <Users className="size-3" />
                  <span>{dept.active_staff_count ?? 0} active</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Department Modal */}
      <DepartmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        department={selectedDept}
      />

      {/* Deactivate Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(deactivateTarget)}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleConfirmDeactivate}
        title={`Deactivate "${deactivateTarget?.name}"?`}
        description={
          deactivateTarget?.active_staff_count &&
          deactivateTarget.active_staff_count > 0
            ? `This department currently has ${deactivateTarget.active_staff_count} active staff assigned. Reassign or deactivate them first.`
            : "This department will be hidden from active lists. Historical records are preserved."
        }
        confirmText="Deactivate"
        cancelText="Cancel"
        variant="danger"
        icon={<Power className="size-5 text-danger" strokeWidth={2} />}
      />

      {/* Activate Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(activateTarget)}
        onClose={() => setActivateTarget(null)}
        onConfirm={handleConfirmActivate}
        title={`Reactivate "${activateTarget?.name}"?`}
        description="This department will be restored to active lists for staff assignments."
        confirmText="Reactivate"
        cancelText="Cancel"
        variant="danger"
        icon={<RefreshCw className="size-5 text-success" strokeWidth={2} />}
      />
    </div>
  );
}
