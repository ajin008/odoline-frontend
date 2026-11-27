/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useStaff } from "../hooks/use-staff";
import { StaffList } from "./staff-list";
import { StaffDetailView } from "./staff-detail-view";
import { TeamOverview } from "./team-overview";
import { StaffModal } from "./staff-modal";
import { BarChart3, CheckCircle2, UserX, UserPlus } from "lucide-react";

const TEAM_TABS = [
  { key: "overview", label: "Overview", icon: BarChart3 },
  { key: "active", label: "Active staff", icon: CheckCircle2 },
  { key: "inactive", label: "Inactive", icon: UserX },
] as const;

type TeamTabKey = (typeof TEAM_TABS)[number]["key"];

export function TeamShell() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const tabParam = searchParams.get("tab") as TeamTabKey | null;
  const initialTab: TeamTabKey =
    tabParam && TEAM_TABS.some((t) => t.key === tabParam)
      ? tabParam
      : "overview";

  const [activeTab, setActiveTab] = useState<TeamTabKey>(initialTab);
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const staffStatusFilter = activeTab === "inactive" ? "inactive" : "active";
  const { data: staffList = [], isLoading } = useStaff(staffStatusFilter);

  const currentStaff = selectedStaffId
    ? staffList.find((s) => s.id === selectedStaffId) || null
    : null;

  useEffect(() => {
    if (tabParam && TEAM_TABS.some((t) => t.key === tabParam)) {
      setActiveTab(tabParam);
      setSelectedStaffId(null);
    }
  }, [tabParam]);

  const handleTabChange = (key: TeamTabKey) => {
    setActiveTab(key);
    setSelectedStaffId(null);
    router.replace(`/owner/team?tab=${key}`, { scroll: false });
  };

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Sticky Header & Segmented Tabs */}
      <div className="sticky -top-5 z-20 -mx-4 space-y-4 border-b border-line bg-card/95 px-4 pb-4 pt-1 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-7 lg:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
              Team &amp; Attendance
            </h1>
            <p className="mt-0.5 text-xs text-ink-muted">
              Manage staff profiles, daily attendance, roles, and department assignments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] sm:text-[13px]"
          >
            <UserPlus className="size-4" strokeWidth={2} />
            <span>Add staff</span>
          </button>
        </div>

        {/* Subtabs Segmented Pill Control */}
        <div className="no-scrollbar flex w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
          {TEAM_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className={[
                  "flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:flex-initial",
                  isActive
                    ? "bg-cta text-cta-ink shadow-bento"
                    : "text-ink-muted hover:text-ink",
                ].join(" ")}
              >
                <Icon className="size-3.5 shrink-0" strokeWidth={isActive ? 2.25 : 1.75} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Content */}
      <div className="pt-0.5">
        {selectedStaffId && currentStaff ? (
          <StaffDetailView
            staff={currentStaff}
            onBack={() => setSelectedStaffId(null)}
          />
        ) : activeTab === "overview" ? (
          <TeamOverview onSelectStaff={(id) => setSelectedStaffId(id)} />
        ) : (
          <StaffList
            staffList={staffList}
            isLoading={isLoading}
            emptyTitle={
              activeTab === "active"
                ? "No active staff yet"
                : "No inactive staff"
            }
            emptyDescription={
              activeTab === "active"
                ? "Add team members to set up their PIN logins, roles, and departments."
                : "Staff members marked as inactive will appear here."
            }
            onSelectStaff={(staff) => setSelectedStaffId(staff.id)}
            onAddClick={
              activeTab === "active" ? () => setIsAddModalOpen(true) : undefined
            }
          />
        )}
      </div>

      {/* Add Staff Modal */}
      <StaffModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
}
