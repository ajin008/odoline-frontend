"use client";

import { useState } from "react";
import Image from "next/image";
import type { StaffMember } from "../types/staff-types";
import {
  User,
  Building2,
  Briefcase,
  ChevronRight,
  Users,
  Copy,
  Check,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

interface StaffListProps {
  staffList: StaffMember[];
  isLoading: boolean;
  emptyTitle: string;
  emptyDescription: string;
  onSelectStaff: (staff: StaffMember) => void;
  onAddClick?: () => void;
}

export function StaffList({
  staffList,
  isLoading,
  emptyTitle,
  emptyDescription,
  onSelectStaff,
  onAddClick,
}: StaffListProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyPhone = (e: React.MouseEvent, phone: string, id: string) => {
    e.stopPropagation();
    const digitsOnly = phone.replace(/\D/g, "");
    const textToCopy = digitsOnly.length > 10 ? digitsOnly.slice(-10) : digitsOnly;
    navigator.clipboard.writeText(textToCopy);
    toast.success(`Copied ${textToCopy}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-2xl border border-line bg-canvas"
          />
        ))}
      </div>
    );
  }

  if (staffList.length === 0) {
    return (
      <div className="mx-auto my-6 max-w-md space-y-3 rounded-2xl border border-dashed border-line bg-canvas p-10 text-center">
        <div className="mx-auto grid size-10 place-items-center rounded-xl border border-line bg-card text-ink-muted">
          <Users className="size-5" strokeWidth={1.75} />
        </div>
        <div className="space-y-1">
          <h3 className="font-heading text-base font-bold tracking-tight text-ink">
            {emptyTitle}
          </h3>
          <p className="text-xs text-ink-muted">{emptyDescription}</p>
        </div>
        {onAddClick && (
          <button
            type="button"
            onClick={onAddClick}
            className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98]"
          >
            <UserPlus className="size-3.5" strokeWidth={2} />
            <span>Add first staff member</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-canvas font-sans select-none">
      {staffList.map((staff) => (
        <div
          key={staff.id}
          onClick={() => onSelectStaff(staff)}
          className="group relative flex cursor-pointer flex-col justify-between gap-3 p-4 transition-colors hover:bg-card/80 sm:flex-row sm:items-center sm:px-5"
        >
          {/* Left: Avatar + Name + Position */}
          <div className="flex min-w-0 flex-1 items-center gap-3.5 pr-16 sm:pr-0">
            <div className="relative shrink-0">
              <div className="relative flex size-10 items-center justify-center overflow-hidden rounded-full bg-accent-light font-heading text-xs font-bold text-accent">
                {staff.photo_url ? (
                  <Image
                    src={staff.photo_url}
                    alt={staff.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <User className="size-4.5" strokeWidth={2} />
                )}
              </div>

              {staff.is_active && (
                <span
                  className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-canvas bg-success"
                  title="Active"
                />
              )}
            </div>

            <div className="min-w-0 space-y-0.5">
              <h4 className="truncate font-heading text-sm font-bold tracking-tight text-ink transition-colors group-hover:text-accent">
                {staff.name}
              </h4>

              <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                <Briefcase className="size-3 shrink-0 text-ink-subtle" />
                <span className="truncate">{staff.position || "Sales staff"}</span>
              </div>
            </div>
          </div>

          {/* Right: Status, Role, Department, Quick Actions */}
          <div className="flex min-w-0 shrink-0 flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
            {/* Active / Inactive Badge */}
            <div className="absolute right-4 top-4 z-10 shrink-0 sm:static">
              {staff.is_active ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-light px-2.5 py-0.5 text-[10px] font-semibold text-success">
                  <span className="size-1.5 rounded-full bg-success" />
                  <span>Active</span>
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-warning-light px-2.5 py-0.5 text-[10px] font-semibold text-warning">
                  Inactive
                </span>
              )}
            </div>

            {/* Role Badge */}
            <span
              className={[
                "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
                staff.role === "cro"
                  ? "bg-accent-light text-accent"
                  : "border border-line bg-card text-ink-muted",
              ].join(" ")}
            >
              {staff.role === "cro" ? "CRE" : "Sales"}
            </span>

            {/* Department Badge */}
            <div className="flex shrink-0 items-center gap-1 rounded-full border border-line bg-card px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
              <Building2 className="size-3 shrink-0 text-ink-subtle" />
              <span className="max-w-[100px] truncate">
                {staff.department_name || "Unassigned"}
              </span>
            </div>

            {/* Copy, Call & WhatsApp Buttons */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => handleCopyPhone(e, staff.phone, staff.id)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink-muted transition-colors hover:border-line-focus hover:text-ink"
                title={`Copy ${staff.phone}`}
                aria-label={`Copy ${staff.phone}`}
              >
                {copiedId === staff.id ? (
                  <Check className="size-3.5 text-success" strokeWidth={2.5} />
                ) : (
                  <Copy className="size-3.5" strokeWidth={1.75} />
                )}
              </button>

              <a
                href={`tel:+91${staff.phone}`}
                onClick={(e) => e.stopPropagation()}
                className="flex size-8 items-center justify-center rounded-full border border-line bg-card p-1.5 transition-colors hover:border-line-focus"
                title={`Call +91 ${staff.phone}`}
                aria-label={`Call ${staff.name}`}
              >
                <Image
                  src="/icons/phonecall-icon.png"
                  alt=""
                  width={16}
                  height={16}
                  className="object-contain"
                />
              </a>

              <a
                href={`https://wa.me/91${staff.phone}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex size-8 items-center justify-center rounded-full border border-line bg-card p-1.5 transition-colors hover:border-line-focus"
                title={`WhatsApp ${staff.name}`}
                aria-label={`WhatsApp ${staff.name}`}
              >
                <Image
                  src="/icons/whatsappIcon.png"
                  alt=""
                  width={16}
                  height={16}
                  className="object-contain"
                />
              </a>
            </div>

            <ChevronRight className="ml-1 hidden size-4 text-ink-subtle transition-all group-hover:translate-x-0.5 group-hover:text-ink sm:block" />
          </div>
        </div>
      ))}
    </div>
  );
}
