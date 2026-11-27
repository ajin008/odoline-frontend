"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Share2,
  Car as CarIcon,
  ShieldCheck,
  FileText,
  Wrench,
  CheckCircle2,
  Clock,
  Loader2,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Camera,
  Gauge,
  Fuel,
  Calendar,
  Layers,
  Palette,
  Copy,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useCar } from "../hooks/use-car";
import { useCarPhotos } from "../hooks/use-car-photos";
import { useCarDocuments } from "../hooks/use-documents";
import { useRefurbishmentItems } from "../hooks/use-refurbishment";
import { formatIndianNumber } from "@/src/lib/formatters";
import { CarPhotoGallery } from "./car-photo-gallery";
import { CarShareModal } from "./car-share-modal";
import { DocumentsGrid } from "./documents-grid";
import { AuthenticatedImage } from "@/src/components/ui/authenticated-image";
import { endpoints } from "@/src/lib/endpoints";

export function StaffCarDetail({ carId }: { carId: string }) {
  const { data: car, isLoading: isCarLoading, isError } = useCar(carId);
  const { data: photos = [] } = useCarPhotos(carId);
  const { data: documents = [] } = useCarDocuments(carId);
  const { data: refurbItems = [] } = useRefurbishmentItems(carId);

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<
    "overview" | "photos" | "refurb" | "docs"
  >("overview");
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  if (isCarLoading) {
    return (
      <div className="flex flex-col items-center justify-center space-y-3 py-24 text-ink-muted">
        <Loader2 className="size-7 animate-spin text-accent" />
        <p className="text-xs font-medium">Loading vehicle details…</p>
      </div>
    );
  }

  if (isError || !car) {
    return (
      <div className="mx-auto my-12 max-w-md space-y-4 rounded-2xl border border-danger/25 bg-danger-light p-8 text-center">
        <AlertCircle className="mx-auto size-6 text-danger" />
        <p className="text-sm font-semibold text-ink">
          Could not load this vehicle.
        </p>
        <Link
          href="/staff/stock"
          className="inline-flex items-center justify-center rounded-full bg-cta px-4 py-2 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover"
        >
          Back to stock
        </Link>
      </div>
    );
  }

  const isBooked = Boolean(car.is_booked || car.status === "booked");

  const allPhotos =
    photos.length > 0
      ? photos
      : car.primary_photo_url || car.thumbnail_url
        ? [
            {
              id: "fallback",
              car_id: car.id,
              file_key: "",
              url: car.primary_photo_url || car.thumbnail_url!,
              is_primary: true,
              sort_order: 0,
              created_at: new Date().toISOString(),
            },
          ]
        : [];

  const currentPhoto = allPhotos.at(activePhotoIdx);
  const askingPriceDisplay = car.selling_price
    ? `₹${formatIndianNumber(Number(car.selling_price))}`
    : "Price on request";

  const completedRefurbCount = refurbItems.filter(
    (i) => i.status === "done"
  ).length;

  const handleCopySpecs = async () => {
    if (!car.specifications) return;
    try {
      await navigator.clipboard.writeText(car.specifications);
      toast.success("Specifications copied");
    } catch {
      toast.error("Failed to copy specifications");
    }
  };

  const handleCopyAccidentHistory = async () => {
    if (!car.accident_history) return;
    try {
      await navigator.clipboard.writeText(car.accident_history);
      toast.success("History copied");
    } catch {
      toast.error("Failed to copy history");
    }
  };

  const detailTabs = [
    {
      key: "overview" as const,
      label: "Overview & specs",
      icon: CarIcon,
    },
    {
      key: "photos" as const,
      label: `Photos (${photos.length})`,
      icon: Camera,
    },
    {
      key: "refurb" as const,
      label: `Workshop (${refurbItems.length})`,
      icon: Wrench,
    },
    {
      key: "docs" as const,
      label: `Documents (${documents.length})`,
      icon: FileText,
    },
  ];

  return (
    <div className="w-full space-y-6 pb-10 font-sans select-none">
      {/* Header & Share Action */}
      <div className="flex flex-col gap-4 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/staff/stock"
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-3.5" strokeWidth={2.25} />
              <span>Stock</span>
            </Link>
            <span className="text-xs text-ink-subtle">/</span>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
              {car.make}
            </span>
            {isBooked ? (
              <span className="rounded-full bg-highlight px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-ink">
                Booked
              </span>
            ) : (
              <span className="rounded-full bg-success-light px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-success">
                In stock
              </span>
            )}
          </div>

          <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
            {car.model}{" "}
            <span className="font-sans text-base font-normal text-ink-subtle tabular-nums">
              ({car.year})
            </span>
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setIsShareModalOpen(true)}
          className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-cta px-4 py-2.5 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] sm:w-auto"
        >
          <Share2 className="size-3.5" strokeWidth={2} />
          <span>Share vehicle details</span>
        </button>
      </div>

      {/* 2-Column Hero: Photos + Asking Price & Specs */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Photo Showcase (7 Cols) */}
        <div className="space-y-3 lg:col-span-7">
          <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl border border-line bg-inset">
            {currentPhoto ? (
              <AuthenticatedImage
                src={
                  currentPhoto.id !== "fallback"
                    ? endpoints.cars.photoFile(carId, currentPhoto.id)
                    : currentPhoto.url
                }
                alt={`${car.make} ${car.model}`}
                className="size-full object-cover transition-transform duration-300"
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center text-ink-subtle">
                <ImageIcon className="mb-1.5 size-10 opacity-40" strokeWidth={1.5} />
                <span className="text-xs font-medium">No showroom photos uploaded</span>
              </div>
            )}

            {allPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIdx((prev) =>
                      prev === 0 ? allPhotos.length - 1 : prev - 1
                    )
                  }
                  className="absolute left-3 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-footer/75 text-footer-ink backdrop-blur-md transition-colors hover:bg-footer"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="size-4" strokeWidth={2.25} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIdx((prev) =>
                      prev === allPhotos.length - 1 ? 0 : prev + 1
                    )
                  }
                  className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-footer/75 text-footer-ink backdrop-blur-md transition-colors hover:bg-footer"
                  aria-label="Next photo"
                >
                  <ChevronRight className="size-4" strokeWidth={2.25} />
                </button>
              </>
            )}

            <span className="absolute left-3 top-3 rounded-full bg-footer/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-footer-ink backdrop-blur-md">
              {car.reg_number || "NO-REG"}
            </span>

            {allPhotos.length > 0 && (
              <span className="absolute bottom-3 right-3 rounded-full bg-footer/85 px-2.5 py-1 font-mono text-[10px] font-semibold text-footer-ink tabular-nums backdrop-blur-md">
                {activePhotoIdx + 1} / {allPhotos.length}
              </span>
            )}
          </div>

          {/* Thumbnails */}
          {allPhotos.length > 1 && (
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
              {allPhotos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border transition-all ${
                    idx === activePhotoIdx
                      ? "border-accent ring-2 ring-accent/25"
                      : "border-line opacity-65 hover:opacity-100"
                  }`}
                >
                  <AuthenticatedImage
                    src={
                      photo.id !== "fallback"
                        ? endpoints.cars.photoFile(carId, photo.id)
                        : photo.url
                    }
                    alt="Thumbnail"
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Official Asking Price & Specs (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="space-y-5 rounded-2xl border border-line bg-canvas p-5">
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                Official asking price
              </span>
              <div className="mt-1 font-heading text-3xl font-extrabold tracking-tight text-ink tabular-nums sm:text-4xl">
                {askingPriceDisplay}
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Asking price for customer quotes and negotiations.
              </p>
            </div>

            <div className="space-y-3 border-t border-line pt-4">
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                Key specifications
              </span>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2.5 rounded-xl border border-line bg-card p-3">
                  <Gauge className="size-4 shrink-0 text-ink-subtle" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink-subtle">
                      Distance
                    </span>
                    <p className="truncate text-xs font-semibold text-ink tabular-nums">
                      {car.km_driven !== null
                        ? `${formatIndianNumber(car.km_driven)} km`
                        : "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-line bg-card p-3">
                  <Fuel className="size-4 shrink-0 text-ink-subtle" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink-subtle">
                      Fuel
                    </span>
                    <p className="truncate text-xs font-semibold capitalize text-ink">
                      {car.fuel_type || "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-line bg-card p-3">
                  <Layers className="size-4 shrink-0 text-ink-subtle" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink-subtle">
                      Transmission
                    </span>
                    <p className="truncate text-xs font-semibold capitalize text-ink">
                      {car.transmission || "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-line bg-card p-3">
                  <Palette className="size-4 shrink-0 text-ink-subtle" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink-subtle">
                      Color
                    </span>
                    <p className="truncate text-xs font-semibold text-ink">
                      {car.color || "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-line bg-card p-3">
                  <Calendar className="size-4 shrink-0 text-ink-subtle" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink-subtle">
                      Year
                    </span>
                    <p className="truncate text-xs font-semibold text-ink tabular-nums">
                      {car.year || "—"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-xl border border-line bg-card p-3">
                  <Clock className="size-4 shrink-0 text-accent" strokeWidth={1.75} />
                  <div className="min-w-0">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink-subtle">
                      Stock age
                    </span>
                    <p className="truncate text-xs font-semibold text-accent tabular-nums">
                      {car.days_in_stock ?? 0} days
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Segmented Subtabs */}
      <div className="no-scrollbar flex w-full items-center gap-1 overflow-x-auto rounded-full border border-line bg-canvas p-1 sm:w-fit">
        {detailTabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={[
                "inline-flex flex-1 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:flex-initial",
                isActive
                  ? "bg-cta text-cta-ink shadow-bento"
                  : "text-ink-muted hover:text-ink",
              ].join(" ")}
            >
              <Icon className="size-3.5 shrink-0" strokeWidth={isActive ? 2.25 : 1.75} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview & Specs */}
      {activeTab === "overview" && (
        <div className="space-y-4">
          {car.specifications ? (
            <div className="space-y-3 rounded-2xl border border-line bg-canvas p-5">
              <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-accent" strokeWidth={2} />
                  <h3 className="font-heading text-sm font-bold text-ink">
                    Specifications &amp; key features
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={handleCopySpecs}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink active:scale-95"
                >
                  <Copy className="size-3" />
                  <span>Copy</span>
                </button>
              </div>
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-ink-muted">
                {car.specifications}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-canvas p-8 text-center text-xs text-ink-muted">
              No detailed specifications added for this vehicle yet.
            </div>
          )}

          {car.accident_history && (
            <div className="space-y-3 rounded-2xl border border-line bg-canvas p-5">
              <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-accent" strokeWidth={2} />
                  <h3 className="font-heading text-sm font-bold text-ink">
                    Accident &amp; replacement history
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={handleCopyAccidentHistory}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-ink-muted transition-colors hover:bg-inset hover:text-ink active:scale-95"
                >
                  <Copy className="size-3" />
                  <span>Copy</span>
                </button>
              </div>
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-ink-muted">
                {car.accident_history}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Photos */}
      {activeTab === "photos" && <CarPhotoGallery carId={car.id} />}

      {/* Tab 3: Workshop Tasks (Staff-Safe — No Costs) */}
      {activeTab === "refurb" && (
        <div className="space-y-4 rounded-2xl border border-line bg-canvas p-5">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <h3 className="font-heading text-sm font-bold text-ink">
                Workshop &amp; refurbishment tasks
              </h3>
              <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                {completedRefurbCount} of {refurbItems.length} tasks completed
              </p>
            </div>
          </div>

          {refurbItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-ink-muted">
              No workshop tasks recorded for this vehicle.
            </div>
          ) : (
            <div className="divide-y divide-line rounded-xl border border-line bg-card">
              {refurbItems.map((item) => {
                const isDone = item.status === "done";
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {isDone ? (
                        <CheckCircle2
                          className="size-4 shrink-0 text-success"
                          strokeWidth={2.25}
                        />
                      ) : (
                        <Clock
                          className="size-4 shrink-0 text-warning"
                          strokeWidth={2.25}
                        />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">
                          {item.item_name}
                        </p>
                        <p className="text-[11px] capitalize text-ink-subtle">
                          {item.item_type}
                        </p>
                      </div>
                    </div>

                    <span
                      className={[
                        "shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em]",
                        isDone
                          ? "bg-success-light text-success"
                          : "bg-warning-light text-warning",
                      ].join(" ")}
                    >
                      {isDone ? "Completed" : "In progress"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Documents */}
      {activeTab === "docs" && <DocumentsGrid carId={car.id} />}

      {/* Share Modal */}
      <CarShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        car={car}
        photos={photos}
      />
    </div>
  );
}
