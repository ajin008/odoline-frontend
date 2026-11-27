// File: src/features/cars/components/refurbishment-tab.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  ArrowRight,
  PackageCheck,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useRefurbishmentItems } from "../hooks/use-refurbishment";
import { useCar, useAddToCartStock } from "../hooks/use-car";
import { useCarDocuments } from "../hooks/use-documents";
import { DOCUMENT_CONFIGS, GroupedDocType } from "../type/document-types";
import { calculateRefurbTotals } from "../utils/refurbishment-helpers";
import { RefurbPricingSummary } from "./refurbishment/refurb-pricing-summary";
import { AddRefurbItemForm } from "./refurbishment/add-refurb-item-form";
import { RefurbTaskList } from "./refurbishment/refurb-task-list";
import { BillPreviewModal } from "./refurbishment/bill-preview-modal";
import { StockSuccessModal } from "./stock-success-modal";

interface RefurbishmentTabProps {
  carId: string;
  isWizardMode?: boolean;
}

export function RefurbishmentTab({
  carId,
  isWizardMode = false,
}: RefurbishmentTabProps) {
  const router = useRouter();
  const { data: car, isLoading: isCarLoading } = useCar(carId);
  const { data: items = [], isLoading: isItemsLoading } =
    useRefurbishmentItems(carId);
  const { data: documents = [], isLoading: isDocsLoading } =
    useCarDocuments(carId);

  const addToStockMutation = useAddToCartStock(carId);
  const [billPreviewUrl, setBillPreviewUrl] = useState<string | null>(null);

  const stats = calculateRefurbTotals(items);

  const purchaseNum = Number(car?.purchase_amount || 0);
  const refurbNum = stats.totalCost || Number(car?.refurb_total || 0);
  const landingNum = purchaseNum + refurbNum;
  const marginNum = Number(car?.margin || 0);
  const sellingNum = landingNum + marginNum;

  const doneCount = items.filter((item) => item.status === "done").length;

  const isAlreadyInStock = car?.status === "in_stock";

  const uploadedDocTypes = new Set(
    (documents as GroupedDocType[]).map(
      (doc) =>
        doc.doc_type ||
        (doc as unknown as { document_type?: string }).document_type
    )
  );
  const missingHardDocs = DOCUMENT_CONFIGS.filter(
    (cfg) => cfg.isHardDoc && !uploadedDocTypes.has(cfg.type)
  );
  const isMissingHardDocs = missingHardDocs.length > 0;

  const hasPendingRefurbTasks =
    items.length > 0 && items.some((item) => item.status !== "done");

  if (isCarLoading || isItemsLoading || isDocsLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-line bg-canvas">
        <Loader2 className="size-6 animate-spin text-ink-muted" />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-5 font-sans select-none">
        {/* 1. Workshop Tasks Card */}
        <section className="space-y-4 rounded-2xl border border-line bg-canvas p-4 sm:p-5">
          {/* Header: Title + count pill on left, progress rail + "X of Y done" on right */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading text-[15px] font-bold tracking-tight text-ink">
                  Workshop tasks
                </h2>
                <span className="rounded-full bg-card border border-line px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-ink-muted">
                  {items.length}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">
                Mark each task done before adding the car to stock.
              </p>
            </div>

            {items.length > 0 && (
              <div className="flex items-center gap-3 self-start sm:self-auto">
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-inset">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-500"
                    style={{ width: `${stats.progressPercentage}%` }}
                  />
                </div>
                <span className="text-xs text-ink-muted">
                  <strong className="font-mono font-bold text-ink">
                    {doneCount}
                  </strong>{" "}
                  of {items.length} done
                </span>
              </div>
            )}
          </div>

          <AddRefurbItemForm carId={carId} />

          <RefurbTaskList
            carId={carId}
            items={items}
            progressPercentage={stats.progressPercentage}
            onViewBill={setBillPreviewUrl}
          />
        </section>

        {/* 2. Price Summary Card */}
        <RefurbPricingSummary
          carId={carId}
          purchaseNum={purchaseNum}
          refurbNum={refurbNum}
          landingNum={landingNum}
          initialMargin={marginNum}
          sellingNum={sellingNum}
        />

        {/* 3. Readiness Notices & Move to Stock Footer */}
        <section className="space-y-3 rounded-2xl border border-line bg-canvas p-4 sm:px-5">
          {(isMissingHardDocs || hasPendingRefurbTasks) && !isAlreadyInStock && (
            <div className="flex flex-col gap-1.5 rounded-xl bg-warning-light p-3.5 text-xs text-warning">
              {isMissingHardDocs && (
                <div className="flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>
                    Mandatory document(s) missing:{" "}
                    <strong className="font-semibold">
                      {missingHardDocs.map((d) => d.label).join(" & ")}
                    </strong>
                  </span>
                </div>
              )}
              {hasPendingRefurbTasks && (
                <div className="flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>
                    Mark all workshop tasks as done before moving this car to stock.
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <div className="text-center text-xs text-ink-muted sm:text-left">
              {isAlreadyInStock ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-success">
                  <CheckCircle2 className="size-4" />
                  Live in showroom stock
                </span>
              ) : (
                <span>
                  Review the selling price above, then move this car to live stock.
                </span>
              )}
            </div>

            <div className="flex w-full flex-col items-center gap-2 sm:w-auto sm:flex-row-reverse">
              <button
                type="button"
                disabled={
                  addToStockMutation.isPending ||
                  isAlreadyInStock ||
                  isMissingHardDocs ||
                  hasPendingRefurbTasks
                }
                onClick={() => addToStockMutation.mutate()}
                className="group inline-flex h-10 w-full min-w-40 cursor-pointer items-center justify-center gap-2 rounded-full bg-cta px-5 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-[13px]"
              >
                {addToStockMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : isAlreadyInStock ? (
                  <>
                    <PackageCheck className="size-4" strokeWidth={2} />
                    <span>In stock</span>
                  </>
                ) : (
                  <>
                    <span>
                      {isWizardMode ? "Complete & add to stock" : "Add to stock"}
                    </span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => router.push("/owner/inventory")}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full border border-line bg-card px-4 text-xs font-semibold text-ink-muted transition-colors hover:border-line-focus hover:text-ink sm:w-auto"
              >
                Leave for now
              </button>
            </div>
          </div>
        </section>
      </div>

      <BillPreviewModal
        billPreviewUrl={billPreviewUrl}
        onClose={() => setBillPreviewUrl(null)}
      />

      <StockSuccessModal
        isOpen={addToStockMutation.isSuccess}
        redirectPath="/owner/inventory?tab=in_stock"
      />
    </>
  );
}
