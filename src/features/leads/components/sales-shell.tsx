/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { OwnerFunnelDashboard } from "./owner-funnel-dashboard";
import { UnassignedLeadsQueue } from "./unassigned-leads-queue";
import { LeadList } from "./lead-list";
import { useUnassignedLeads } from "../hooks/use-unassigned-leads";
import { Filter, UserCheck, Users } from "lucide-react";

const SALES_TABS = [
  { key: "overview", label: "Overview", icon: Filter },
  { key: "all", label: "All leads", icon: Users },
  { key: "unassigned", label: "Unassigned", icon: UserCheck },
] as const;

type SalesTabKey = (typeof SALES_TABS)[number]["key"];

export function SalesShell() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const { data: unassignedLeads = [] } = useUnassignedLeads();
  const unassignedCount = unassignedLeads.length;

  const tabParam = searchParams.get("tab") as SalesTabKey | null;
  const initialTab: SalesTabKey =
    tabParam && SALES_TABS.some((t) => t.key === tabParam)
      ? tabParam
      : "overview";

  const [activeTab, setActiveTab] = useState<SalesTabKey>(initialTab);

  useEffect(() => {
    if (tabParam && SALES_TABS.some((t) => t.key === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (key: SalesTabKey) => {
    setActiveTab(key);
    router.replace(`/owner/crm?tab=${key}`, { scroll: false });
  };

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Sticky Header & Segmented Tabs */}
      <div className="sticky -top-5 z-20 -mx-4 space-y-4 border-b border-line bg-card/95 px-4 pb-4 pt-1 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-7 lg:px-7">
        <div>
          <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
            CRM &amp; Enquiries
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Track enquiry conversion, sales pipeline stages, and unassigned leads.
          </p>
        </div>

        {/* Sub-tabs Segmented Pill Control */}
        <div className="no-scrollbar flex w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
          {SALES_TABS.map((tab) => {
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
                {tab.key === "unassigned" && unassignedCount > 0 && (
                  <span
                    className={[
                      "ml-0.5 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none tabular-nums",
                      isActive
                        ? "bg-cta-ink/15 text-cta-ink"
                        : "bg-warning-light text-warning",
                    ].join(" ")}
                  >
                    {unassignedCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Content */}
      <div className="pt-0.5">
        {activeTab === "overview" && <OwnerFunnelDashboard />}

        {activeTab === "all" && (
          <LeadList
            showStaffFilter={true}
            showAssignedRep={true}
            baseHref="/owner/crm/leads"
          />
        )}

        {activeTab === "unassigned" && <UnassignedLeadsQueue />}
      </div>
    </div>
  );
}
