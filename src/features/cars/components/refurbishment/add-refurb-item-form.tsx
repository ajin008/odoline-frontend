// src/features/cars/components/refurbishment/add-refurb-item-form.tsx
"use client";

import { useState } from "react";
import {
  Plus,
  Loader2,
  UploadCloud,
  FileText,
  Wrench,
  ExternalLink,
} from "lucide-react";
import imageCompression from "browser-image-compression";
import { toast } from "sonner";
import { useAddRefurbItem } from "../../hooks/use-refurbishment";
import {
  CustomSelect,
  type CustomSelectOption,
} from "@/src/components/ui/custom-select";

interface AddRefurbItemFormProps {
  carId: string;
}

const PREDEFINED_CHIPS = [
  "Car Wash",
  "Fuel",
  "Tyre Replacement",
  "Battery Replacement",
  "Engine Service",
  "Interior Dry Cleaning",
];

const VENDOR_OPTIONS: CustomSelectOption<"inhouse" | "outside">[] = [
  {
    value: "inhouse",
    label: "In-house",
    icon: <Wrench className="size-3.5 text-ink-muted" />,
    description: "Internal workshop",
  },
  {
    value: "outside",
    label: "Outside vendor",
    icon: <ExternalLink className="size-3.5 text-warning" />,
    description: "Third-party garage",
  },
];

export function AddRefurbItemForm({ carId }: AddRefurbItemFormProps) {
  const addItemMutation = useAddRefurbItem(carId);

  const [itemName, setItemName] = useState("");
  const [cost, setCost] = useState("");
  const [vendorType, setVendorType] = useState<"inhouse" | "outside">(
    "inhouse"
  );
  const [vendorName, setVendorName] = useState("");
  const [billFile, setBillFile] = useState<File | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsCompressing(true);
      const options = {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        initialQuality: 0.8,
        useWebWorker: true,
      };
      const compressedFile = await imageCompression(file, options);
      setBillFile(compressedFile);
      toast.success("Bill attached and optimized");
    } catch {
      toast.error("Failed to process bill image");
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !cost) {
      toast.error("Please enter item name and cost");
      return;
    }

    addItemMutation.mutate(
      {
        item_name: itemName.trim(),
        cost,
        vendor_type: vendorType,
        vendor_name: vendorType === "outside" ? vendorName.trim() : undefined,
        bill: billFile,
      },
      {
        onSuccess: () => {
          setItemName("");
          setCost("");
          setVendorName("");
          setBillFile(null);
        },
      }
    );
  };

  return (
    <div className="space-y-3 font-sans select-none">
      {/* Quick Presets */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {PREDEFINED_CHIPS.map((chip) => {
          const isSelected = itemName === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => setItemName(chip)}
              className={[
                "shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-all active:scale-95",
                isSelected
                  ? "border-transparent bg-cta text-cta-ink"
                  : "border-line bg-card text-ink-muted hover:border-line-focus hover:text-ink",
              ].join(" ")}
            >
              + {chip}
            </button>
          );
        })}
      </div>

      {/* Compact Inline Form */}
      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <input
            type="text"
            aria-label="Task or item name"
            placeholder="Repair or task name (e.g. Brake pads)"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            className="h-10 min-w-0 flex-[2] rounded-xl border border-line bg-card px-3.5 text-xs text-ink placeholder:text-ink-subtle transition-colors focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent-light"
          />

          <div className="relative sm:w-36">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-ink-muted">
              ₹
            </span>
            <input
              type="number"
              aria-label="Cost in rupees"
              placeholder="Cost"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-card pl-7 pr-3 font-mono text-xs text-ink placeholder:text-ink-subtle transition-colors focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent-light"
            />
          </div>

          <div className="sm:w-44">
            <CustomSelect
              options={VENDOR_OPTIONS}
              value={vendorType}
              onChange={(val) => setVendorType(val)}
              className="w-full"
              buttonClassName="w-full h-10 bg-card text-xs font-semibold text-ink rounded-xl border border-line hover:border-line-focus transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={addItemMutation.isPending || isCompressing}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-cta px-5 text-xs font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] disabled:opacity-50"
          >
            {addItemMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Plus className="size-4" strokeWidth={2.25} />
            )}
            <span>Add</span>
          </button>
        </div>

        {/* Outside Vendor Extra Fields */}
        {vendorType === "outside" && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              aria-label="Outside vendor name"
              placeholder="Vendor / garage name (e.g. Sharma Motors)"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-card px-3.5 text-xs text-ink placeholder:text-ink-subtle transition-colors focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent-light"
            />

            <div className="flex h-10 items-center gap-2">
              <label className="flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-card px-3.5 text-xs text-ink-muted transition-colors hover:border-line-focus hover:text-ink">
                {isCompressing ? (
                  <Loader2 className="size-4 animate-spin text-accent" />
                ) : billFile ? (
                  <FileText className="size-4 shrink-0 text-success" />
                ) : (
                  <UploadCloud className="size-4 shrink-0 text-ink-subtle" />
                )}
                <span className="truncate">
                  {billFile ? billFile.name : "Attach bill photo (optional)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {billFile && (
                <button
                  type="button"
                  onClick={() => setBillFile(null)}
                  className="shrink-0 cursor-pointer px-2 text-xs font-semibold text-danger hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
