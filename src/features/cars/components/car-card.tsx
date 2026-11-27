/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { FileText, Wrench, Calendar, X, ArrowRight } from "lucide-react";
import type { Car } from "../api/cars-api";
import { CarThumbnail } from "./car-thumbnail";
import { DocCompletenessBadge } from "./doc-completeness-badge";
import { CAR_STATUS_CONFIG } from "../status-config";
import { Badge } from "@/src/components/ui/badge";

export function CarCard({ car }: { car: Car }) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!previewUrl) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewUrl(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [previewUrl]);

  const isInStock = car.status.toLowerCase() === "in_stock";
  const statusConfig = CAR_STATUS_CONFIG[car.status.toLowerCase()] || {
    label: car.status.replace("_", " "),
    variant: "neutral" as const,
    badge: "bg-inset text-ink-muted border-line",
  };

  const docsSummary = car.progress_summary?.documents;
  const refurbSummary = car.progress_summary?.refurbishment;

  const stockAddedDate = car.stock_added_at ? new Date(car.stock_added_at) : null;
  const formattedStockAddedDate = stockAddedDate
    ? stockAddedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  const holdingDays = stockAddedDate
    ? Math.max(
        0,
        Math.floor(
          (new Date().getTime() - stockAddedDate.getTime()) / (1000 * 60 * 60 * 24)
        )
      )
    : null;

  const formattedPurchaseDate =
    !isInStock && car.purchasing_at
      ? new Date(car.purchasing_at).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : null;

  const askingPriceNum = Number(car.selling_price || car.landing_price || 0);
  const formattedAskingPrice =
    askingPriceNum > 0 ? `₹${askingPriceNum.toLocaleString("en-IN")}` : null;

  return (
    <>
      <Link
        href={`/owner/cars/${car.id}/intake`}
        className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-canvas transition-all duration-200 hover:-translate-y-0.5 hover:border-line-focus hover:shadow-bento active:scale-[0.99] select-none"
      >
        {/* Thumbnail Header */}
        <div className="relative aspect-video w-full shrink-0 overflow-hidden border-b border-line bg-inset">
          <CarThumbnail
            carId={car.id}
            thumbnailUrl={car.thumbnail_url}
            onPreview={(url) => setPreviewUrl(url)}
          />
          {isInStock && holdingDays !== null && (
            <div className="absolute left-2.5 top-2.5 z-10 rounded-full bg-footer/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-footer-ink backdrop-blur-sm">
              {holdingDays === 0 ? "Added today" : `${holdingDays}d in stock`}
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="flex flex-1 flex-col justify-between space-y-4 p-4">
          <div className="space-y-3">
            {/* Title & Status */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                  {car.make}
                </p>
                <h3 className="mt-0.5 line-clamp-1 font-heading text-base font-extrabold tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">
                  {car.model}
                </h3>
              </div>

              <Badge
                variant={statusConfig.variant}
                className="mt-0.5 shrink-0 text-[10px]"
              >
                {statusConfig.label}
              </Badge>
            </div>

            {/* Specs Sub-line */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
              <span className="rounded-md border border-line bg-card px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-ink">
                {car.year}
              </span>
              <span className="font-mono text-[11px] tabular-nums">
                {car.km_driven?.toLocaleString("en-IN") ?? "0"} km
              </span>

              {(formattedStockAddedDate || formattedPurchaseDate) && (
                <>
                  <span aria-hidden="true" className="text-ink-subtle">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ink-subtle">
                    <Calendar className="size-3 shrink-0" />
                    {formattedStockAddedDate || formattedPurchaseDate}
                  </span>
                </>
              )}
            </div>

            {/* Docs & Refurb Progress */}
            {(docsSummary || refurbSummary) && (
              <div className="space-y-2 border-t border-line pt-2.5 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5 text-ink-muted">
                    <FileText className="size-3.5 shrink-0 text-ink-subtle" />
                    <span className="truncate">Documents</span>
                  </span>
                  <DocCompletenessBadge car={car} variant="inline" />
                </div>

                {refurbSummary && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-ink-muted">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <Wrench className="size-3.5 shrink-0 text-ink-subtle" />
                        <span className="truncate">Refurbishment</span>
                      </span>
                      <span className="font-mono text-[10px] font-semibold tabular-nums text-ink">
                        {refurbSummary.total_tasks === 0
                          ? "None"
                          : `${refurbSummary.completed_tasks}/${refurbSummary.total_tasks} (${refurbSummary.progress_percentage}%)`}
                      </span>
                    </div>

                    {refurbSummary.total_tasks > 0 && (
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-inset">
                        <div
                          className="h-full rounded-full bg-accent transition-all duration-300"
                          style={{ width: `${refurbSummary.progress_percentage}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Asking Price */}
            {formattedAskingPrice && (
              <div className="flex items-baseline justify-between border-t border-line pt-2.5">
                <span className="text-[11px] font-medium text-ink-muted">
                  Asking price
                </span>
                <span className="font-heading text-[15px] font-extrabold tracking-[-0.02em] tabular-nums text-ink">
                  {formattedAskingPrice}
                </span>
              </div>
            )}
          </div>

          {/* Footer: Reg Number + Open Cue */}
          <div className="flex items-center justify-between border-t border-line pt-2.5 text-[11px]">
            <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-subtle">
              {car.reg_number || "No reg. no."}
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink opacity-70 transition-all group-hover:translate-x-0.5 group-hover:opacity-100">
              <span>Open</span>
              <ArrowRight className="size-3.5" />
            </span>
          </div>
        </div>
      </Link>

      {/* Image Preview Modal */}
      {previewUrl &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setPreviewUrl(null)}
          >
            <div
              className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-line bg-elevated shadow-float"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-line bg-card px-5 py-4">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-subtle">
                    {car.make}
                  </p>
                  <h3 className="mt-0.5 font-heading text-base font-extrabold tracking-tight text-ink">
                    {car.model}
                  </h3>
                  <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                    {car.reg_number || "No reg. no."} · {car.year}
                  </p>
                  {car.specifications && (
                    <p className="mt-2 line-clamp-2 max-w-md border-t border-line pt-1.5 text-xs text-ink-subtle">
                      {car.specifications}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewUrl(null)}
                  className="cursor-pointer rounded-full border border-line bg-canvas p-1.5 text-ink-subtle transition-colors hover:border-line-focus hover:text-ink"
                  aria-label="Close preview"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="flex min-h-[300px] flex-1 items-center justify-center overflow-auto bg-inset p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt={`${car.make} ${car.model}`}
                  className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain shadow-bento"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
