/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SalesOverviewDashboard } from "./sales-overview-dashboard";
import { CompletedSalesList } from "./completed-sales-list";
import { IndianRupee, TrendingUp } from "lucide-react";

const SALES_SUBTABS = [
  { key: "overview", label: "Overview", icon: TrendingUp },
  { key: "completed", label: "Completed sales", icon: IndianRupee },
] as const;

type SalesSubtabKey = (typeof SALES_SUBTABS)[number]["key"];

export function OwnerSalesShell() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const subtabParam = searchParams.get("subtab") as SalesSubtabKey | null;
  const initialSubtab: SalesSubtabKey =
    subtabParam && SALES_SUBTABS.some((t) => t.key === subtabParam)
      ? subtabParam
      : "overview";

  const [activeSubtab, setActiveSubtab] =
    useState<SalesSubtabKey>(initialSubtab);

  useEffect(() => {
    if (subtabParam && SALES_SUBTABS.some((t) => t.key === subtabParam)) {
      setActiveSubtab(subtabParam);
    }
  }, [subtabParam]);

  const handleSubtabChange = (key: SalesSubtabKey) => {
    setActiveSubtab(key);
    router.replace(`/owner/sales?subtab=${key}`, { scroll: false });
  };

  return (
    <div className="w-full space-y-5 font-sans select-none">
      {/* Sticky Header & Segmented Tabs */}
      <div className="sticky -top-5 z-20 -mx-4 space-y-4 border-b border-line bg-card/95 px-4 pb-4 pt-1 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-7 lg:px-7">
        <div>
          <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
            Sales &amp; Revenue
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Track showroom performance, team attributions, and completed deliveries.
          </p>
        </div>

        <div className="no-scrollbar flex w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
          {SALES_SUBTABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubtab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleSubtabChange(tab.key)}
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
        {activeSubtab === "completed" && <CompletedSalesList />}
        {activeSubtab === "overview" && <SalesOverviewDashboard />}
      </div>
    </div>
  );
}
