"use client";

import { useState, useEffect } from "react";
import {
  Search,
  X,
  RotateCcw,
  SlidersHorizontal,
  Fuel,
  Flame,
  Zap,
  Leaf,
} from "lucide-react";
import {
  CustomSelect,
  type CustomSelectOption,
} from "@/src/components/ui/custom-select";

const FUEL_OPTIONS: CustomSelectOption<string>[] = [
  { value: "", label: "All fuel types" },
  {
    value: "petrol",
    label: "Petrol",
    icon: <Fuel className="size-3.5 text-ink-muted" />,
  },
  {
    value: "diesel",
    label: "Diesel",
    icon: <Fuel className="size-3.5 text-warning" />,
  },
  {
    value: "electric",
    label: "Electric (EV)",
    icon: <Zap className="size-3.5 text-accent" />,
  },
  {
    value: "hybrid",
    label: "Hybrid",
    icon: <Leaf className="size-3.5 text-success" />,
  },
  {
    value: "cng",
    label: "CNG",
    icon: <Flame className="size-3.5 text-success" />,
  },
];

interface StaffStockFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  fuelType: string;
  onFuelTypeChange: (value: string) => void;
  minPrice?: number;
  onMinPriceChange: (value?: number) => void;
  maxPrice?: number;
  onMaxPriceChange: (value?: number) => void;
  onReset: () => void;
}

export function StaffStockFilters({
  search,
  onSearchChange,
  fuelType,
  onFuelTypeChange,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  onReset,
}: StaffStockFiltersProps) {
  const [searchInput, setSearchInput] = useState(search);
  const [prevSearch, setPrevSearch] = useState(search);

  if (search !== prevSearch) {
    setPrevSearch(search);
    setSearchInput(search);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange(searchInput);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, onSearchChange]);

  const activeFilterCount = [
    Boolean(search),
    Boolean(fuelType),
    minPrice !== undefined,
    maxPrice !== undefined,
  ].filter(Boolean).length;

  return (
    <div className="space-y-3 font-sans select-none">
      {/* Search Bar + Inline Filter Controls */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by make, model, variant, or reg number…"
            className="h-10 w-full rounded-full border border-line bg-canvas pl-10 pr-9 text-xs font-medium text-ink outline-none transition-colors placeholder:text-ink-subtle focus:border-ink/30 focus:bg-card"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                onSearchChange("");
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-ink-subtle transition-colors hover:text-ink"
              title="Clear search"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle xl:inline-flex">
            <SlidersHorizontal className="size-3 text-ink-muted" />
            <span>Filters</span>
          </span>

          {/* Fuel Type Select */}
          <div className="min-w-[140px] flex-1 sm:flex-none">
            <CustomSelect
              options={FUEL_OPTIONS}
              value={fuelType}
              onChange={onFuelTypeChange}
              placeholder="All fuel types"
              searchable={false}
              className="w-full sm:w-auto"
              buttonClassName={`h-10 w-full cursor-pointer rounded-full border px-3.5 text-xs font-semibold transition-colors sm:w-auto ${
                fuelType
                  ? "border-accent/40 bg-accent-light text-accent"
                  : "border-line bg-canvas text-ink-muted hover:border-ink/25 hover:text-ink"
              }`}
            />
          </div>

          {/* Price Range Group */}
          <div className="flex h-10 flex-1 items-center gap-1.5 rounded-full border border-line bg-canvas px-3 sm:flex-none">
            <span className="shrink-0 font-mono text-[11px] font-semibold text-ink-subtle">
              ₹
            </span>
            <input
              type="number"
              placeholder="Min"
              value={minPrice ?? ""}
              onChange={(e) =>
                onMinPriceChange(
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
              className="h-full w-full min-w-0 bg-transparent font-mono text-xs font-semibold text-ink tabular-nums outline-none placeholder:text-ink-subtle sm:w-20"
            />
            <span className="shrink-0 text-xs text-ink-subtle">–</span>
            <input
              type="number"
              placeholder="Max"
              value={maxPrice ?? ""}
              onChange={(e) =>
                onMaxPriceChange(
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
              className="h-full w-full min-w-0 bg-transparent font-mono text-xs font-semibold text-ink tabular-nums outline-none placeholder:text-ink-subtle sm:w-20"
            />
          </div>

          {/* Active Counter & Reset */}
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                onReset();
              }}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-danger/25 bg-danger-light px-3 text-xs font-semibold text-danger transition-opacity hover:opacity-85"
            >
              <RotateCcw className="size-3" />
              <span>Reset ({activeFilterCount})</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
