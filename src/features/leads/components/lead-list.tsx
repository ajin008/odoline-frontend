"use client";

import { useState, useEffect, useRef } from "react";
import { useDebounce } from "use-debounce";
import { useInfiniteLeads } from "../hooks/use-infinite-leads";
import { useStaff } from "@/src/features/team/hooks/use-staff";
import { LeadCard } from "./lead-card";
import type { LeadPriority } from "../types/lead-types";
import { CustomSelect } from "@/src/components/ui/custom-select";
import {
  Users,
  User,
  Loader2,
  AlertTriangle,
  Flame,
  CheckCircle2,
  XCircle,
  Filter,
  Search,
  X,
  ChevronDown,
  Check,
} from "lucide-react";

type LeadStatusTab = "active" | "won" | "lost";

const STATUS_TABS: Array<{
  key: LeadStatusTab;
  label: string;
  icon: typeof Flame;
}> = [
  { key: "active", label: "Active leads", icon: Flame },
  { key: "won", label: "Won deals", icon: CheckCircle2 },
  { key: "lost", label: "Lost leads", icon: XCircle },
];

const PRIORITY_OPTIONS: {
  label: string;
  value: LeadPriority | "all";
  dotClass?: string;
}[] = [
  { label: "All priorities", value: "all" },
  { label: "Very hot", value: "very_hot", dotClass: "bg-danger" },
  { label: "Hot", value: "hot", dotClass: "bg-warning" },
  { label: "Warm", value: "warm", dotClass: "bg-highlight" },
  { label: "Cold", value: "cold", dotClass: "bg-ink-subtle" },
];

export interface LeadListProps {
  showStaffFilter?: boolean;
  showAssignedRep?: boolean;
  baseHref?: string;
}

