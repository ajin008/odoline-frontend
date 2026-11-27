"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Car as CarIcon,
  Gauge,
  Fuel,
  ShieldCheck,
  BookmarkCheck,
  ChevronRight,
  Clock,
  Tag,
} from "lucide-react";
import type { Car } from "../api/cars-api";
import { formatIndianNumber } from "@/src/lib/formatters";

function formatDateIST(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export function StaffCarCard({ car }: { car: Car }) {
  const [nowMs] = useState(() => Date.now());

  const isBooked = Boolean(car.is_booked || car.status === "booked");
  const photoUrl = car.primary_photo_url || car.thumbnail_url;
  const priceDisplay = car.selling_price
    ? `₹${formatIndianNumber(Number(car.selling_price))}`
    : "Price on request";

  const daysInStock = (() => {
    if (car.days_in_stock != null) return car.days_in_stock;
    const dateStr = car.stock_added_at || car.created_at;
    if (!dateStr) return 0;
    const pastMs = new Date(dateStr).getTime();
    if (Number.isNaN(pastMs)) return 0;
    return Math.max(0, Math.floor((nowMs - pastMs) / (1000 * 60 * 60 * 24)));
  })();

  const bookedDateFormatted = car.booked_at
    ? formatDateIST(car.booked_at)
    : null;

  return (
    <Link
      href={`/staff/stock/${car.id}`}
      className={[
        "group flex flex-col overflow-hidden rounded-2xl border bg-canvas transition-all duration-200 active:scale-[0.99] select-none",
        isBooked
          ? "border-line/80 opacity-85 hover:border-ink/25"
          : "border-line hover:border-ink/25",
      ].join(" ")}
    >
      {/* Thumbnail */}
      <div
        className={`relative aspect-16/10 w-full overflow-hidden bg-inset ${
          isBooked ? "grayscale-[20%]" : ""
        }`}
      >
        {photoUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={photoUrl}
            alt={`${car.make} ${car.model}`}
            className={`size-full object-cover transition-transform duration-300 ${
              isBooked ? "" : "group-hover:scale-105"
            }`}
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center text-ink-subtle">
            <CarIcon className="mb-1 size-9 opacity-40" strokeWidth={1.5} />
            <span className="text-[11px] font-medium">No photo</span>
          </div>
        )}

        {/* Reg Number Pill */}
        <span className="absolute left-2.5 top-2.5 rounded-full bg-footer/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-footer-ink backdrop-blur-md">
          {car.reg_number || "NO-REG"}
        </span>

        {/* Status Pill */}
        {isBooked ? (
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-highlight px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-ink shadow-bento">
            <BookmarkCheck className="size-3" strokeWidth={2.25} />
            <span>Booked</span>
          </span>
        ) : (
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-success px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-inverse shadow-bento">
            <ShieldCheck className="size-3" strokeWidth={2.25} />
            <span>In stock</span>
          </span>
        )}

        {/* Stock Age / Booking Ref */}
        <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-footer/85 px-2.5 py-0.5 font-mono text-[10px] font-medium text-footer-ink tabular-nums backdrop-blur-md">
          {isBooked ? (
            <>
              <Tag className="size-2.5 opacity-80" />
              <span>
                {car.booking_number ? `#${car.booking_number}` : "Booked"}
                {bookedDateFormatted ? ` · ${bookedDateFormatted}` : ""}
              </span>
            </>
          ) : (
            <>
              <Clock className="size-2.5 opacity-80" />
              <span>{daysInStock}d in stock</span>
            </>
          )}
        </span>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between space-y-3.5 p-4">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            {car.make}
          </p>
          <h3
            className={`mt-0.5 font-heading text-sm font-bold leading-snug transition-colors ${
              isBooked ? "text-ink-muted" : "text-ink group-hover:text-accent"
            }`}
          >
            {car.model}{" "}
            <span className="font-sans text-xs font-normal text-ink-subtle tabular-nums">
              ({car.year})
            </span>
          </h3>
        </div>

        {/* Spec Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {car.km_driven !== null && (
            <span className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-0.5 text-[11px] font-medium text-ink-muted tabular-nums">
              <Gauge className="size-3 shrink-0 text-ink-subtle" />
              <span>{formatIndianNumber(car.km_driven)} km</span>
            </span>
          )}

          {car.fuel_type && (
            <span className="inline-flex items-center gap-1 rounded-full border border-line bg-card px-2.5 py-0.5 text-[11px] font-medium capitalize text-ink-muted">
              <Fuel className="size-3 shrink-0 text-ink-subtle" />
              <span>{car.fuel_type}</span>
            </span>
          )}
        </div>

        {/* Price & Arrow Footer */}
        <div className="flex items-center justify-between border-t border-line pt-3">
          <div>
            <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-ink-subtle">
              Asking price
            </span>
            <span
              className={`font-heading text-base font-extrabold tabular-nums ${
                isBooked ? "text-ink-muted" : "text-ink"
              }`}
            >
              {priceDisplay}
            </span>
          </div>

          <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line bg-card text-ink-muted transition-all group-hover:translate-x-0.5 group-hover:border-ink/25 group-hover:text-ink">
            <ChevronRight className="size-3.5" strokeWidth={2.25} />
          </span>
        </div>
      </div>
    </Link>
  );
}
