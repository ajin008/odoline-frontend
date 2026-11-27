/* eslint-disable react-hooks/set-state-in-effect */
// components/layout/owner/user-menu.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "next-themes";
import {
  LogOut,
  ChevronDown,
  User,
  Settings,
  Users,
  ShieldCheck,
  Sun,
  Moon,
  Monitor,
} from "lucide-react";
import { useMe } from "@/src/features/auth/hooks/use-me";
import { useLogout } from "@/src/features/auth/hooks/use-logout";
import { ConfirmModal } from "@/src/components/ui/confirm-modal";

function getInitials(name?: string) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function UserMenu() {
  const { data: user } = useMe();
  const { logout } = useLogout();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isOwner = user?.role === "owner";
  const initials = getInitials(user?.name);
  const profileLink = isOwner ? "/owner/settings?tab=profile" : "/staff/setting";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative inline-block text-left font-sans select-none">
      {/* Pill Profile Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title={user?.name || "Account"}
        className={[
          "group flex h-10 cursor-pointer items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-2.5 text-ink transition-colors",
          isOpen ? "border-line-focus shadow-bento" : "border-line hover:border-line-focus",
        ].join(" ")}
      >
        <div className="relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-light font-heading text-xs font-bold text-accent">
          {user?.photo_url ? (
            <Image
              src={user.photo_url}
              alt={user.name || "User avatar"}
              fill
              sizes="32px"
              className="rounded-full object-cover"
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        <div className="hidden min-w-0 flex-col text-left leading-tight md:flex">
          <span className="max-w-[120px] truncate text-xs font-semibold text-ink">
            {user?.name || "Account"}
          </span>
          <span className="text-[10px] text-ink-subtle">
            {isOwner ? "Owner" : "Sales staff"}
          </span>
        </div>

        <ChevronDown
          className={[
            "size-3.5 shrink-0 text-ink-subtle transition-transform duration-200",
            isOpen ? "rotate-180 text-ink" : "group-hover:text-ink",
          ].join(" ")}
        />
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 space-y-1 rounded-2xl border border-line bg-elevated p-1.5 shadow-float"
        >
          {/* User Profile Header */}
          <div className="flex items-center gap-3 rounded-xl border border-line bg-inset p-2.5">
            <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-light font-heading text-sm font-bold text-accent">
              {user?.photo_url ? (
                <Image
                  src={user.photo_url}
                  alt={user.name || "User avatar"}
                  fill
                  sizes="40px"
                  className="rounded-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-xs font-bold text-ink">
                {user?.name || "Account"}
              </span>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className={[
                    "rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em]",
                    isOwner
                      ? "bg-accent-light text-accent"
                      : "bg-success-light text-success",
                  ].join(" ")}
                >
                  {isOwner ? "Owner" : "Sales"}
                </span>
                {user?.phone && (
                  <span className="truncate font-mono text-[10px] text-ink-subtle">
                    {user.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="my-1 border-t border-line" />

          {/* Navigation Links */}
          <div className="space-y-0.5">
            <Link
              href={profileLink}
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-inset"
            >
              <User className="size-4 shrink-0 text-ink-subtle transition-colors group-hover:text-ink" strokeWidth={1.75} />
              <div className="flex min-w-0 flex-col">
                <span>Profile & account</span>
                <span className="text-[10px] font-normal text-ink-subtle">
                  Personal details & PIN
                </span>
              </div>
            </Link>

            {isOwner ? (
              <>
                <Link
                  href="/owner/settings"
                  onClick={() => setIsOpen(false)}
                  className="group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-inset"
                >
                  <Settings className="size-4 shrink-0 text-ink-subtle transition-colors group-hover:text-ink" strokeWidth={1.75} />
                  <div className="flex min-w-0 flex-col">
                    <span>Showroom settings</span>
                    <span className="text-[10px] font-normal text-ink-subtle">
                      Branches, departments & rules
                    </span>
                  </div>
                </Link>

                <Link
                  href="/owner/team"
                  onClick={() => setIsOpen(false)}
                  className="group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-inset"
                >
                  <Users className="size-4 shrink-0 text-ink-subtle transition-colors group-hover:text-ink" strokeWidth={1.75} />
                  <div className="flex min-w-0 flex-col">
                    <span>Team management</span>
                    <span className="text-[10px] font-normal text-ink-subtle">
                      Staff roles & attendance
                    </span>
                  </div>
                </Link>
              </>
            ) : (
              <Link
                href="/staff/setting?tab=attendance"
                onClick={() => setIsOpen(false)}
                className="group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-inset"
              >
                <ShieldCheck className="size-4 shrink-0 text-ink-subtle transition-colors group-hover:text-ink" strokeWidth={1.75} />
                <div className="flex min-w-0 flex-col">
                  <span>Attendance & logs</span>
                  <span className="text-[10px] font-normal text-ink-subtle">
                    Work records & clock-ins
                  </span>
                </div>
              </Link>
            )}
          </div>

          <div className="my-1 border-t border-line" />

          {/* Appearance Segmented Control */}
          <div className="space-y-1.5 px-2 py-1.5">
            <div className="flex items-center justify-between px-0.5 text-[11px] font-medium text-ink-muted">
              <span>Appearance</span>
              <span className="font-mono text-[10px] capitalize text-ink-subtle">
                {mounted ? theme : "system"}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-full border border-line bg-inset p-1">
              {(
                [
                  { key: "light", label: "Light", Icon: Sun },
                  { key: "dark", label: "Dark", Icon: Moon },
                  { key: "system", label: "System", Icon: Monitor },
                ] as const
              ).map(({ key, label, Icon }) => {
                const active = mounted && theme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTheme(key)}
                    title={`${label} theme`}
                    className={[
                      "flex cursor-pointer items-center justify-center gap-1 rounded-full py-1 text-[11px] font-semibold transition-colors",
                      active
                        ? "bg-cta text-cta-ink"
                        : "text-ink-subtle hover:text-ink",
                    ].join(" ")}
                  >
                    <Icon className="size-3" strokeWidth={2} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="my-1 border-t border-line" />

          {/* Sign Out */}
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              setShowLogoutConfirm(true);
            }}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger-light"
          >
            <LogOut className="size-4 shrink-0" strokeWidth={2} />
            <span>Sign out</span>
          </button>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={logout}
        title="Sign out of Odoline"
        description="Are you sure you want to sign out? You will need to sign in again to access your showroom."
        confirmText="Sign out"
        cancelText="Cancel"
        variant="danger"
        icon={<LogOut className="size-5" strokeWidth={2} />}
      />
    </div>
  );
}
