"use client";

import { useState, useEffect } from "react";
import {
  useTodayAttendance,
  useAttendanceActions,
} from "../hooks/use-attendance";
import {
  MapPin,
  LogOut,
  CheckCircle2,
  Building2,
  Loader2,
  AlertTriangle,
  ShieldAlert,
  Clock,
} from "lucide-react";

function formatISTTime(isoString: string | null | undefined) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function ClockInWidget() {
  const { data: attendanceState, isLoading, isError } = useTodayAttendance();
  const { clockIn, clockOut } = useAttendanceActions();

  const [geoError, setGeoError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [liveTime, setLiveTime] = useState("");
  const [liveDate, setLiveDate] = useState("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setLiveTime(
        now.toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      );
      setLiveDate(
        now.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "short",
        })
      );
    };

    updateClock();
    const interval = setInterval(updateClock, 15_000);
    return () => clearInterval(interval);
  }, []);

  const handleAction = () => {
    setGeoError(null);

    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude, longitude } = position.coords;

        if (attendanceState?.status === "not_clocked_in") {
          clockIn.mutate({ latitude, longitude });
        } else if (attendanceState?.status === "clocked_in") {
          clockOut.mutate({ latitude, longitude });
        }
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGeoError(
            "Allow location access in your browser settings to clock in or out."
          );
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGeoError(
            "Position unavailable. Make sure GPS is turned on for this device."
          );
        } else if (error.code === error.TIMEOUT) {
          setGeoError("Location request timed out. Please try again.");
        } else {
          setGeoError("Unable to retrieve your location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const isPending = isLocating || clockIn.isPending || clockOut.isPending;
  const status = attendanceState?.status ?? "not_clocked_in";
  const record = attendanceState?.record;

  if (isLoading) {
    return (
      <div className="w-full animate-pulse space-y-4 rounded-2xl border border-line bg-canvas p-5">
        <div className="h-5 w-1/2 rounded bg-inset" />
        <div className="h-24 rounded-xl bg-inset" />
        <div className="h-11 rounded-full bg-inset" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full space-y-2.5 rounded-2xl border border-danger/25 bg-danger-light p-5 text-center">
        <AlertTriangle className="mx-auto size-6 text-danger" />
        <h3 className="font-heading text-sm font-bold text-ink">
          Unable to load shift status
        </h3>
        <p className="text-xs text-ink-muted">
          Check your connection and refresh the page to try again.
        </p>
      </div>
    );
  }

  const clockInAt = attendanceState?.clock_in_at || record?.clock_in_at;
  const clockOutAt = attendanceState?.clock_out_at || record?.clock_out_at;

  const statusPill =
    status === "clocked_in"
      ? {
          label: "On shift",
          classes: "bg-success-light text-success",
          dot: "bg-success",
        }
      : status === "clocked_out"
        ? {
            label: "Completed",
            classes: "bg-inset text-ink-muted",
            dot: "bg-ink-subtle",
          }
        : {
            label: "Off shift",
            classes: "bg-warning-light text-warning",
            dot: "bg-warning",
          };

  return (
    <section className="w-full space-y-5 rounded-2xl border border-line bg-canvas p-5 font-sans select-none">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <h2 className="font-heading text-base font-bold tracking-tight text-ink">
            Today&apos;s shift
          </h2>
          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-ink-muted tabular-nums">
            <Clock className="size-3 text-ink-subtle" />
            <span>{liveDate ? `${liveDate} · ${liveTime}` : "—"}</span>
          </p>
        </div>

        <span
          className={[
            "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
            statusPill.classes,
          ].join(" ")}
        >
          <span
            className={[
              "size-1.5 rounded-full",
              statusPill.dot,
              status === "clocked_in" ? "animate-pulse" : "",
            ].join(" ")}
          />
          <span>{statusPill.label}</span>
        </span>
      </div>

      {/* Status Card */}
      {status === "not_clocked_in" && (
        <div className="flex items-start gap-3 rounded-xl border border-warning/25 bg-warning-light p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-warning text-inverse">
            <Building2 className="size-4.5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-ink">Not clocked in yet</h3>
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
              Verify your showroom location to start today&apos;s shift.
            </p>
          </div>
        </div>
      )}

      {status === "clocked_in" && (
        <div className="flex items-start gap-3 rounded-xl border border-success/25 bg-success-light p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-success text-inverse">
            <CheckCircle2 className="size-4.5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-ink">On showroom shift</h3>
            <p className="mt-0.5 font-mono text-[11px] font-medium text-ink-muted tabular-nums">
              Clocked in at {formatISTTime(clockInAt)} IST
            </p>
          </div>
        </div>
      )}

      {status === "clocked_out" && (
        <div className="space-y-3 rounded-xl border border-line bg-card p-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-success-light text-success">
              <CheckCircle2 className="size-4" strokeWidth={2.25} />
            </span>
            <div>
              <h3 className="text-xs font-bold text-ink">Shift completed</h3>
              <p className="text-[11px] text-ink-muted">
                Attendance recorded for today
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 border-t border-line pt-3">
            <div className="rounded-lg bg-canvas px-3 py-2">
              <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                Clock in
              </span>
              <span className="mt-0.5 block font-mono text-xs font-semibold text-ink tabular-nums">
                {formatISTTime(clockInAt)}
              </span>
            </div>
            <div className="rounded-lg bg-canvas px-3 py-2">
              <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                Clock out
              </span>
              <span className="mt-0.5 block font-mono text-xs font-semibold text-ink tabular-nums">
                {formatISTTime(clockOutAt)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Geolocation Error */}
      {geoError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-light p-3.5 text-xs leading-relaxed text-danger">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <span>{geoError}</span>
        </div>
      )}

      {/* Action Button */}
      <div>
        {status === "not_clocked_in" && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleAction}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-cta px-5 py-3 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Verifying showroom location…</span>
              </>
            ) : (
              <>
                <MapPin className="size-4" strokeWidth={2} />
                <span>Clock in to showroom</span>
              </>
            )}
          </button>
        )}

        {status === "clocked_in" && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleAction}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-cta px-5 py-3 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Verifying showroom location…</span>
              </>
            ) : (
              <>
                <LogOut className="size-4" strokeWidth={2} />
                <span>Clock out of showroom</span>
              </>
            )}
          </button>
        )}

        {status === "clocked_out" && (
          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-line bg-inset px-5 py-3 text-xs font-semibold text-ink-subtle"
          >
            <CheckCircle2 className="size-4 text-success" />
            <span>Attendance recorded</span>
          </button>
        )}
      </div>
    </section>
  );
}
