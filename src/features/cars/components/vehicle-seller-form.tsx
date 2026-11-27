/* eslint-disable security/detect-object-injection */
/* eslint-disable react-hooks/incompatible-library */
// features/cars/components/vehicle-seller-form.tsx
"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Loader2,
  Check,
  Fuel,
  Sliders,
  Flame,
  Zap,
  Leaf,
  Cog,
  Cpu,
} from "lucide-react";

import { FormInput } from "@/src/components/ui/form-input";
import { FormTextarea } from "@/src/components/ui/form-textarea";
import { getLakhsCroresText } from "@/src/lib/formatters";
import {
  CustomSelect,
  type CustomSelectOption,
} from "@/src/components/ui/custom-select";
import {
  createCarSchema,
  type CreateCarFormInput,
  type CreateCarFormValues,
} from "../schemas/create-car-schema";
import { useCreateCar } from "../hooks/use-create-car";
import { useUpdateCar } from "../hooks/use-update-car";
import type { Car as CarType } from "../api/cars-api";
import { INDIAN_CAR_BRANDS, BRAND_MODELS } from "../type/info";

const fuelOptions: CustomSelectOption<string>[] = [
  { value: "petrol", label: "Petrol", icon: <Fuel className="size-3.5 text-ink-muted" /> },
  { value: "diesel", label: "Diesel", icon: <Fuel className="size-3.5 text-warning" /> },
  { value: "cng", label: "CNG", icon: <Flame className="size-3.5 text-success" /> },
  { value: "electric", label: "Electric (EV)", icon: <Zap className="size-3.5 text-accent" /> },
  { value: "hybrid", label: "Petrol Hybrid", icon: <Leaf className="size-3.5 text-success" /> },
];

const transmissionOptions: CustomSelectOption<string>[] = [
  {
    value: "manual",
    label: "Manual (M/T)",
    icon: <Cog className="size-3.5 text-ink-muted" />,
  },
  {
    value: "automatic",
    label: "Automatic (A/T)",
    icon: <Cpu className="size-3.5 text-ink-muted" />,
  },
];

function groupIndianDigits(digits: string): string {
  if (digits.length <= 3) return digits;
  const groups: string[] = [digits.slice(-3)];
  let rest = digits.slice(0, -3);
  while (rest.length > 2) {
    groups.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest.length > 0) groups.unshift(rest);
  return groups.join(",");
}

const formatIndianNumber = (value: string | number): string => {
  if (!value && value !== 0) return "";
  const cleanNumber = String(value).replace(/,/g, "");
  if (isNaN(Number(cleanNumber))) return "";

  const parts = cleanNumber.split(".");
  const formattedInt = groupIndianDigits(parts[0]);
  return parts.length > 1 ? formattedInt + "." + parts[1] : formattedInt;
};

const parseFormattedNumber = (value: string): number => {
  return Number(value.replace(/,/g, "")) || 0;
};

const formatVehicleRegistration = (val: string): string => {
  return val.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
};

interface VehicleSellerFormProps {
  car?: CarType;
}