export function LeadList({
  showStaffFilter = false,
  showAssignedRep = false,
  baseHref,
}: LeadListProps = {}) {
  const [activeTab, setActiveTab] = useState<LeadStatusTab>("active");
  const [selectedPriority, setSelectedPriority] = useState<
    LeadPriority | undefined
  >(undefined);
  const [selectedStaffId, setSelectedStaffId] = useState<string | undefined>(
    undefined
  );
  const [isPriorityDropdownOpen, setIsPriorityDropdownOpen] = useState(false);
  const priorityDropdownRef = useRef<HTMLDivElement | null>(null);

  const { data: staffList = [] } = useStaff("active");

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        priorityDropdownRef.current &&
        !priorityDropdownRef.current.contains(event.target as Node)
      ) {
        setIsPriorityDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch] = useDebounce(searchInput.trim(), 350);

  const handleTabChange = (tab: LeadStatusTab) => {
    setActiveTab(tab);
    if (tab !== "active") {
      setSelectedPriority(undefined);
    }
  };

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteLeads({
    status: activeTab,
    priority: activeTab === "active" ? selectedPriority : undefined,
    search: debouncedSearch || undefined,
    assigned_to: selectedStaffId,
  });

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "400px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const leads = data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <div className="space-y-5 font-sans select-none">
      {/* Controls Bar: Status Tabs + Search + Staff & Priority Filters */}
      <div className="space-y-3">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          {/* Status Subtabs */}
          <div className="no-scrollbar flex w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
            {STATUS_TABS.map((tab) => {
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
                  <Icon
                    className="size-3.5 shrink-0"
                    strokeWidth={isActive ? 2.25 : 1.75}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search & Dropdown Filters */}
          <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center lg:flex-1 lg:justify-end">
            <div className="relative flex-1 lg:max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-subtle" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search buyer name or phone…"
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

            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
              {showStaffFilter && (
                <CustomSelect
                  options={[
                    { value: "", label: "All staff" },
                    ...staffList
                      .filter((staff) => staff.role === "sales")
                      .map((staff) => ({
                        value: staff.id,
                        label: staff.name,
                      })),
                  ]}
                  value={selectedStaffId || ""}
                  onChange={(val) =>
                    setSelectedStaffId(val ? String(val) : undefined)
                  }
                  icon={<User className="size-3.5 text-ink-muted" />}
                  className="w-full sm:w-44"
                  buttonClassName="w-full h-9 rounded-full border border-line bg-canvas text-xs font-semibold text-ink hover:border-line-focus"
                />
              )}

              {activeTab === "active" && (
                <div
                  ref={priorityDropdownRef}
                  className="relative w-full shrink-0 sm:w-44"
                >
                  <button
                    type="button"
                    onClick={() => setIsPriorityDropdownOpen((prev) => !prev)}
                    className={[
                      "flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-full border px-3.5 text-xs font-semibold transition-colors",
                      selectedPriority
                        ? "border-transparent bg-accent-light text-accent"
                        : "border-line bg-canvas text-ink hover:border-line-focus",
                    ].join(" ")}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Filter className="size-3.5 shrink-0 text-ink-muted" />
                      <span className="truncate">
                        {selectedPriority
                          ? PRIORITY_OPTIONS.find(
                              (p) => p.value === selectedPriority
                            )?.label
                          : "All priorities"}
                      </span>
                    </span>
                    <ChevronDown
                      className={[
                        "size-3.5 shrink-0 text-ink-subtle transition-transform duration-200",
                        isPriorityDropdownOpen ? "rotate-180 text-ink" : "",
                      ].join(" ")}
                    />
                  </button>

                  {isPriorityDropdownOpen && (
                    <div className="absolute right-0 top-full z-40 mt-1.5 w-44 space-y-0.5 rounded-2xl border border-line bg-elevated p-1.5 shadow-float">
                      {PRIORITY_OPTIONS.map((opt) => {
                        const isSelected =
                          opt.value === "all"
                            ? selectedPriority === undefined
                            : selectedPriority === opt.value;

                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              setSelectedPriority(
                                opt.value === "all"
                                  ? undefined
                                  : (opt.value as LeadPriority)
                              );
                              setIsPriorityDropdownOpen(false);
                            }}
                            className={[
                              "flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors",
                              isSelected
                                ? "bg-accent-light text-accent"
                                : "text-ink hover:bg-inset",
                            ].join(" ")}
                          >
                            <span className="flex items-center gap-2">
                              {opt.dotClass && (
                                <span
                                  className={`size-2 shrink-0 rounded-full ${opt.dotClass}`}
                                />
                              )}
                              <span>{opt.label}</span>
                            </span>
                            {isSelected && (
                              <Check className="size-3.5 text-accent" strokeWidth={2.5} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border border-line bg-canvas"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-danger/25 bg-danger-light p-4">
          <div className="flex items-center gap-2 text-danger">
            <AlertTriangle className="size-4 shrink-0" />
            <p className="text-sm font-medium">
              Couldn&apos;t load leads right now. Please refresh and try again.
            </p>
          </div>
        </div>
      ) : leads.length === 0 ? (
        debouncedSearch ? (
          <div className="mx-auto my-8 max-w-md space-y-2.5 rounded-2xl border border-dashed border-line bg-canvas p-10 text-center">
            <div className="mx-auto grid size-10 place-items-center rounded-xl border border-line bg-card text-ink-muted">
              <Search className="size-5" strokeWidth={1.75} />
            </div>
            <p className="font-heading text-base font-bold text-ink">
              No leads match &ldquo;{debouncedSearch}&rdquo;
            </p>
            <p className="text-xs text-ink-muted">
              Try another buyer name or phone number, or clear your search.
            </p>
            <button
              type="button"
              onClick={() => setSearchInput("")}
              className="mt-1 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-line-focus"
            >
              <X className="size-3.5" />
              <span>Clear search</span>
            </button>
          </div>
        ) : (
          <div className="mx-auto my-8 max-w-md space-y-2.5 rounded-2xl border border-dashed border-line bg-canvas p-10 text-center">
            <div className="mx-auto grid size-10 place-items-center rounded-xl border border-line bg-card text-ink-muted">
              {activeTab === "won" ? (
                <CheckCircle2 className="size-5 text-success" strokeWidth={1.75} />
              ) : activeTab === "lost" ? (
                <XCircle className="size-5 text-danger" strokeWidth={1.75} />
              ) : (
                <Users className="size-5" strokeWidth={1.75} />
              )}
            </div>
            <p className="font-heading text-base font-bold text-ink">
              {activeTab === "active"
                ? "No active leads"
                : activeTab === "won"
                  ? "No won deals yet"
                  : "No lost leads"}
            </p>
            <p className="text-xs text-ink-muted">
              {activeTab === "active"
                ? selectedPriority
                  ? `No active leads matching "${selectedPriority.replace("_", " ")}" priority.`
                  : "All enquiries have been closed or none have been added yet."
                : activeTab === "won"
                  ? "Closed won deals will appear here."
                  : "Closed lost enquiries will appear here."}
            </p>
          </div>
        )
      ) : (
        <div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {leads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                showAssignedRep={showAssignedRep}
                href={baseHref ? `${baseHref}/${lead.id}` : undefined}
              />
            ))}
          </div>

          <div ref={sentinelRef} className="flex items-center justify-center py-8">
            {isFetchingNextPage ? (
              <div className="flex items-center gap-2 text-xs font-medium text-ink-subtle">
                <Loader2 className="size-4 animate-spin text-accent" />
                <span>Loading more leads…</span>
              </div>
            ) : !hasNextPage ? (
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-subtle">
                End of {activeTab} leads
              </p>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
