"use client";

import { useState } from "react";
import {
  useStaffHeatmap,
  useMyHeatmap,
} from "@/src/features/attendance/hooks/use-attendance";
import type {
  StaffHeatmapDayEntry,
  StaffHeatmapDayStatus,
} from "@/src/features/attendance/types/attendance-types";
import { formatLateness } from "@/src/lib/formatters";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Clock,
  AlertCircle,
} from "lucide-react";

interface StaffAttendanceHeatmapProps {
  staffId?: string;
  isMe?: boolean;
}

function getTodayISTMonthString(): string {
  const now = new Date();
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(now.getTime() + istOffsetMs);
  const year = istDate.getUTCFullYear();
  const month = String(istDate.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function formatReadableMonth(monthStr: string): string {
  if (!monthStr) return "";
  const [y, m] = monthStr.split("-").map(Number);
  const dateObj = new Date(y, m - 1, 1);
  return dateObj.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function formatISTTime(isoString?: string | null): string {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getStatusStyle(status: StaffHeatmapDayStatus): string {
  switch (status) {
    case "full":
      return "bg-success text-inverse font-bold hover:opacity-90";
    case "half":
      return "bg-lime text-lime-ink font-bold hover:opacity-90";
    case "late":
      return "bg-highlight text-highlight-ink font-bold hover:opacity-90";
    case "incomplete":
      return "bg-accent text-inverse font-bold hover:opacity-90";
    case "absent":
      return "bg-danger text-inverse font-bold hover:opacity-90";
    case "holiday":
      return "bg-inset text-ink-muted font-semibold border border-line";
    case "future":
    default:
      return "bg-canvas/60 border border-line/60 text-ink-subtle/60 cursor-not-allowed";
  }
}

function getStatusLabel(status: StaffHeatmapDayStatus): string {
  switch (status) {
    case "full":
      return "Full day (on time)";
    case "half":
      return "Half day";
    case "late":
      return "Late arrival";
    case "incomplete":
      return "Incomplete shift (no clock-out)";
    case "absent":
      return "Absent";
    case "holiday":
      return "Weekly off";
    case "future":
      return "Upcoming";
    default:
      return status;
  }
}

export function StaffAttendanceHeatmap({
  staffId,
  isMe = false,
}: StaffAttendanceHeatmapProps) {
  const todayMonth = getTodayISTMonthString();
  const [selectedMonth, setSelectedMonth] = useState<string>(todayMonth);
  const [activeDayHover, setActiveDayHover] =
    useState<StaffHeatmapDayEntry | null>(null);

  const staffHeatmapQuery = useStaffHeatmap(staffId || "", selectedMonth);
  const myHeatmapQuery = useMyHeatmap(selectedMonth);

  const { data: heatmapData, isLoading, isError } =
    isMe || !staffId ? myHeatmapQuery : staffHeatmapQuery;

  const handleShiftMonth = (delta: number) => {
    const [y, m] = selectedMonth.split("-").map(Number);
    const dateObj = new Date(y, m - 1 + delta, 1);
    const newY = dateObj.getFullYear();
    const newM = String(dateObj.getMonth() + 1).padStart(2, "0");
    setSelectedMonth(`${newY}-${newM}`);
  };

  const daysList: StaffHeatmapDayEntry[] = heatmapData?.days ?? [];

  const summary = daysList.reduce(
    (acc, d) => {
      if (d.status === "full") acc.full += 1;
      else if (d.status === "half") acc.half += 1;
      else if (d.status === "late") acc.late += 1;
      else if (d.status === "incomplete") acc.incomplete += 1;
      else if (d.status === "absent") acc.absent += 1;
      return acc;
    },
    { full: 0, half: 0, late: 0, incomplete: 0, absent: 0 }
  );

  let startingDayOfWeek = 0;
  if (selectedMonth) {
    const [y, m] = selectedMonth.split("-").map(Number);
    startingDayOfWeek = new Date(y, m - 1, 1).getDay();
  }

  const emptyPaddingCells = Array.from({ length: startingDayOfWeek });

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5 font-sans select-none">
      {/* Header & Month Picker */}
      <div className="flex flex-col items-start justify-between gap-3 border-b border-line pb-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-heading text-[15px] font-bold tracking-tight text-ink">
            Monthly attendance
          </h3>
          <p className="text-xs text-ink-muted">
            Click or hover any day to inspect clock-in and clock-out times.
          </p>
        </div>

        <div className="flex items-center justify-between gap-1 self-stretch rounded-full border border-line bg-card p-1 sm:self-auto sm:justify-end">
          <button
            type="button"
            onClick={() => handleShiftMonth(-1)}
            className="cursor-pointer rounded-full p-1.5 text-ink-muted transition-colors hover:bg-inset hover:text-ink"
            title="Previous month"
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" />
          </button>

          <span className="px-2.5 font-mono text-xs font-semibold text-ink">
            {formatReadableMonth(selectedMonth)}
          </span>

          <button
            type="button"
            onClick={() => handleShiftMonth(1)}
            className="cursor-pointer rounded-full p-1.5 text-ink-muted transition-colors hover:bg-inset hover:text-ink"
            title="Next month"
            aria-label="Next month"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      {/* Legend + Live Month Counts */}
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-ink">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1">
          <span className="size-2.5 shrink-0 rounded-full bg-success" />
          <span>Full day</span>
          <strong className="font-mono text-ink-muted">{summary.full}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1">
          <span className="size-2.5 shrink-0 rounded-full bg-lime" />
          <span>Half day</span>
          <strong className="font-mono text-ink-muted">{summary.half}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1">
          <span className="size-2.5 shrink-0 rounded-full bg-highlight" />
          <span>Late</span>
          <strong className="font-mono text-ink-muted">{summary.late}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1">
          <span className="size-2.5 shrink-0 rounded-full bg-accent" />
          <span>Incomplete</span>
          <strong className="font-mono text-ink-muted">{summary.incomplete}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1">
          <span className="size-2.5 shrink-0 rounded-full bg-danger" />
          <span>Absent</span>
          <strong className="font-mono text-ink-muted">{summary.absent}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 text-ink-muted">
          <span className="size-2.5 shrink-0 rounded-full border border-line bg-inset" />
          <span>Weekly off</span>
        </span>
      </div>

      {/* Calendar Grid */}
      <div className="rounded-xl border border-line bg-card p-3.5 sm:p-4">
        {isLoading ? (
          <div className="space-y-2 p-8 text-center">
            <Loader2 className="mx-auto size-5 animate-spin text-accent" />
            <p className="text-xs text-ink-muted">Loading attendance…</p>
          </div>
        ) : isError ? (
          <div className="space-y-2 p-8 text-center text-danger">
            <AlertCircle className="mx-auto size-5" />
            <p className="text-xs font-semibold">
              Couldn&apos;t load attendance heatmap
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-7 text-center">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="font-mono text-[10px] font-semibold uppercase text-ink-subtle"
                >
                  {day}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {emptyPaddingCells.map((_, i) => (
                <div key={`empty-${i}`} className="h-9 sm:h-11" />
              ))}

              {daysList.map((entry) => {
                const dayNum = parseInt(entry.date.split("-")[2], 10);
                const style = getStatusStyle(entry.status);
                const isSelected = activeDayHover?.date === entry.date;

                return (
                  <button
                    key={entry.date}
                    type="button"
                    onClick={() =>
                      setActiveDayHover(isSelected ? null : entry)
                    }
                    onMouseEnter={() => setActiveDayHover(entry)}
                    className={[
                      "flex h-9 cursor-pointer items-center justify-center rounded-xl font-mono text-xs transition-all sm:h-11",
                      style,
                      isSelected
                        ? "ring-2 ring-ink ring-offset-2 ring-offset-card"
                        : "",
                    ].join(" ")}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Selected Day Detail */}
      {activeDayHover && (
        <div className="space-y-2 rounded-xl border border-line bg-card p-3.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-mono font-semibold text-ink">
              {activeDayHover.date}
            </span>
            <span className="font-semibold text-ink">
              {getStatusLabel(activeDayHover.status)}
            </span>
          </div>

          {activeDayHover.status !== "future" &&
            activeDayHover.status !== "holiday" &&
            activeDayHover.status !== "absent" && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 font-mono text-xs text-ink-muted">
                <div className="flex items-center gap-1.5">
                  <Clock className="size-3.5 text-ink-subtle" />
                  <span>
                    In {formatISTTime(activeDayHover.clock_in_at)} · Out{" "}
                    {formatISTTime(activeDayHover.clock_out_at)}
                  </span>
                </div>
                {activeDayHover.minutes_late ? (
                  <span className="rounded-full bg-warning-light px-2 py-0.5 text-[10px] font-semibold text-warning">
                    {formatLateness(activeDayHover.minutes_late)}
                  </span>
                ) : null}
              </div>
            )}
        </div>
      )}
    </section>
  );
}
