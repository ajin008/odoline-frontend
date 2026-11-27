"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import type { StaffMember } from "../types/staff-types";
import { useStaffActions } from "../hooks/use-staff-actions";
import { StaffModal } from "./staff-modal";
import { ResetPinModal } from "./reset-pin-modal";
import { StaffAttendanceHeatmap } from "./staff-attendance-heatmap";
import { ConfirmModal } from "@/src/components/ui/confirm-modal";
import { toast } from "sonner";
import {
  ArrowLeft,
  User,
  Phone,
  Building2,
  Briefcase,
  Calendar,
  MapPin,
  Pencil,
  KeyRound,
  Power,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Camera,
  Loader2,
  Trash2,
  Copy,
  Check,
} from "lucide-react";

interface StaffDetailViewProps {
  staff: StaffMember;
  onBack: () => void;
}

export function StaffDetailView({ staff, onBack }: StaffDetailViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { deactivateStaff, activateStaff, updatePhoto, removePhoto } =
    useStaffActions();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isResetPinOpen, setIsResetPinOpen] = useState(false);
  const [isConfirmDeactivateOpen, setIsConfirmDeactivateOpen] = useState(false);
  const [isConfirmActivateOpen, setIsConfirmActivateOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyPhone = () => {
    if (!staff?.phone) return;
    const digitsOnly = staff.phone.replace(/\D/g, "");
    const textToCopy =
      digitsOnly.length > 10 ? digitsOnly.slice(-10) : digitsOnly;
    navigator.clipboard.writeText(textToCopy);
    toast.success(`Copied ${textToCopy}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      updatePhoto.mutate({ id: staff.id, file });
    }
  };

  const handleDeactivate = () => {
    deactivateStaff.mutate(staff.id, {
      onSuccess: () => {
        setIsConfirmDeactivateOpen(false);
        onBack();
      },
    });
  };

  const handleActivate = () => {
    activateStaff.mutate(staff.id, {
      onSuccess: () => {
        setIsConfirmActivateOpen(false);
        onBack();
      },
    });
  };

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Top Back Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex cursor-pointer items-center gap-1.5 rounded-lg text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to team</span>
        </button>

        {staff.is_active ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-light px-3 py-1 text-xs font-semibold text-success">
            <CheckCircle2 className="size-3.5" />
            <span>Active</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-light px-3 py-1 text-xs font-semibold text-warning">
            <AlertCircle className="size-3.5" />
            <span>Inactive</span>
          </span>
        )}
      </div>

      {/* Staff Profile Card */}
      <section className="space-y-5 rounded-2xl border border-line bg-canvas p-5 sm:p-6">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-line pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            {/* Avatar Upload */}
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
                  !updatePhoto.isPending &&
                  !removePhoto.isPending &&
                  fileInputRef.current?.click()
                }
                className="relative flex size-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-accent-light font-heading text-xl font-bold text-accent transition-opacity hover:opacity-90"
                title="Click to upload or update profile photo"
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
                  <User className="size-6" strokeWidth={2} />
                )}

                <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-inverse opacity-0 transition-opacity group-hover:opacity-100">
                  {updatePhoto.isPending || removePhoto.isPending ? (
                    <Loader2 className="size-5 animate-spin" />
                  ) : (
                    <Camera className="size-5" strokeWidth={2} />
                  )}
                </div>
              </div>

              {staff.photo_url && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removePhoto.mutate(staff.id);
                  }}
                  disabled={removePhoto.isPending || updatePhoto.isPending}
                  className="absolute -right-1 -top-1 z-10 flex size-5 cursor-pointer items-center justify-center rounded-full bg-danger text-inverse shadow-bento transition-opacity hover:opacity-90 disabled:opacity-50"
                  title="Remove profile photo"
                  aria-label="Remove profile photo"
                >
                  <Trash2 className="size-3" strokeWidth={2.25} />
                </button>
              )}
            </div>

            <div className="space-y-1">
              <h2 className="font-heading text-lg font-extrabold tracking-tight text-ink">
                {staff.name}
              </h2>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                <span className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-0.5 text-[11px] font-medium">
                  <Briefcase className="size-3 shrink-0 text-ink-subtle" />
                  <span>{staff.position || "Sales Executive"}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-0.5 text-[11px] font-medium">
                  <Building2 className="size-3 shrink-0 text-ink-subtle" />
                  <span>{staff.department_name || "Unassigned"}</span>
                </span>
              </div>

              {staff.photo_url && (
                <button
                  type="button"
                  onClick={() => removePhoto.mutate(staff.id)}
                  disabled={removePhoto.isPending || updatePhoto.isPending}
                  className="inline-flex cursor-pointer items-center gap-1 pt-0.5 text-[11px] font-semibold text-danger transition-opacity hover:opacity-80 disabled:opacity-50"
                >
                  {removePhoto.isPending ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <Trash2 className="size-3" />
                  )}
                  <span>Remove photo</span>
                </button>
              )}
            </div>
          </div>

          {/* Action Pills */}
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setIsEditOpen(true)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card px-3.5 text-xs font-semibold text-ink transition-colors hover:border-line-focus"
            >
              <Pencil className="size-3.5" />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={() => setIsResetPinOpen(true)}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-warning-light px-3.5 text-xs font-semibold text-warning transition-opacity hover:opacity-85"
            >
              <KeyRound className="size-3.5" />
              <span>Reset PIN</span>
            </button>

            {staff.is_active ? (
              <button
                type="button"
                onClick={() => setIsConfirmDeactivateOpen(true)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-danger-light px-3.5 text-xs font-semibold text-danger transition-colors hover:bg-danger hover:text-inverse"
              >
                <Power className="size-3.5" />
                <span>Deactivate</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsConfirmActivateOpen(true)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-success-light px-3.5 text-xs font-semibold text-success transition-opacity hover:opacity-85"
              >
                <RefreshCw className="size-3.5" />
                <span>Reactivate</span>
              </button>
            )}
          </div>
        </div>

        {/* Hairline Spec-Sheet Details Grid */}
        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
          <div className="space-y-1.5 bg-card p-4 sm:col-span-2">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              <Phone className="size-3" />
              <span>Mobile phone</span>
            </span>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-sm font-bold text-ink">
                +91 {staff.phone}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-line bg-canvas px-2.5 text-[11px] font-semibold text-ink-muted transition-colors hover:border-line-focus hover:text-ink"
                >
                  {copied ? (
                    <Check className="size-3 text-success" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>

                <a
                  href={`tel:+91${staff.phone}`}
                  className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-canvas px-2.5 text-[11px] font-semibold text-ink transition-colors hover:border-line-focus"
                >
                  <Image
                    src="/icons/phonecall-icon.png"
                    alt=""
                    width={12}
                    height={12}
                    className="shrink-0 object-contain"
                  />
                  <span>Call</span>
                </a>

                <a
                  href={`https://wa.me/91${staff.phone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-7 items-center gap-1 rounded-full bg-success-light px-2.5 text-[11px] font-semibold text-success transition-opacity hover:opacity-85"
                >
                  <Image
                    src="/icons/whatsappIcon.png"
                    alt=""
                    width={12}
                    height={12}
                    className="shrink-0 object-contain"
                  />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-1 bg-card p-4">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              <Building2 className="size-3" />
              <span>Department</span>
            </span>
            <p className="text-sm font-semibold text-ink">
              {staff.department_name || "Unassigned"}
            </p>
          </div>

          <div className="space-y-1 bg-card p-4">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              <Briefcase className="size-3" />
              <span>Position</span>
            </span>
            <p className="text-sm font-semibold text-ink">
              {staff.position || "—"}
            </p>
          </div>

          <div className="space-y-1 bg-card p-4">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              <Calendar className="size-3" />
              <span>Date joined</span>
            </span>
            <p className="font-mono text-sm font-semibold text-ink">
              {staff.joined_on || "—"}
            </p>
          </div>

          <div className="space-y-1 bg-card p-4">
            <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              Gender
            </span>
            <p className="text-sm font-semibold capitalize text-ink">
              {staff.gender || "Unspecified"}
            </p>
          </div>

          <div className="space-y-1 bg-card p-4 sm:col-span-2">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
              <MapPin className="size-3" />
              <span>Address</span>
            </span>
            <p className="text-xs leading-relaxed text-ink">
              {staff.address || "No residential address added."}
            </p>
          </div>
        </div>
      </section>

      {/* Monthly Attendance Heatmap */}
      <StaffAttendanceHeatmap staffId={staff.id} />

      <StaffModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        staff={staff}
      />

      <ResetPinModal
        isOpen={isResetPinOpen}
        onClose={() => setIsResetPinOpen(false)}
        staff={staff}
      />

      <ConfirmModal
        isOpen={isConfirmDeactivateOpen}
        onClose={() => setIsConfirmDeactivateOpen(false)}
        onConfirm={handleDeactivate}
        title={`Deactivate "${staff.name}"?`}
        description="Deactivating this staff member will revoke their login access. Historical attendance and sales records are preserved."
        confirmText="Deactivate"
        cancelText="Cancel"
        variant="danger"
        icon={<Power className="size-5 text-danger" strokeWidth={2} />}
      />

      <ConfirmModal
        isOpen={isConfirmActivateOpen}
        onClose={() => setIsConfirmActivateOpen(false)}
        onConfirm={handleActivate}
        title={`Reactivate "${staff.name}"?`}
        description="Reactivating this staff member will restore their PIN login access."
        confirmText="Reactivate"
        cancelText="Cancel"
        variant="danger"
        icon={<RefreshCw className="size-5 text-success" strokeWidth={2} />}
      />
    </div>
  );
}
