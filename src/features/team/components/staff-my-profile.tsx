"use client";

import { useRef } from "react";
import { useMyProfile } from "../hooks/use-staff";
import {
  useUpdatePhoto,
  useRemovePhoto,
} from "@/src/features/auth/hooks/use-update-photo";
import {
  Loader2,
  AlertCircle,
  Camera,
  Trash2,
  User,
  Phone,
  Briefcase,
  Calendar,
  MapPin,
  Clock,
  Building2,
  CalendarOff,
} from "lucide-react";
import Image from "next/image";

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function StaffMyProfile() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: profile, isLoading, isError } = useMyProfile();
  const updatePhotoMutation = useUpdatePhoto();
  const removePhotoMutation = useRemovePhoto();

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      updatePhotoMutation.mutate(file);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full animate-pulse space-y-5 font-sans">
        <div className="h-36 rounded-2xl border border-line bg-canvas" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="h-56 rounded-2xl border border-line bg-canvas" />
          <div className="h-56 rounded-2xl border border-line bg-canvas" />
        </div>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="space-y-2 rounded-2xl border border-danger/25 bg-danger-light p-8 text-center font-sans text-danger select-none">
        <AlertCircle className="mx-auto size-6" />
        <p className="text-xs font-semibold">Failed to load profile details</p>
      </div>
    );
  }

  const initials = profile.name
    ? profile.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ST";

  return (
    <div className="w-full space-y-5 font-sans text-ink select-none">
      {/* Profile Hero Card */}
      <section className="rounded-2xl border border-line bg-canvas p-5 sm:p-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="group relative shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handlePhotoSelect}
              />
              <div
                onClick={() =>
                  !updatePhotoMutation.isPending &&
                  !removePhotoMutation.isPending &&
                  fileInputRef.current?.click()
                }
                className="relative flex size-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-accent-light font-heading text-xl font-bold text-accent transition-opacity hover:opacity-90"
                title="Click to upload or change profile photo"
              >
                {profile.photo_url ? (
                  <Image
                    src={profile.photo_url}
                    alt={profile.name}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <span>{initials}</span>
                )}

                <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-inverse opacity-0 transition-opacity group-hover:opacity-100">
                  {updatePhotoMutation.isPending ||
                  removePhotoMutation.isPending ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    <Camera className="size-5" strokeWidth={2} />
                  )}
                </div>
              </div>

              {profile.photo_url && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removePhotoMutation.mutate();
                  }}
                  disabled={
                    removePhotoMutation.isPending ||
                    updatePhotoMutation.isPending
                  }
                  className="absolute -right-1 -top-1 z-10 flex size-5 cursor-pointer items-center justify-center rounded-full bg-danger text-inverse shadow-bento transition-opacity hover:opacity-90 disabled:opacity-50"
                  title="Remove profile photo"
                  aria-label="Remove profile photo"
                >
                  <Trash2 className="size-3" strokeWidth={2.25} />
                </button>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-lg font-extrabold tracking-tight text-ink">
                  {profile.name}
                </h2>
                <span className="rounded-full bg-accent-light px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-accent">
                  {profile.position || "Sales Staff"}
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                {profile.department_name || "General Sales"} ·{" "}
                <span className="font-mono tabular-nums">{profile.phone}</span>
              </p>
              <p className="text-[11px] text-ink-subtle">
                Click your avatar to upload or update your profile photo.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-success-light px-3 py-1 text-xs font-semibold text-success sm:self-auto">
            <span className="size-1.5 rounded-full bg-success" />
            Active staff
          </span>
        </div>
      </section>

      {/* Details & Shift Schedule (2-column on desktop) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Personal Information */}
        <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5 sm:p-6">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Personal information
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-card p-3.5">
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                <User className="size-3" />
                <span>Full name</span>
              </span>
              <p className="mt-1 text-xs font-semibold text-ink">
                {profile.name}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-card p-3.5">
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                <Phone className="size-3" />
                <span>Mobile phone</span>
              </span>
              <p className="mt-1 font-mono text-xs font-semibold text-ink tabular-nums">
                {profile.phone}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-card p-3.5">
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                <Briefcase className="size-3" />
                <span>Position</span>
              </span>
              <p className="mt-1 text-xs font-semibold text-ink">
                {profile.position || "Sales Staff"}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-card p-3.5">
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                <Calendar className="size-3" />
                <span>Date joined</span>
              </span>
              <p className="mt-1 font-mono text-xs font-semibold text-ink tabular-nums">
                {formatDate(profile.joined_on)}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-card p-3.5">
              <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                Gender
              </span>
              <p className="mt-1 text-xs font-semibold capitalize text-ink">
                {profile.gender || "—"}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-card p-3.5 sm:col-span-2">
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                <MapPin className="size-3" />
                <span>Address</span>
              </span>
              <p className="mt-1 break-words text-xs font-medium leading-relaxed text-ink">
                {profile.address || "—"}
              </p>
            </div>
          </div>
        </section>

        {/* Shift Schedule */}
        <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5 sm:p-6">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            Department &amp; shift schedule
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card p-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-canvas text-ink-muted">
                  <Building2 className="size-4" strokeWidth={1.75} />
                </span>
                <span className="text-xs font-medium text-ink-muted">
                  Department
                </span>
              </div>
              <span className="text-xs font-semibold text-ink">
                {profile.department_name || "General Sales"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card p-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-canvas text-ink-muted">
                  <Clock className="size-4" strokeWidth={1.75} />
                </span>
                <span className="text-xs font-medium text-ink-muted">
                  Shift hours
                </span>
              </div>
              <span className="font-mono text-xs font-semibold text-ink tabular-nums">
                {profile.shift_start && profile.shift_end
                  ? `${profile.shift_start} – ${profile.shift_end}`
                  : "09:30 AM – 07:00 PM"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card p-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-canvas text-ink-muted">
                  <CalendarOff className="size-4" strokeWidth={1.75} />
                </span>
                <span className="text-xs font-medium text-ink-muted">
                  Weekly off
                </span>
              </div>
              <span className="text-xs font-semibold capitalize text-ink">
                {profile.weekly_holiday || "Sunday"}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