export function VehicleSellerForm({ car }: VehicleSellerFormProps) {
  const isEdit = !!car;

  const createCar = useCreateCar();
  const updateCar = useUpdateCar(car?.id ?? "");

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<CreateCarFormInput, unknown, CreateCarFormValues>({
    resolver: zodResolver(createCarSchema),
    mode: "onSubmit",
    defaultValues: car
      ? {
          make: car.make,
          model: car.model,
          year: car.year,
          reg_number: car.reg_number,
          km_driven: car.km_driven
            ? (formatIndianNumber(car.km_driven) as unknown as undefined)
            : undefined,
          fuel_type:
            (car.fuel_type as CreateCarFormValues["fuel_type"]) ?? undefined,
          transmission:
            (car.transmission as CreateCarFormValues["transmission"]) ??
            undefined,
          color: car.color ?? undefined,
          accident_history: car.accident_history ?? undefined,
          specifications: car.specifications ?? undefined,
          purchase_amount: car.purchase_amount
            ? (formatIndianNumber(
                Number(car.purchase_amount)
              ) as unknown as undefined)
            : undefined,
          seller_name: car.seller_name ?? undefined,
          seller_phone: car.seller_phone ?? undefined,
        }
      : undefined,
  });

  const selectedMake = watch("make");

  const modelSuggestions =
    selectedMake && typeof selectedMake === "string"
      ? BRAND_MODELS[selectedMake]
      : undefined;

  const onSubmit = handleSubmit((values) => {
    const refinedValues = {
      ...values,
      km_driven: parseFormattedNumber(String(values.km_driven)),
      purchase_amount: parseFormattedNumber(String(values.purchase_amount)),
    };

    if (isEdit) {
      updateCar.mutate(refinedValues);
    } else {
      createCar.mutate(refinedValues);
    }
  });

  const isPending = isEdit ? updateCar.isPending : createCar.isPending;
  const safeSuggestions: string[] = (INDIAN_CAR_BRANDS as string[]).map(String);

  return (
    <form onSubmit={onSubmit} noValidate className="w-full space-y-5 select-none">
      {/* 01 · Vehicle Details */}
      <section className="space-y-5 rounded-2xl border border-line bg-canvas p-5 sm:p-6">
        <div className="border-b border-line pb-3.5">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
            <span>01</span>
            <span className="h-px w-4 bg-line" aria-hidden="true" />
            <span>Vehicle details</span>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Core specifications, mileage, condition notes, and purchase price.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
          <Controller
            name="make"
            control={control}
            render={({ field: { onChange, value, ref } }) => (
              <FormInput
                label="Make"
                placeholder="Select or type manufacturer brand"
                ref={ref}
                value={typeof value === "string" ? value : ""}
                suggestions={safeSuggestions}
                error={errors.make?.message}
                onChange={(e) => onChange(e.target.value)}
              />
            )}
          />

          <Controller
            name="model"
            control={control}
            render={({ field: { onChange, value, ref } }) => (
              <FormInput
                label="Model"
                placeholder="Select or type model (e.g. Swift)"
                ref={ref}
                value={typeof value === "string" ? value : ""}
                suggestions={modelSuggestions}
                error={errors.model?.message}
                onChange={(e) => onChange(e.target.value)}
              />
            )}
          />

          <Controller
            name="reg_number"
            control={control}
            render={({ field: { onChange, value, ref } }) => (
              <FormInput
                label="Registration number"
                placeholder="e.g. KL01AB1234"
                ref={ref}
                value={typeof value === "string" ? value : ""}
                error={errors.reg_number?.message}
                onChange={(e) => {
                  const processed = formatVehicleRegistration(e.target.value);
                  onChange(processed);
                }}
              />
            )}
          />

          <FormInput
            label="Year of manufacture"
            type="number"
            inputMode="numeric"
            placeholder="2023"
            error={errors.year?.message}
            {...register("year")}
          />

          <Controller
            name="km_driven"
            control={control}
            render={({ field: { onChange, value, ref } }) => (
              <FormInput
                label="Distance driven (km)"
                type="text"
                inputMode="numeric"
                placeholder="e.g. 45,000"
                ref={ref}
                value={formatIndianNumber(String(value ?? ""))}
                error={errors.km_driven?.message}
                onChange={(e) => {
                  const rawDigits = e.target.value.replace(/,/g, "");
                  if (/^\d*$/.test(rawDigits)) {
                    onChange(rawDigits);
                  }
                }}
              />
            )}
          />

          <FormInput
            label="Color"
            placeholder="e.g. White"
            error={errors.color?.message}
            {...register("color")}
          />

          <Controller
            name="fuel_type"
            control={control}
            render={({ field: { onChange, value } }) => (
              <div className="space-y-1.5 font-sans">
                <label className="block text-xs font-medium text-ink">
                  Fuel type
                </label>
                <CustomSelect
                  options={fuelOptions}
                  value={value ?? ""}
                  onChange={onChange}
                  placeholder="Select fuel type"
                  icon={<Fuel className="size-4 text-ink-subtle" />}
                  className="w-full"
                  buttonClassName={[
                    "w-full h-10 px-3.5 rounded-xl border bg-card text-xs font-semibold text-ink transition-colors cursor-pointer",
                    errors.fuel_type?.message
                      ? "border-danger text-danger"
                      : "border-line hover:border-line-focus",
                  ].join(" ")}
                />
                {errors.fuel_type?.message && (
                  <p className="text-[11px] font-medium text-danger">
                    {errors.fuel_type?.message}
                  </p>
                )}
              </div>
            )}
          />

          <Controller
            name="transmission"
            control={control}
            render={({ field: { onChange, value } }) => (
              <div className="space-y-1.5 font-sans">
                <label className="block text-xs font-medium text-ink">
                  Transmission
                </label>
                <CustomSelect
                  options={transmissionOptions}
                  value={value ?? ""}
                  onChange={onChange}
                  placeholder="Select transmission"
                  icon={<Sliders className="size-4 text-ink-subtle" />}
                  className="w-full"
                  buttonClassName={[
                    "w-full h-10 px-3.5 rounded-xl border bg-card text-xs font-semibold text-ink transition-colors cursor-pointer",
                    errors.transmission?.message
                      ? "border-danger text-danger"
                      : "border-line hover:border-line-focus",
                  ].join(" ")}
                />
                {errors.transmission?.message && (
                  <p className="text-[11px] font-medium text-danger">
                    {errors.transmission?.message}
                  </p>
                )}
              </div>
            )}
          />
        </div>

        <FormTextarea
          label="Accident / replacement history"
          placeholder="Detail major records, replacements, structural fixes, or leave blank…"
          helperText="Paste notes directly — field expands automatically."
          error={errors.accident_history?.message}
          {...register("accident_history")}
        />

        <FormTextarea
          label="Specifications & key features"
          placeholder="Engine capacity, variant, key features, selling points…"
          helperText="Paste feature lists from WhatsApp or listings."
          error={errors.specifications?.message}
          {...register("specifications")}
        />

        <div className="max-w-md">
          <Controller
            name="purchase_amount"
            control={control}
            render={({ field: { onChange, value, ref } }) => {
              const lakhsBadge = getLakhsCroresText(
                value as string | number | null | undefined
              );
              return (
                <FormInput
                  label="Purchase amount"
                  type="text"
                  inputMode="numeric"
                  prefix="₹"
                  placeholder="4,50,000"
                  ref={ref}
                  value={formatIndianNumber(String(value ?? ""))}
                  error={errors.purchase_amount?.message}
                  helperText={lakhsBadge ? `${lakhsBadge}` : undefined}
                  onChange={(e) => {
                    const rawDigits = e.target.value.replace(/,/g, "");
                    if (/^\d*$/.test(rawDigits)) {
                      onChange(rawDigits);
                    }
                  }}
                />
              );
            }}
          />
        </div>
      </section>

      {/* 02 · Seller Information */}
      <section className="space-y-5 rounded-2xl border border-line bg-canvas p-5 sm:p-6">
        <div className="border-b border-line pb-3.5">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
            <span>02</span>
            <span className="h-px w-4 bg-line" aria-hidden="true" />
            <span>Seller information</span>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            Owner identity and phone number as listed on the RC.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
          <Controller
            name="seller_name"
            control={control}
            render={({ field: { onChange, value, ref } }) => (
              <FormInput
                label="Seller name"
                placeholder="Full name as written on RC"
                ref={ref}
                value={typeof value === "string" ? value : ""}
                error={errors.seller_name?.message}
                onChange={(e) => {
                  onChange(e.target.value.toUpperCase());
                }}
                className="uppercase"
              />
            )}
          />
          <FormInput
            label="Seller contact number"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            prefix="+91"
            placeholder="Mobile number"
            error={errors.seller_phone?.message}
            {...register("seller_phone")}
          />
        </div>
      </section>

      {/* Submit Row */}
      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={isPending}
          className="group inline-flex w-full min-w-44 cursor-pointer items-center justify-center gap-2 rounded-full bg-cta px-6 py-3 text-sm font-semibold text-cta-ink shadow-bento transition-all hover:bg-cta-hover active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 sm:w-auto"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>{isEdit ? "Saving…" : "Saving car…"}</span>
            </>
          ) : isEdit ? (
            <>
              <Check className="size-4" strokeWidth={2.25} />
              <span>Save changes</span>
            </>
          ) : (
            <>
              <span>Next: Documents</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
