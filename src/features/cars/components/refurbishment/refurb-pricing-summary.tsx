/* eslint-disable react-hooks/set-state-in-effect */
// File: src/features/cars/components/refurbishment/refurb-pricing-summary.tsx
"use client";

import { useState, useEffect } from "react";
import { formatCurrency } from "../../utils/refurbishment-helpers";
import { useUpdateCarMargin } from "../../hooks/use-car";
import { useMe } from "@/src/features/auth/hooks/use-me";
import { Loader2, ReceiptIndianRupee } from "lucide-react";
import { formatCompactAmount } from "@/src/lib/formatters";

interface RefurbPricingSummaryProps {
  carId: string;
  purchaseNum: number;
  refurbNum: number;
  landingNum: number;
  initialMargin: number;
  sellingNum: number;
}

export function RefurbPricingSummary({
  carId,
  purchaseNum,
  refurbNum,
  landingNum,
  initialMargin,
}: RefurbPricingSummaryProps) {
  const { data: user } = useMe();
  const isOwner = !user || user.role === "owner";

  const [marginInput, setMarginInput] = useState(
    initialMargin ? String(initialMargin) : ""
  );
  const updateMarginMutation = useUpdateCarMargin(carId);

  useEffect(() => {
    setMarginInput(initialMargin ? String(initialMargin) : "");
  }, [initialMargin]);

  const handleSave = () => {
    const numericVal = Number(marginInput);
    if (!isNaN(numericVal)) {
      updateMarginMutation.mutate(marginInput);
    }
  };

  const currentMargin = Math.max(0, Number(marginInput) || 0);
  const liveSellingPrice = landingNum + currentMargin;
  const inputCompactBadge = formatCompactAmount(marginInput);
  const isDirty =
    marginInput.trim() !== "" && Number(marginInput) !== initialMargin;

  // Percentage calculations for the right-hand breakdown
  const marginPctOnLanding =
    landingNum > 0 ? (currentMargin / landingNum) * 100 : 0;

  const purchaseShare =
    liveSellingPrice > 0 ? Math.round((purchaseNum / liveSellingPrice) * 100) : 0;
  const refurbShare =
    liveSellingPrice > 0 ? Math.round((refurbNum / liveSellingPrice) * 100) : 0;
  const marginShare =
    liveSellingPrice > 0
      ? Math.max(0, 100 - purchaseShare - refurbShare)
      : 0;

  return (
    <section
      aria-label="Price summary"
      className="overflow-hidden rounded-2xl border border-line bg-card font-sans select-none"
    >
      {/* Top Header */}
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-line bg-canvas text-ink-muted">
          <ReceiptIndianRupee className="size-4.5" strokeWidth={1.75} />
        </span>
        <div>
          <h2 className="font-heading text-[15px] font-bold tracking-tight text-ink">
            Price summary
          </h2>
          <p className="text-xs text-ink-muted">
            How this car&apos;s selling price is worked out.
          </p>
        </div>
      </div>

      {/* 2-Column Body: Ledger Rows (Left) + Target Selling Price & Breakdown (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Ledger */}
        <div className="divide-y divide-line px-5 lg:col-span-8">
          {/* 1. Purchase price */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink">Purchase price</div>
              <div className="text-xs text-ink-subtle">
                What the showroom paid the seller
              </div>
            </div>
            <div className="shrink-0 font-mono text-sm font-semibold tabular-nums text-ink">
              ₹{formatCurrency(purchaseNum)}
            </div>
          </div>

          {/* 2. Refurbishment */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink">Refurbishment</div>
              <div className="text-xs text-ink-subtle">
                Total of the workshop tasks above
              </div>
            </div>
            <div className="shrink-0 font-mono text-sm font-medium tabular-nums text-ink">
              + ₹{formatCurrency(refurbNum)}
            </div>
          </div>

          {/* 3. Landing cost */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-ink">Landing cost</div>
              <div className="text-xs text-ink-subtle">
                Purchase + refurbishment
              </div>
            </div>
            <div className="shrink-0 font-mono text-sm font-bold tabular-nums text-ink">
              ₹{formatCurrency(landingNum)}
            </div>
          </div>

          {/* 4. Profit margin (Inline Editable) */}
          <div className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <label
                htmlFor="set-profit-margin-input"
                className="block cursor-pointer text-sm font-semibold text-ink"
              >
                Profit margin
              </label>
              <div className="text-xs text-ink-subtle">
                Set what you want to earn on this car
              </div>
            </div>

            {isOwner ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSave();
                }}
                className="flex items-center gap-2 sm:shrink-0"
              >
                <div className="relative flex-1 sm:w-44">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-ink-muted">
                    ₹
                  </span>
                  <input
                    id="set-profit-margin-input"
                    type="number"
                    placeholder="50000"
                    value={marginInput}
                    onChange={(e) => setMarginInput(e.target.value)}
                    className={`h-10 w-full rounded-xl border border-line bg-canvas pl-7 font-mono text-sm font-semibold text-ink transition-colors focus:border-accent focus:bg-card focus:outline-none focus:ring-4 focus:ring-accent-light ${
                      inputCompactBadge ? "pr-14" : "pr-3"
                    }`}
                  />
                  {inputCompactBadge && (
                    <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] font-medium text-ink-subtle">
                      {inputCompactBadge}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={updateMarginMutation.isPending || !isDirty}
                  className={[
                    "inline-flex h-10 shrink-0 items-center justify-center rounded-xl px-4 text-xs font-semibold transition-all",
                    isDirty
                      ? "cursor-pointer bg-cta text-cta-ink shadow-bento hover:bg-cta-hover active:scale-[0.98]"
                      : "cursor-not-allowed bg-inset text-ink-subtle",
                  ].join(" ")}
                >
                  {updateMarginMutation.isPending ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    "Save"
                  )}
                </button>
              </form>
            ) : (
              <div className="shrink-0 font-mono text-sm font-semibold tabular-nums text-ink">
                ₹{formatCurrency(currentMargin)}
              </div>
            )}
          </div>

          {/* 5. Selling price */}
          <div className="flex items-center justify-between gap-4 py-4">
            <div className="text-sm font-bold text-ink">Selling price</div>
            <div className="shrink-0 font-heading text-lg font-extrabold tracking-tight tabular-nums text-ink">
              ₹{formatCurrency(liveSellingPrice)}
            </div>
          </div>
        </div>

        {/* Right Summary & Composition Panel */}
        <div className="flex flex-col justify-between gap-5 border-t border-line bg-canvas/70 p-5 lg:col-span-4 lg:border-l lg:border-t-0">
          <div>
            <div className="text-xs font-medium text-ink-muted">
              Target selling price
            </div>
            <div className="mt-1.5 font-heading text-3xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink">
              ₹{formatCurrency(liveSellingPrice)}
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs">
              <span className="rounded-full bg-success-light px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-success">
                {marginPctOnLanding.toFixed(1)}% margin
              </span>
              <span className="text-ink-subtle">on landing cost</span>
            </div>
          </div>

          <div className="space-y-3.5">
            {/* Stacked Composition Bar */}
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-inset">
              {purchaseShare > 0 && (
                <div
                  className="h-full bg-ink transition-all duration-300"
                  style={{ width: `${purchaseShare}%` }}
                />
              )}
              {refurbShare > 0 && (
                <div
                  className="h-full bg-success transition-all duration-300"
                  style={{ width: `${refurbShare}%` }}
                />
              )}
              {marginShare > 0 && (
                <div
                  className="h-full bg-lime transition-all duration-300"
                  style={{ width: `${marginShare}%` }}
                />
              )}
            </div>

            {/* 3-Row Legend */}
            <ul className="space-y-2 text-xs">
              <li className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-ink-muted">
                  <span className="size-2 shrink-0 rounded-full bg-ink" />
                  <span>Purchase</span>
                </span>
                <span className="flex items-center gap-2 font-mono tabular-nums">
                  <span className="font-semibold text-ink">
                    ₹{formatCurrency(purchaseNum)}
                  </span>
                  <span className="w-8 text-right text-[11px] text-ink-subtle">
                    {purchaseShare}%
                  </span>
                </span>
              </li>

              <li className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-ink-muted">
                  <span className="size-2 shrink-0 rounded-full bg-success" />
                  <span>Refurbishment</span>
                </span>
                <span className="flex items-center gap-2 font-mono tabular-nums">
                  <span className="font-semibold text-ink">
                    ₹{formatCurrency(refurbNum)}
                  </span>
                  <span className="w-8 text-right text-[11px] text-ink-subtle">
                    {refurbShare}%
                  </span>
                </span>
              </li>

              <li className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-ink-muted">
                  <span className="size-2 shrink-0 rounded-full bg-lime" />
                  <span>Margin</span>
                </span>
                <span className="flex items-center gap-2 font-mono tabular-nums">
                  <span className="font-semibold text-ink">
                    ₹{formatCurrency(currentMargin)}
                  </span>
                  <span className="w-8 text-right text-[11px] text-ink-subtle">
                    {marginShare}%
                  </span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
