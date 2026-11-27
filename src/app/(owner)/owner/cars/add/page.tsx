// app/(owner)/owner/cars/add/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { VehicleSellerForm } from "@/src/features/cars/components/vehicle-seller-form";

export default function OnboardPage() {
  const router = useRouter();

  return (
    <div className="w-full space-y-5 font-sans select-none">
      <div className="space-y-3 border-b border-line pb-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="group inline-flex cursor-pointer items-center gap-1.5 rounded-lg text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Back</span>
        </button>

        <div>
          <h1 className="font-heading text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl">
            Add car to stock
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted">
            Start with vehicle specifications, purchase price, and seller details.
          </p>
        </div>
      </div>

      <VehicleSellerForm />
    </div>
  );
}
