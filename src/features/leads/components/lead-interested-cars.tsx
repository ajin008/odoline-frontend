"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useLinkCar, useUnlinkCar } from "../hooks/use-lead-cars";
import { carsApi, type Car } from "@/src/features/cars/api/cars-api";
import {
  Car as CarIcon,
  Plus,
  Trash2,
  ExternalLink,
  Loader2,
  X,
  Search,
  CheckCircle2,
} from "lucide-react";

interface LeadInterestedCarsProps {
  leadId: string;
  interestedCars?: Car[] | null;
  readOnly?: boolean;
}

function formatAskingPrice(amountStr?: string | null): string {
  if (!amountStr) return "—";
  const num = Number(amountStr);
  if (Number.isNaN(num)) return amountStr;
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(1)}L`;
  }
  return `₹${num.toLocaleString("en-IN")}`;
}

export function LeadInterestedCars({
  leadId,
  interestedCars = [],
  readOnly = false,
}: LeadInterestedCarsProps) {
  const linkMutation = useLinkCar(leadId);
  const unlinkMutation = useUnlinkCar(leadId);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedCarId, setSelectedCarId] = useState("");
  const [pickerSearch, setPickerSearch] = useState("");
  const [confirmUnlinkCar, setConfirmUnlinkCar] = useState<Car | null>(null);

  const { data: inStockCarsPage, isLoading: isLoadingCars } = useQuery({
    queryKey: ["cars", "in-stock-list"],
    queryFn: () => carsApi.getList({ statuses: ["in_stock"] }),
    enabled: isAddOpen,
  });

  const inStockCars = inStockCarsPage?.data || [];
  const linkedCars = interestedCars || [];

  const unlinkedInStockCars = inStockCars.filter(
    (c) => !linkedCars.some((lc) => lc.id === c.id)
  );

  const filteredInStockCars = unlinkedInStockCars.filter((c) => {
    if (!pickerSearch.trim()) return true;
    const q = pickerSearch.toLowerCase();
    return (
      c.make.toLowerCase().includes(q) ||
      c.model.toLowerCase().includes(q) ||
      c.reg_number.toLowerCase().includes(q) ||
      `${c.year}`.includes(q)
    );
  });

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCarId) return;

    linkMutation.mutate(
      { car_id: selectedCarId },
      {
        onSuccess: () => {
          setIsAddOpen(false);
          setSelectedCarId("");
          setPickerSearch("");
        },
      }
    );
  };

  const handleUnlinkConfirm = () => {
    if (!confirmUnlinkCar) return;

    unlinkMutation.mutate(confirmUnlinkCar.id, {
      onSuccess: () => {
        setConfirmUnlinkCar(null);
      },
    });
  };

  return (
    <section className="space-y-4 rounded-2xl border border-line bg-canvas p-5 font-sans select-none">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
        <div>
          <h3 className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            <CarIcon className="size-3.5 text-ink-muted" />
            <span>Interested vehicles ({linkedCars.length})</span>
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">
            Inventory cars this buyer is considering.
          </p>
        </div>

        {!readOnly && (
          <button
            type="button"
            onClick={() => {
              setIsAddOpen(true);
              setSelectedCarId("");
              setPickerSearch("");
            }}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-inset"
          >
            <Plus className="size-3.5" />
            <span>Add vehicle</span>
          </button>
        )}
      </div>

      {/* Linked Vehicles */}
      {linkedCars.length === 0 ? (
        <div className="space-y-1 rounded-xl border border-dashed border-line bg-card p-6 text-center">
          <p className="text-xs font-semibold text-ink">No vehicles linked yet</p>
          <p className="text-[11px] text-ink-muted">
            {readOnly
              ? "No inventory cars linked to this lead."
              : "Link in-stock cars this customer is considering."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {linkedCars.map((car) => {
            const photoUrl = car.thumbnail_url || car.primary_photo_url || null;
            const stockHref = readOnly
              ? `/owner/inventory`
              : `/staff/stock/${car.id}`;

            return (
              <div
                key={car.id}
                className="group relative flex items-start gap-3 rounded-xl border border-line bg-card p-3 transition-colors hover:border-ink/25"
              >
                {photoUrl && (
                  <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-line bg-inset">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoUrl}
                      alt={`${car.make} ${car.model}`}
                      className="size-full object-cover"
                    />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="pr-6">
                    <Link
                      href={stockHref}
                      className="block truncate font-heading text-xs font-bold text-ink transition-colors hover:text-accent"
                    >
                      {car.year} {car.make} {car.model}
                    </Link>
                  </div>

                  <p className="truncate font-mono text-[11px] text-ink-subtle tabular-nums">
                    {car.reg_number} · {car.fuel_type || "Petrol"}
                    {car.km_driven
                      ? ` · ${car.km_driven.toLocaleString("en-IN")} km`
                      : ""}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="font-mono text-xs font-bold text-ink tabular-nums">
                      {formatAskingPrice(car.selling_price)}
                    </span>

                    <Link
                      href={stockHref}
                      className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-ink-muted transition-colors hover:text-ink"
                    >
                      <span>View</span>
                      <ExternalLink className="size-3" />
                    </Link>
                  </div>
                </div>

                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => setConfirmUnlinkCar(car)}
                    className="absolute right-2.5 top-2.5 cursor-pointer rounded-full p-1 text-ink-subtle transition-colors hover:bg-danger-light hover:text-danger"
                    title="Remove from lead"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal 1: Add Interested Car Picker */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-line bg-elevated p-5 shadow-float">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h4 className="flex items-center gap-2 font-heading text-sm font-bold text-ink">
                <CarIcon className="size-4 text-accent" />
                <span>Link interested vehicle</span>
              </h4>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="cursor-pointer rounded-full p-1 text-ink-subtle transition-colors hover:bg-inset hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleLinkSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-subtle">
                  Select in-stock vehicle
                </label>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-subtle" />
                  <input
                    type="text"
                    placeholder="Search make, model, or reg no…"
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    className="h-9 w-full rounded-full border border-line bg-canvas pl-9 pr-3 text-xs text-ink placeholder:text-ink-subtle focus:border-ink/30 focus:outline-none"
                  />
                </div>

                {isLoadingCars ? (
                  <div className="flex items-center justify-center gap-2 py-8 text-xs text-ink-muted">
                    <Loader2 className="size-4 animate-spin text-accent" />
                    <span>Loading in-stock cars…</span>
                  </div>
                ) : unlinkedInStockCars.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-warning/30 bg-warning-light py-4 text-center text-xs text-warning">
                    No unlinked in-stock vehicles available.
                  </p>
                ) : filteredInStockCars.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-line bg-canvas py-4 text-center text-xs text-ink-muted">
                    No vehicles match &quot;{pickerSearch}&quot;.
                  </p>
                ) : (
                  <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                    {filteredInStockCars.map((car) => {
                      const isSelected = selectedCarId === car.id;
                      return (
                        <div
                          key={car.id}
                          onClick={() => setSelectedCarId(car.id)}
                          className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition-all ${
                            isSelected
                              ? "border-accent bg-accent-light text-ink"
                              : "border-line bg-canvas text-ink hover:border-ink/25"
                          }`}
                        >
                          <div className="min-w-0 space-y-0.5 pr-2">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-xs font-bold text-ink">
                                {car.year} {car.make} {car.model}
                              </span>
                              <span className="inline-flex shrink-0 items-center rounded-full border border-line bg-card px-2 py-0.5 font-mono text-[10px] text-ink-subtle">
                                {car.reg_number}
                              </span>
                            </div>
                            <p className="truncate font-mono text-[11px] text-ink-subtle tabular-nums">
                              {car.fuel_type || "Petrol"}
                              {car.km_driven
                                ? ` · ${car.km_driven.toLocaleString("en-IN")} km`
                                : ""}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span className="font-mono text-xs font-bold text-ink tabular-nums">
                              {formatAskingPrice(car.selling_price)}
                            </span>
                            <div
                              className={`flex size-4 items-center justify-center rounded-full border transition-colors ${
                                isSelected
                                  ? "border-accent bg-accent text-inverse"
                                  : "border-line bg-card"
                              }`}
                            >
                              {isSelected && (
                                <CheckCircle2 className="size-3" strokeWidth={3} />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={linkMutation.isPending || !selectedCarId}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover disabled:opacity-50"
                >
                  {linkMutation.isPending && (
                    <Loader2 className="size-3.5 animate-spin" />
                  )}
                  <span>Link vehicle</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Unlink Confirmation */}
      {confirmUnlinkCar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm space-y-4 rounded-2xl border border-line bg-elevated p-5 shadow-float">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h4 className="flex items-center gap-2 font-heading text-sm font-bold text-ink">
                <Trash2 className="size-4 text-danger" />
                <span>Remove vehicle</span>
              </h4>
              <button
                type="button"
                onClick={() => setConfirmUnlinkCar(null)}
                className="cursor-pointer rounded-full p-1 text-ink-subtle transition-colors hover:bg-inset hover:text-ink"
              >
                <X className="size-4" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-ink-muted">
              Remove{" "}
              <span className="font-semibold text-ink">
                {confirmUnlinkCar.year} {confirmUnlinkCar.make}{" "}
                {confirmUnlinkCar.model}
              </span>{" "}
              from this lead&apos;s interested vehicles?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmUnlinkCar(null)}
                className="cursor-pointer rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUnlinkConfirm}
                disabled={unlinkMutation.isPending}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-danger px-4 py-2 text-xs font-semibold text-inverse transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {unlinkMutation.isPending && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
