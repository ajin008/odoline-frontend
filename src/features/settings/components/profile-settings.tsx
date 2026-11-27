"use client";

import { useState, useRef } from "react";
import { useMe } from "@/src/features/auth/hooks/use-me";
import {
  useUpdatePhoto,
  useRemovePhoto,
} from "@/src/features/auth/hooks/use-update-photo";
import { useConfig } from "../hooks/use-config";
import { ChangePinModal } from "./change-pin-modal";
import {
  User,
  Phone,
  ShieldCheck,
  Building2,
  Lock,
  KeyRound,
  MapPin,
  Camera,
  Loader2,
  Trash2,
} from "lucide-react";
import { ShowroomLogoControl } from "./showroom-logo-control";
import { SubscriptionCard } from "./subscription-card";

export function ProfileSettings() {
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: user, isLoading: isUserLoading } = useMe();
  const { data: config, isLoading: isConfigLoading } = useConfig();
  const updatePhotoMutation = useUpdatePhoto();
  const removePhotoMutation = useRemovePhoto();

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      updatePhotoMutation.mutate(file);
    }
  };

  const isLoading = isUserLoading || isConfigLoading;

  if (isLoading) {
    return (
      <div className="w-full animate-pulse space-y-5 font-sans">
        <div className="h-48 rounded-2xl border border-line bg-canvas" />
        <div className="h-64 rounded-2xl border border-line bg-canvas" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Part 1: Owner Profile */}
      <section className="space-y-5 rounded-2xl border border-line bg-canvas p-5 sm:p-6">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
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
                className="relative flex size-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-accent-light font-heading text-xl font-bold text-accent transition-opacity hover:opacity-90"
                title="Click to upload or change profile photo"
              >
                {user?.photo_url ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={user.photo_url}
                    alt={user.name}
                    className="size-full rounded-full object-cover"
                  />
                ) : (
                  <User className="size-6" strokeWidth={2} />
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

              {user?.photo_url && (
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
                <h2 className="font-heading text-base font-bold tracking-tight text-ink">
                  {user?.name || "Owner profile"}
                </h2>
                <span className="rounded-full bg-accent-light px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-accent">
                  {user?.role || "Owner"}
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                Click your avatar to upload or change your profile photo.
              </p>

              {user?.photo_url && (
                <button
                  type="button"
                  onClick={() => removePhotoMutation.mutate()}
                  disabled={
                    removePhotoMutation.isPending ||
                    updatePhotoMutation.isPending
                  }
                  className="inline-flex cursor-pointer items-center gap-1 pt-0.5 text-[11px] font-semibold text-danger transition-opacity hover:opacity-80 disabled:opacity-50"
                >
                  {removePhotoMutation.isPending ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <Trash2 className="size-3" />
                  )}
                  <span>Remove photo</span>
                </button>
              )}
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-success-light px-3 py-1 text-xs font-semibold text-success sm:self-auto">
            <span className="size-1.5 rounded-full bg-success" />
            Active session
          </span>
        </div>

        {/* Readonly Fields */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
              Full name
            </label>
            <div className="flex h-10 items-center justify-between rounded-xl border border-line bg-card px-3.5 text-xs font-semibold text-ink">
              <span className="truncate">{user?.name || "—"}</span>
              <Lock className="ml-2 size-3.5 shrink-0 text-ink-subtle" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
              Phone number
            </label>
            <div className="flex h-10 items-center justify-between rounded-xl border border-line bg-card px-3.5 text-xs font-semibold text-ink">
              <span className="flex items-center gap-2 font-mono">
                <Phone className="size-3.5 shrink-0 text-ink-subtle" />
                +91 {user?.phone || "—"}
              </span>
              <Lock className="ml-2 size-3.5 shrink-0 text-ink-subtle" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
              Access role
            </label>
            <div className="flex h-10 items-center justify-between rounded-xl border border-line bg-card px-3.5 text-xs font-semibold text-ink">
              <span className="flex items-center gap-2 capitalize">
                <ShieldCheck className="size-3.5 shrink-0 text-ink-subtle" />
                {user?.role} access
              </span>
              <Lock className="ml-2 size-3.5 shrink-0 text-ink-subtle" />
            </div>
          </div>
        </div>

        {/* Change PIN Row */}
        <div className="flex flex-col items-stretch justify-between gap-3 border-t border-line pt-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <KeyRound className="size-4 shrink-0 text-ink-subtle" />
            <span>Your 6-digit PIN is used for signing in to your showroom.</span>
          </div>

          <button
            type="button"
            onClick={() => setIsPinModalOpen(true)}
            className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] sm:w-auto"
          >
            <KeyRound className="size-3.5" />
            <span>Change PIN</span>
          </button>
        </div>
      </section>

      <ChangePinModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
      />

      {/* Part 2: Showroom Information */}
      <section className="space-y-5 rounded-2xl border border-line bg-canvas p-5 sm:p-6">
        <div className="flex flex-col items-start justify-between gap-3 border-b border-line pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-card text-ink">
              <Building2 className="size-4.5" strokeWidth={1.75} />
            </span>
            <div>
              <h2 className="font-heading text-base font-bold tracking-tight text-ink">
                Showroom details
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Official showroom identity and primary contact details
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-line bg-card px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle sm:self-auto">
            <Lock className="size-3" />
            <span>Read-only</span>
          </span>
        </div>

        <ShowroomLogoControl />

        <div className="space-y-4 border-t border-line pt-5">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
            Contact &amp; address
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                Showroom name
              </label>
              <div className="flex h-10 items-center justify-between rounded-xl border border-line bg-card px-3.5 text-xs font-semibold text-ink">
                <span className="flex min-w-0 items-center gap-2">
                  <Building2 className="size-3.5 shrink-0 text-ink-subtle" />
                  <span className="truncate">
                    {config?.showroom_name || "Odoline Showroom"}
                  </span>
                </span>
                <Lock className="ml-2 size-3.5 shrink-0 text-ink-subtle" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                Contact phone
              </label>
              <div className="flex h-10 items-center justify-between rounded-xl border border-line bg-card px-3.5 text-xs font-semibold text-ink">
                <span className="flex items-center gap-2 font-mono">
                  <Phone className="size-3.5 shrink-0 text-ink-subtle" />
                  {config?.showroom_phone1 ? `+91 ${config.showroom_phone1}` : "—"}
                </span>
                <Lock className="ml-2 size-3.5 shrink-0 text-ink-subtle" />
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                Address
              </label>
              <div className="flex min-h-10 items-start justify-between gap-3 rounded-xl border border-line bg-card px-3.5 py-2.5 text-xs font-medium text-ink">
                <span className="flex min-w-0 flex-1 items-start gap-2">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-ink-subtle" />
                  <span className="break-words leading-relaxed">
                    {config?.showroom_address || "—"}
                  </span>
                </span>
                <Lock className="mt-0.5 size-3.5 shrink-0 text-ink-subtle" />
              </div>
            </div>
          </div>

          <p className="text-[11px] text-ink-subtle">
            Showroom registry details are managed centrally. Reach out to Odoline support if you need official updates.
          </p>
        </div>
      </section>

      {/* Part 3: Subscription & Ending Timeline */}
      <SubscriptionCard subscription={config?.subscription} />
    </div>
  );
}
