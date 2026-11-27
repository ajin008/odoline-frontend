/* eslint-disable react-hooks/set-state-in-effect */
// features/cars/components/inventory-view.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useDebounce } from "use-debounce";
import { Plus, Search, X } from "lucide-react";
import { CarList } from "./car-list";
import { PIPELINE_STATUSES } from "../status-config";

const STOCK_SORTS = [
  { key: "newest", label: "Recently added" },
  { key: "aging", label: "Longest in stock" },
] as const;

const SUB_TABS = [
  { key: "pipeline", label: "Pipeline", statuses: PIPELINE_STATUSES },
  { key: "in_stock", label: "In stock", statuses: ["in_stock"] },
  { key: "booked", label: "Booked", statuses: ["booked"] },
] as const;

type TabKey = (typeof SUB_TABS)[number]["key"];

function resolveTab(param: string | null): TabKey {
  if (param && SUB_TABS.some((t) => t.key === param)) {
    return param as TabKey;
  }
  return "pipeline";
}

export function InventoryView() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const tabParam = searchParams.get("tab");
  const [active, setActive] = useState<TabKey>(() => resolveTab(tabParam));
  const [stockSort, setStockSort] = useState<string>("newest");

  // Search — debounced so we don't fire a request on every keystroke.
  const [searchInput, setSearchInput] = useState("");
  const [search] = useDebounce(searchInput, 400);

  useEffect(() => {
    if (tabParam) {
      setActive(resolveTab(tabParam));
    }
  }, [tabParam]);

  const handleTabChange = (key: TabKey) => {
    setActive(key);
    if (key !== "in_stock") setSearchInput("");
    router.replace(`/owner/inventory?tab=${key}`, { scroll: false });
  };

  const activeTab = SUB_TABS.find((t) => t.key === active) || SUB_TABS[0];

  return (
    <div className="space-y-5 font-sans select-none">
      {/* Sticky Header & Controls */}
      <div className="sticky -top-5 z-20 -mx-4 space-y-4 border-b border-line bg-card/95 px-4 pb-4 pt-1 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-7 lg:px-7">
        {/* Title + Primary CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
              Inventory
            </h1>
            <p className="mt-0.5 text-xs text-ink-muted">
              Track every car from purchase and refurbishment to ready-for-sale stock.
            </p>
          </div>

          <Link
            href="/owner/cars/add"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] sm:text-[13px]"
          >
            <Plus className="size-4" strokeWidth={2.25} />
            <span>Add car</span>
          </Link>
        </div>

        {/* Controls Row: Tabs + (In Stock) Search & Sort */}
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Sub-tabs Segmented Pill Control */}
          <div className="no-scrollbar flex w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
            {SUB_TABS.map((tab) => {
              const isActive = active === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleTabChange(tab.key)}
                  className={[
                    "flex-1 cursor-pointer whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:flex-initial",
                    isActive
                      ? "bg-cta text-cta-ink shadow-bento"
                      : "text-ink-muted hover:text-ink",
                  ].join(" ")}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* In Stock-only controls: search + sort */}
          {active === "in_stock" && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:flex-1 lg:justify-end">
              {/* Search */}
              <div className="relative flex-1 lg:max-w-xs">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-subtle" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by make or model"
                  className="h-9 w-full rounded-full border border-line bg-canvas pl-9 pr-9 text-xs font-medium text-ink placeholder:text-ink-subtle transition-colors focus:border-accent focus:bg-card focus:outline-none focus:ring-4 focus:ring-accent-light"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-ink-subtle transition-colors hover:bg-inset hover:text-ink"
                    aria-label="Clear search"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              {/* Sort toggle */}
              <div className="flex shrink-0 items-center gap-1 rounded-full border border-line bg-canvas p-1">
                {STOCK_SORTS.map((option) => {
                  const isSelected = stockSort === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setStockSort(option.key)}
                      className={[
                        "flex-1 cursor-pointer whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition-all sm:flex-initial",
                        isSelected
                          ? "bg-cta text-cta-ink"
                          : "text-ink-muted hover:text-ink",
                      ].join(" ")}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cars Grid */}
      <div className="pt-1">
        <CarList
          statuses={activeTab.statuses}
          sort={active === "in_stock" ? stockSort : undefined}
          search={active === "in_stock" ? search : undefined}
        />
      </div>
    </div>
  );
}
