/* eslint-disable security/detect-object-injection */
"use client";

import { useState } from "react";
import Image from "next/image";
import { useAttendanceOverview } from "@/src/features/attendance/hooks/use-attendance";
import type { AttendanceOverviewStaffEntry } from "@/src/features/attendance/types/attendance-types";
import { getTelUrl, getWhatsAppUrl } from "@/src/utils/phone";
import { DatePicker } from "@/src/components/ui/date-picker";
import { ManualAttendanceModal } from "./manual-attendance-modal";
import { toast } from "sonner";
import { formatLateness } from "@/src/lib/formatters";
import {
  CheckCircle2,
  UserX,
  Clock,
  Calendar,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Loader2,
  Building2,
  AlertCircle,
  Pencil,
} from "lucide-react";

function getTodayISTDateString(): string {
  const now = new Date();
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffsetMs);
  const year = istDate.getUTCFullYear();
  const month = String(istDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(istDate.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatReadableDate(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatISTTime(isoString?: string | null): string {
  if (!isoString) return "";
  return new Date(isoString).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

interface TeamOverviewProps {
  onSelectStaff?: (staffId: string) => void;
}

export function TeamOverview({ onSelectStaff }: TeamOverviewProps = {}) {
  const todayIst = getTodayISTDateString();
  const [selectedDate, setSelectedDate] = useState<string>(todayIst);
  const [activeListTab, setActiveListTab] = useState<
    "present" | "absent" | "late"
  >("present");

  const [editTargetStaff, setEditTargetStaff] =
    useState<AttendanceOverviewStaffEntry | null>(null);

  const isFutureDate = selectedDate > todayIst;

  const { data: overview, isLoading, isError } = useAttendanceOverview(selectedDate);

  const handleShiftDate = (days: number) => {
    const [y, m, d] = selectedDate.split("-").map(Number);
    const dateObj = new Date(y, m - 1, d);
    dateObj.setDate(dateObj.getDate() + days);
    const newY = dateObj.getFullYear();
    const newM = String(dateObj.getMonth() + 1).padStart(2, "0");
    const newD = String(dateObj.getDate()).padStart(2, "0");
    setSelectedDate(`${newY}-${newM}-${newD}`);
  };

  const handleRowClick = (staff: AttendanceOverviewStaffEntry) => {
    if (isFutureDate) {
      toast.error("Cannot record or edit attendance for a future date.");
      return;
    }
    setEditTargetStaff(staff);
  };

  const handleItemClick = (staff: AttendanceOverviewStaffEntry) => {
    if (onSelectStaff) {
      onSelectStaff(staff.id);
    } else {
      handleRowClick(staff);
    }
  };

  const counts = overview?.counts ?? { present: 0, absent: 0, late: 0 };
  const currentList: AttendanceOverviewStaffEntry[] =
    overview?.[activeListTab] ?? [];

  const summaryCards = [
    {
      key: "present" as const,
      label: "Present",
      count: counts.present,
      note: "Clocked in",
      valueClass: "text-success",
    },
    {
      key: "absent" as const,
      label: "Absent",
      count: counts.absent,
      note: "Excl. weekly off",
      valueClass: counts.absent > 0 ? "text-danger" : "text-ink",
    },
    {
      key: "late" as const,
      label: "Late",
      count: counts.late,
      note: "Arrived after shift",
      valueClass: counts.late > 0 ? "text-warning" : "text-ink",
    },
  ];

  return (
    <div className="space-y-5 font-sans select-none">
      {/* 1. Date Navigation Bar */}
      <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-line bg-canvas p-3 sm:flex-row sm:items-center sm:px-4">
        <div className="flex items-center gap-2">
          <Calendar className="size-4 shrink-0 text-ink-subtle" />
          <h2 className="font-heading text-sm font-bold text-ink">
            {formatReadableDate(selectedDate)}
          </h2>
          {selectedDate === todayIst && (
            <span className="rounded-full bg-success-light px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-success">
              Today
            </span>
          )}
          {isFutureDate && (
            <span className="rounded-full bg-danger-light px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-danger">
              Future
            </span>
          )}
        </div>

        <div className="flex w-full items-center justify-between gap-1.5 sm:w-auto sm:justify-end">
          <button
            type="button"
            onClick={() => handleShiftDate(-1)}
            className="flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink-muted transition-colors hover:border-line-focus hover:text-ink"
            title="Previous day"
            aria-label="Previous day"
          >
            <ChevronLeft className="size-4" />
          </button>

          <div className="flex flex-1 justify-center sm:flex-initial sm:justify-end">
            <DatePicker
              value={selectedDate}
              onChange={(newDate) => setSelectedDate(newDate)}
              align="right"
            />
          </div>

          <button
            type="button"
            onClick={() => handleShiftDate(1)}
            className="flex size-8.5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink-muted transition-colors hover:border-line-focus hover:text-ink"
            title="Next day"
            aria-label="Next day"
          >
            <ChevronRight className="size-4" />
          </button>

          {selectedDate !== todayIst && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayIst)}
              className="flex h-8.5 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full bg-accent-light px-3 text-xs font-semibold text-accent transition-opacity hover:opacity-90"
              title="Reset to today"
            >
              <RotateCcw className="size-3.5" />
              <span className="hidden sm:inline">Today</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Attendance Summary Cards */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {summaryCards.map((card) => {
          const isSelected = activeListTab === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => setActiveListTab(card.key)}
              className={[
                "flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all sm:p-5",
                isSelected
                  ? "border-transparent bg-accent-light shadow-bento"
                  : "border-line bg-canvas hover:border-line-focus",
              ].join(" ")}
            >
              <span className="text-xs font-medium text-ink-muted">
                {card.label}
              </span>
              <div className="mt-3 flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                <span
                  className={`font-heading text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums sm:text-[1.75rem] ${card.valueClass}`}
                >
                  {isLoading ? "…" : card.count}
                </span>
                <span className="hidden truncate text-[11px] text-ink-subtle sm:inline">
                  {card.note}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Attendance Staff List */}
      <div className="overflow-hidden rounded-2xl border border-line bg-canvas">
        {/* Header + Sub-tabs */}
        <div className="flex flex-col items-stretch justify-between gap-3 border-b border-line bg-card/80 p-3.5 sm:flex-row sm:items-center sm:px-5">
          <div className="flex items-center gap-2">
            <h3 className="font-heading text-sm font-bold capitalize text-ink">
              {activeListTab} staff
            </h3>
            <span className="rounded-full bg-accent-light px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-accent">
              {currentList.length}
            </span>
          </div>

          <div className="grid grid-cols-3 items-center gap-1 rounded-full border border-line bg-canvas p-1 sm:inline-flex">
            {(["present", "absent", "late"] as const).map((tab) => {
              const active = activeListTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveListTab(tab)}
                  className={[
                    "cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1 text-center text-xs font-semibold capitalize transition-all",
                    active
                      ? "bg-cta text-cta-ink"
                      : "text-ink-muted hover:text-ink",
                  ].join(" ")}
                >
                  {tab} ({counts[tab]})
                </button>
              );
            })}
          </div>
        </div>

        {/* Rows */}
        <div className="max-h-140 divide-y divide-line overflow-y-auto p-3 sm:p-0">
          {isLoading ? (
            <div className="space-y-2 p-10 text-center">
              <Loader2 className="mx-auto size-5 animate-spin text-accent" />
              <p className="text-xs text-ink-muted">Loading attendance…</p>
            </div>
          ) : isError ? (
            <div className="space-y-2 p-10 text-center text-danger">
              <AlertCircle className="mx-auto size-5" />
              <p className="text-xs font-semibold">
                Couldn&apos;t load attendance overview
              </p>
            </div>
          ) : currentList.length === 0 ? (
            <div className="space-y-2 p-10 text-center">
              <div className="mx-auto grid size-10 place-items-center rounded-xl border border-line bg-card text-ink-muted">
                <CheckCircle2 className="size-5" strokeWidth={1.75} />
              </div>
              <p className="font-heading text-sm font-bold text-ink">
                No staff in {activeListTab} list
              </p>
              <p className="mx-auto max-w-xs text-xs text-ink-muted">
                {activeListTab === "present" &&
                  "No staff members clocked in for this date."}
                {activeListTab === "absent" &&
                  "All active staff are present or on weekly off."}
                {activeListTab === "late" &&
                  "No staff members arrived late for their shift."}
              </p>
            </div>
          ) : (
            currentList.map((staff) => (
              <div key={staff.id} className="py-2 sm:py-0">
                {/* Mobile Card */}
                <div
                  onClick={() => handleItemClick(staff)}
                  className="cursor-pointer space-y-3 rounded-xl border border-line bg-card p-3.5 transition-colors hover:border-line-focus sm:hidden"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectStaff?.(staff.id);
                        }}
                        className="relative flex size-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-accent-light font-heading text-xs font-bold text-accent"
                      >
                        {staff.photo_url ? (
                          <Image
                            src={staff.photo_url}
                            alt={staff.name}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          staff.name.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <h4
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectStaff?.(staff.id);
                          }}
                          className="cursor-pointer font-heading text-xs font-bold text-ink hover:text-accent"
                        >
                          {staff.name}
                        </h4>
                        {staff.department_name && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-inset px-2 py-0.5 text-[10px] font-medium text-ink-muted">
                            <Building2 className="size-2.5 text-ink-subtle" />
                            <span>{staff.department_name}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {activeListTab === "absent" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-danger-light px-2 py-0.5 text-[10px] font-semibold text-danger">
                          <UserX className="size-3" />
                          <span>Absent</span>
                        </span>
                      ) : staff.minutes_late && staff.minutes_late > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-warning-light px-2 py-0.5 font-mono text-[10px] font-semibold text-warning">
                          <Clock className="size-3" />
                          <span>{formatLateness(staff.minutes_late)}</span>
                        </span>
                      ) : (
                        <span className="rounded-full bg-success-light px-2 py-0.5 text-[10px] font-semibold text-success">
                          On time
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRowClick(staff);
                        }}
                        disabled={isFutureDate}
                        className="rounded-full border border-line bg-canvas p-1.5 text-ink-muted hover:text-ink disabled:opacity-40"
                        title={
                          isFutureDate
                            ? "Future dates cannot be edited"
                            : "Edit attendance"
                        }
                      >
                        <Pencil className="size-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2 text-xs">
                    <span className="font-mono text-[11px] font-semibold text-ink">
                      {staff.phone}
                    </span>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <a
                        href={getTelUrl(staff.phone)}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-1 text-[11px] font-semibold text-ink"
                      >
                        <Image
                          src="/icons/phonecall-icon.png"
                          alt=""
                          width={13}
                          height={13}
                          className="object-contain"
                        />
                        <span>Call</span>
                      </a>

                      <a
                        href={getWhatsAppUrl(staff.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-full bg-success-light px-2.5 py-1 text-[11px] font-semibold text-success"
                      >
                        <Image
                          src="/icons/whatsappIcon.png"
                          alt=""
                          width={13}
                          height={13}
                          className="object-contain"
                        />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>

                  {activeListTab !== "absent" && (
                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-canvas p-2.5 text-center font-mono text-[11px]">
                      <div>
                        <span className="block font-sans text-[10px] text-ink-subtle">
                          Clock in
                        </span>
                        <span className="font-semibold text-ink">
                          {formatISTTime(staff.clock_in_at) || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="block font-sans text-[10px] text-ink-subtle">
                          Clock out
                        </span>
                        <span className="font-semibold text-ink">
                          {formatISTTime(staff.clock_out_at) || "Active shift"}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Desktop Row */}
                <div
                  onClick={() => handleItemClick(staff)}
                  className="hidden cursor-pointer items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-card/80 sm:flex"
                >
                  <div className="flex items-center gap-3">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectStaff?.(staff.id);
                      }}
                      className="relative flex size-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-accent-light font-heading text-xs font-bold text-accent"
                    >
                      {staff.photo_url ? (
                        <Image
                          src={staff.photo_url}
                          alt={staff.name}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        staff.name.charAt(0).toUpperCase()
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectStaff?.(staff.id);
                          }}
                          className="cursor-pointer font-heading text-sm font-bold text-ink transition-colors hover:text-accent"
                        >
                          {staff.name}
                        </h4>
                        {staff.department_name && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-2 py-0.5 text-[10px] font-medium text-ink-muted">
                            <Building2 className="size-3 text-ink-subtle" />
                            <span>{staff.department_name}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-ink-muted">
                        <span className="font-mono font-medium text-ink">
                          {staff.phone}
                        </span>

                        <div className="flex shrink-0 items-center gap-1">
                          <a
                            href={getTelUrl(staff.phone)}
                            onClick={(e) => e.stopPropagation()}
                            className="flex size-6 items-center justify-center rounded-full border border-line bg-card p-1 transition-colors hover:border-line-focus"
                            title={`Call ${staff.phone}`}
                          >
                            <Image
                              src="/icons/phonecall-icon.png"
                              alt=""
                              width={13}
                              height={13}
                              className="object-contain"
                            />
                          </a>

                          <a
                            href={getWhatsAppUrl(staff.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="flex size-6 items-center justify-center rounded-full border border-line bg-card p-1 transition-colors hover:border-line-focus"
                            title={`WhatsApp ${staff.phone}`}
                          >
                            <Image
                              src="/icons/whatsappIcon.png"
                              alt=""
                              width={13}
                              height={13}
                              className="object-contain"
                            />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {activeListTab === "absent" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-danger-light px-2.5 py-1 text-xs font-semibold text-danger">
                        <UserX className="size-3.5" />
                        <span>Absent</span>
                      </span>
                    ) : (
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2.5 font-mono text-xs font-semibold text-ink">
                          <span>In {formatISTTime(staff.clock_in_at) || "—"}</span>
                          <span className="text-ink-subtle">·</span>
                          <span>
                            Out {formatISTTime(staff.clock_out_at) || "Active shift"}
                          </span>
                        </div>

                        {staff.minutes_late && staff.minutes_late > 0 ? (
                          <span className="rounded-full bg-warning-light px-2 py-0.5 font-mono text-[10px] font-semibold text-warning">
                            {formatLateness(staff.minutes_late)}
                          </span>
                        ) : (
                          <span className="rounded-full bg-success-light px-2 py-0.5 text-[10px] font-semibold text-success">
                            On time
                          </span>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRowClick(staff);
                      }}
                      disabled={isFutureDate}
                      className="cursor-pointer rounded-full border border-line bg-card p-2 text-ink-muted transition-colors hover:border-line-focus hover:text-ink disabled:opacity-40"
                      title={
                        isFutureDate
                          ? "Future dates cannot be edited"
                          : "Edit attendance"
                      }
                      aria-label={`Edit attendance for ${staff.name}`}
                    >
                      <Pencil className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Owner Manual Attendance Edit Modal */}
      <ManualAttendanceModal
        isOpen={Boolean(editTargetStaff)}
        onClose={() => setEditTargetStaff(null)}
        staff={editTargetStaff}
        date={selectedDate}
      />
    </div>
  );
}
