"use client";

import { useState } from "react";
import { ArrowLeft, Lock, Trash2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useCar } from "../hooks/use-car";
import { useDeleteCar } from "../hooks/use-delete-car";
import { VehicleSellerForm } from "./vehicle-seller-form";
import { DocumentsGrid } from "./documents-grid";
import { useCarDocuments } from "../hooks/use-documents";
import { DOCUMENT_CONFIGS, GroupedDocType } from "../type/document-types";
import { RefurbishmentTab } from "./refurbishment-tab";
import { CarPhotoGallery } from "./car-photo-gallery";
import { useCarPhotos } from "../hooks/use-car-photos";
import { ConfirmModal } from "@/src/components/ui/confirm-modal";
import { CarSubtabSkeleton } from "./car-subtab-skeleton";

const DELETABLE_STATUSES = [
  "draft",
  "purchasing",
  "in_refurbishment",
  "refurb_complete",
];

const TABS = [
  { key: "vehicle", label: "Vehicle & seller" },
  { key: "documents", label: "Documents" },
  { key: "photos", label: "Photos" },
  { key: "refurbishment", label: "Refurbishment" },
] as const;

export function IntakeShell({ carId }: { carId: string }) {
  const { data: car, isLoading: isCarLoading, isError } = useCar(carId);
  const deleteCarMutation = useDeleteCar();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: documents = [] } = useCarDocuments(carId);
  const { data: photos = [] } = useCarPhotos(carId);

  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("vehicle");

  const uploadedTypes = new Set(
    (documents as GroupedDocType[]).map(
      (d) =>
        d.doc_type ||
        (d as unknown as { document_type?: string }).document_type
    )
  );
  const pendingDocsCount =
    typeof car?.pending_docs_count === "number"
      ? car.pending_docs_count
      : DOCUMENT_CONFIGS.filter(
          (cfg) => !cfg.optional && !uploadedTypes.has(cfg.type)
        ).length;

  const isDocsComplete = car?.progress_summary?.documents
    ? car.progress_summary.documents.hard_docs_complete !== false &&
      car.progress_summary.documents.is_complete !== false
    : DOCUMENT_CONFIGS.filter(
        (cfg) => cfg.isHardDoc && !uploadedTypes.has(cfg.type)
      ).length === 0;

  const isDeletable =
    car?.status && DELETABLE_STATUSES.includes(car.status.toLowerCase());

  if (isCarLoading) {
    return <CarSubtabSkeleton />;
  }

  if (isError || !car) {
    return (
      <div className="mx-auto my-8 max-w-md space-y-3 rounded-2xl border border-line bg-canvas p-8 text-center">
        <p className="font-heading text-base font-bold text-ink">
          Car not found
        </p>
        <p className="text-xs text-ink-muted">
          This car record couldn&apos;t be loaded or may have been removed.
        </p>
        <Link
          href="/owner/inventory"
          className="mt-2 inline-flex items-center justify-center rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover"
        >
          Back to inventory
        </Link>
      </div>
    );
  }

  const normalizedStatus = car.status.toLowerCase();
  const statusPillClass =
    normalizedStatus === "in_stock"
      ? "bg-success-light text-success"
      : normalizedStatus === "booked"
        ? "bg-highlight-light text-ink"
        : normalizedStatus === "purchasing" || normalizedStatus === "in_refurbishment"
          ? "bg-warning-light text-warning"
          : "bg-accent-light text-accent";

  const handleTabClick = (targetTab: (typeof TABS)[number]["key"]) => {
    if (targetTab === "refurbishment" && !isDocsComplete) {
      toast.error(
        "Please upload mandatory documents before opening Refurbishment."
      );
      return;
    }
    setTab(targetTab);
  };

  return (
    <div className="space-y-5 font-sans select-none">
      {/* Top Row: Back Link & Delete Action */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/owner/inventory"
          className="group inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to inventory</span>
        </Link>

        {isDeletable && (
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            disabled={deleteCarMutation.isPending}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-danger-light text-danger transition-colors hover:bg-danger hover:text-inverse disabled:opacity-50"
            title="Remove car"
            aria-label="Remove car"
          >
            <Trash2 className="size-4" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Car Profile Header Card */}
      <div className="rounded-2xl border border-line bg-canvas p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
              {car.make}
            </p>
            <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
              {car.model}
            </h1>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs text-ink-muted">
              <span className="rounded-md border border-line bg-card px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-ink">
                {car.reg_number || "No reg. no."}
              </span>
              <span aria-hidden="true" className="text-ink-subtle">
                ·
              </span>
              <span className="font-mono text-xs tabular-nums">{car.year}</span>
              {car.purchase_amount && (
                <>
                  <span aria-hidden="true" className="text-ink-subtle">
                    ·
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-ink">
                    Purchase ₹{Number(car.purchase_amount).toLocaleString("en-IN")}
                  </span>
                </>
              )}
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${statusPillClass}`}
          >
            {car.status.replace(/_/g, " ")}
          </span>
        </div>
      </div>

      {/* Intake Steps Segmented Pill Bar */}
      <div className="no-scrollbar flex w-full shrink-0 items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
        {TABS.map((t) => {
          const isLocked = t.key === "refurbishment" && !isDocsComplete;
          const isActive = tab === t.key;

          return (
            <button
              key={t.key}
              type="button"
              onClick={() => handleTabClick(t.key)}
              className={[
                "flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all sm:flex-initial sm:px-4",
                isActive
                  ? "bg-cta text-cta-ink shadow-bento cursor-pointer"
                  : isLocked
                    ? "cursor-not-allowed text-ink-subtle opacity-60"
                    : "cursor-pointer text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              <span>{t.label}</span>
              {isLocked && <Lock className="size-3 text-warning" />}
              {t.key === "documents" && pendingDocsCount > 0 && (
                <span
                  className={[
                    "inline-flex items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none tabular-nums",
                    isActive
                      ? "bg-cta-ink/15 text-cta-ink"
                      : "bg-danger-light text-danger",
                  ].join(" ")}
                >
                  {pendingDocsCount}
                </span>
              )}
              {t.key === "photos" && photos.length > 0 && (
                <span
                  className={[
                    "inline-flex items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none tabular-nums",
                    isActive
                      ? "bg-cta-ink/15 text-cta-ink"
                      : "bg-accent-light text-accent",
                  ].join(" ")}
                >
                  {photos.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Stage Panel */}
      <div>
        {tab === "vehicle" && <VehicleSellerForm car={car} />}
        {tab === "documents" && <DocumentsGrid carId={car.id} />}
        {tab === "photos" && <CarPhotoGallery carId={car.id} isOwner={true} />}
        {tab === "refurbishment" && <RefurbishmentTab carId={car.id} />}
      </div>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => deleteCarMutation.mutate(car.id)}
        isLoading={deleteCarMutation.isPending}
        title="Remove car record"
        description={`Are you sure you want to remove ${car.make} ${car.model} (${car.reg_number || "No reg. no."})? This will permanently delete the vehicle and its records.`}
        confirmText="Remove car"
        cancelText="Cancel"
        variant="danger"
        icon={<Trash2 className="size-5 text-danger" strokeWidth={2} />}
      />
    </div>
  );
}
