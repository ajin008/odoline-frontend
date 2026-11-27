"use client";

import { useState } from "react";
import { User, Calendar, TrendingUp } from "lucide-react";
import { StaffMyProfile } from "@/src/features/team/components/staff-my-profile";
import { StaffAttendanceHeatmap } from "@/src/features/team/components/staff-attendance-heatmap";
import { StaffMyPerformance } from "@/src/features/sales/components/staff-my-performance";

type SettingsSubtab = "profile" | "attendance" | "performance";

const SUBTABS = [
  { key: "profile" as const, label: "Profile", icon: User },
  { key: "attendance" as const, label: "Attendance", icon: Calendar },
  { key: "performance" as const, label: "Performance", icon: TrendingUp },
] as const;

export default function StaffSettingPage() {
  const [activeSubtab, setActiveSubtab] = useState<SettingsSubtab>("profile");

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Sticky Header & Segmented Tabs */}
      <div className="sticky -top-5 z-20 -mx-4 space-y-4 border-b border-line bg-card/95 px-4 pb-4 pt-1 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-7 lg:px-7">
        <div>
          <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
            Settings &amp; Profile
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            View your profile, shift schedule, monthly attendance, and personal sales performance.
          </p>
        </div>

        <div className="no-scrollbar flex w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
          {SUBTABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubtab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveSubtab(tab.key)}
                className={[
                  "flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:flex-initial",
                  isActive
                    ? "bg-cta text-cta-ink shadow-bento"
                    : "text-ink-muted hover:text-ink",
                ].join(" ")}
              >
                <Icon
                  className="size-3.5 shrink-0"
                  strokeWidth={isActive ? 2.25 : 1.75}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Subtab */}
      <div className="pt-0.5">
        {activeSubtab === "profile" && <StaffMyProfile />}
        {activeSubtab === "attendance" && <StaffAttendanceHeatmap isMe={true} />}
        {activeSubtab === "performance" && <StaffMyPerformance />}
      </div>
    </div>
  );
}
