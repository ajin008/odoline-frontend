// features/platform-tenants/components/showroom-onboarding-form.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { FormAlert } from "@/src/features/platform-auth/components/platform-auth-ui";
import { useCreatePlatformTenant } from "../hooks/use-platform-tenants";
import {
  createShowroomFormSchema,
  DEFAULT_STANDARD_ANNUAL_INR,
  DEFAULT_TRIAL_DAYS,
  MAX_OWNERS_PER_SHOWROOM,
  normaliseIndianPhone,
  slugifyShowroomName,
  type CreateShowroomFormValues,
} from "../schemas/platform-tenant-schemas";

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none";

const LABEL_CLASS = "mb-1.5 block text-xs font-semibold text-ink-muted";

function formatInr(amount: number): string {
  if (!Number.isFinite(amount)) return "₹0";
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

function digitsOnly(value: string, maxLength: number): string {
  return value.replace(/\D/g, "").slice(0, maxLength);
}

function formatExpiryPreview(plan: "trial" | "standard", trialDays: number): string {
  const end = new Date();
  if (plan === "trial") {
    const safeDays = Number.isFinite(trialDays) && trialDays >= 1 ? trialDays : DEFAULT_TRIAL_DAYS;
    end.setDate(end.getDate() + safeDays);
  } else {
    end.setFullYear(end.getFullYear() + 1);
  }
  return end.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function getCreateErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) return "Can't reach the server. Check your connection and try again.";
    const payload = error.response.data as
      | { error?: { code?: string; message?: string; details?: Record<string, string> } }
      | undefined;
    const code = payload?.error?.code;
    if (code === "TENANT_SLUG_TAKEN") {
      return payload?.error?.message ?? "This showroom slug is already taken. Choose a different slug.";
    }
    if (code === "VALIDATION_ERROR" && payload?.error?.details) {
      const firstDetail = Object.values(payload.error.details)[0];
      if (firstDetail) return firstDetail;
    }
    if (payload?.error?.message) return payload.error.message;
  }
  return "Failed to create showroom. Please try again.";
}

export function ShowroomOnboardingForm() {
  const router = useRouter();
  const createTenant = useCreatePlatformTenant();

  const [slugTouched, setSlugTouched] = useState(false);
  const [phone1Touched, setPhone1Touched] = useState(false);
  const [showExtraPhones, setShowExtraPhones] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [visiblePins, setVisiblePins] = useState<Set<number>>(() => new Set());

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateShowroomFormValues>({
    resolver: zodResolver(createShowroomFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      address: "",
      phone1: "",
      phone2: "",
      phone3: "",
      receipt_prefix: "BK",
      receipt_counter: 0,
      default_margin: 15000,
      owners: [{ name: "", phone: "", pin: "" }],
      plan: "trial",
      trial_days: DEFAULT_TRIAL_DAYS,
      payment_amount_inr: DEFAULT_STANDARD_ANNUAL_INR,
      payment_method: "upi",
      payment_reference_note: "",
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "owners" });

  const plan = useWatch({ control, name: "plan" });
  const trialDays = useWatch({ control, name: "trial_days" });
  const paymentAmount = useWatch({ control, name: "payment_amount_inr" });
  const slugValue = useWatch({ control, name: "slug" });

  const handlePlanChange = (nextPlan: "trial" | "standard") => {
    setValue("plan", nextPlan, { shouldValidate: true });
    if (nextPlan === "standard") {
      setValue("payment_amount_inr", DEFAULT_STANDARD_ANNUAL_INR, { shouldValidate: true });
    } else if (!trialDays || trialDays < 1) {
      setValue("trial_days", DEFAULT_TRIAL_DAYS, { shouldValidate: true });
    }
  };

  const onSubmit = async (values: CreateShowroomFormValues) => {
    const phone1 = normaliseIndianPhone(values.phone1)!;
    const phone2 = values.phone2 ? normaliseIndianPhone(values.phone2) : null;
    const phone3 = values.phone3 ? normaliseIndianPhone(values.phone3) : null;

    await createTenant.mutateAsync({
      name: values.name.trim(),
      slug: values.slug.trim().toLowerCase(),
      address: values.address.trim(),
      phone1,
      phone2,
      phone3,
      receipt_prefix: values.receipt_prefix.trim(),
      receipt_counter: values.receipt_counter,
      default_margin: values.default_margin,
      owners: values.owners.map((o) => ({
        name: o.name.trim(),
        phone: normaliseIndianPhone(o.phone)!,
        pin: o.pin,
      })),
      plan: values.plan,
      trial_days: values.plan === "trial" ? values.trial_days : null,
      payment:
        values.plan === "standard"
          ? {
              amount_inr: values.payment_amount_inr,
              payment_method: values.payment_method,
              reference_note: values.payment_reference_note.trim() || null,
            }
          : null,
    });

    router.push("/platform/showrooms");
  };

  const nameReg = register("name");
  const slugReg = register("slug");
  const phone1Reg = register("phone1");
  const phone2Reg = register("phone2");
  const phone3Reg = register("phone3");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/platform/showrooms"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Showrooms
        </Link>
        <h1 className="mt-3 font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
          Onboard New Showroom
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Provisions a dedicated PostgreSQL database, seeds showroom config, and creates up to 5 partner owner accounts.
        </p>
      </div>

      {createTenant.isError && <FormAlert>{getCreateErrorMessage(createTenant.error)}</FormAlert>}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        {/* 1. Showroom Identity */}
        <section className="rounded-2xl border border-line bg-card p-5 sm:p-6">
          <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
            1 · Showroom Identity
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="showroom-name" className={LABEL_CLASS}>
                Showroom name *
              </label>
              <input
                id="showroom-name"
                type="text"
                placeholder="e.g. Royal Motors"
                className={INPUT_CLASS}
                {...nameReg}
                onChange={(e) => {
                  nameReg.onChange(e);
                  if (!slugTouched) {
                    setValue("slug", slugifyShowroomName(e.target.value), { shouldValidate: true });
                  }
                }}
              />
              {errors.name && <p className="mt-1 text-xs text-danger">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="showroom-slug" className={LABEL_CLASS}>
                Showroom slug *
              </label>
              <input
                id="showroom-slug"
                type="text"
                placeholder="royal-motors"
                className={`${INPUT_CLASS} font-mono`}
                {...slugReg}
                onChange={(e) => {
                  setSlugTouched(true);
                  slugReg.onChange(e);
                }}
              />
              <p className="mt-1 font-mono text-[11px] text-ink-subtle">
                DB: odoline_t_{(slugValue || "slug").replace(/-/g, "_")}
              </p>
              {errors.slug && <p className="mt-1 text-xs text-danger">{errors.slug.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="showroom-address" className={LABEL_CLASS}>
                Showroom address (printed on PDF receipts) *
              </label>
              <textarea
                id="showroom-address"
                rows={2}
                placeholder="Building, street, town, district, state"
                className="w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
                {...register("address")}
              />
              {errors.address && <p className="mt-1 text-xs text-danger">{errors.address.message}</p>}
            </div>

            <div>
              <label htmlFor="showroom-phone1" className={LABEL_CLASS}>
                Primary showroom phone *
              </label>
              <input
                id="showroom-phone1"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="10-digit mobile"
                className={INPUT_CLASS}
                {...phone1Reg}
                onChange={(e) => {
                  e.target.value = digitsOnly(e.target.value, 10);
                  setPhone1Touched(true);
                  phone1Reg.onChange(e);
                }}
              />
              {errors.phone1 && <p className="mt-1 text-xs text-danger">{errors.phone1.message}</p>}
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setShowExtraPhones((v) => !v)}
                className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-inset px-3.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
              >
                {showExtraPhones ? "Hide" : "+ Add"} phone 2 & 3
              </button>
            </div>

            {showExtraPhones && (
              <>
                <div>
                  <label htmlFor="showroom-phone2" className={LABEL_CLASS}>
                    Showroom phone 2 (optional)
                  </label>
                  <input
                    id="showroom-phone2"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile"
                    className={INPUT_CLASS}
                    {...phone2Reg}
                    onChange={(e) => {
                      e.target.value = digitsOnly(e.target.value, 10);
                      phone2Reg.onChange(e);
                    }}
                  />
                  {errors.phone2 && <p className="mt-1 text-xs text-danger">{errors.phone2.message}</p>}
                </div>
                <div>
                  <label htmlFor="showroom-phone3" className={LABEL_CLASS}>
                    Showroom phone 3 (optional)
                  </label>
                  <input
                    id="showroom-phone3"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile"
                    className={INPUT_CLASS}
                    {...phone3Reg}
                    onChange={(e) => {
                      e.target.value = digitsOnly(e.target.value, 10);
                      phone3Reg.onChange(e);
                    }}
                  />
                  {errors.phone3 && <p className="mt-1 text-xs text-danger">{errors.phone3.message}</p>}
                </div>
              </>
            )}
          </div>
        </section>

        {/* 2. Owner Accounts (1 to 5 Partners) */}
        <section className="rounded-2xl border border-line bg-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
                2 · Owner Accounts ({fields.length}/{MAX_OWNERS_PER_SHOWROOM})
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Add up to {MAX_OWNERS_PER_SHOWROOM} business partners. Each partner gets full owner access with their own mobile & 6-digit PIN.
              </p>
            </div>

            <button
              type="button"
              disabled={fields.length >= MAX_OWNERS_PER_SHOWROOM}
              onClick={() => append({ name: "", phone: "", pin: "" })}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-inset px-3 text-xs font-semibold text-ink transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Add partner
            </button>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => {
              const ownerErr = Array.isArray(errors.owners) ? errors.owners.at(index) : undefined;
              const ownerPhoneReg = register(`owners.${index}.phone`);
              const ownerPinReg = register(`owners.${index}.pin`);
              const pinVisible = visiblePins.has(index);

              return (
                <div
                  key={field.id}
                  className="rounded-xl border border-line bg-inset/50 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                      {index === 0 ? "Primary Owner" : `Partner ${index + 1}`}
                    </span>
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-danger hover:underline"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label htmlFor={`owner-name-${index}`} className={LABEL_CLASS}>
                        Full name *
                      </label>
                      <input
                        id={`owner-name-${index}`}
                        type="text"
                        placeholder="Owner name"
                        className={INPUT_CLASS}
                        {...register(`owners.${index}.name`)}
                      />
                      {ownerErr?.name && (
                        <p className="mt-1 text-xs text-danger">{ownerErr.name.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor={`owner-phone-${index}`} className={LABEL_CLASS}>
                        Mobile (10 digits) *
                      </label>
                      <input
                        id={`owner-phone-${index}`}
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="9876543210"
                        className={INPUT_CLASS}
                        {...ownerPhoneReg}
                        onChange={(e) => {
                          e.target.value = digitsOnly(e.target.value, 10);
                          ownerPhoneReg.onChange(e);
                          if (index === 0 && !phone1Touched) {
                            setValue("phone1", e.target.value, { shouldValidate: false });
                          }
                        }}
                      />
                      {ownerErr?.phone && (
                        <p className="mt-1 text-xs text-danger">{ownerErr.phone.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor={`owner-pin-${index}`} className={LABEL_CLASS}>
                        Initial 6-digit PIN *
                      </label>
                      <div className="relative">
                        <input
                          id={`owner-pin-${index}`}
                          type={pinVisible ? "text" : "password"}
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="••••••"
                          autoComplete="new-password"
                          className={`${INPUT_CLASS} pr-10 font-mono tracking-widest`}
                          {...ownerPinReg}
                          onChange={(e) => {
                            e.target.value = digitsOnly(e.target.value, 6);
                            ownerPinReg.onChange(e);
                          }}
                        />
                        <button
                          type="button"
                          aria-label={pinVisible ? "Hide PIN" : "Show PIN"}
                          onClick={() =>
                            setVisiblePins((prev) => {
                              const next = new Set(prev);
                              if (next.has(index)) next.delete(index);
                              else next.add(index);
                              return next;
                            })
                          }
                          className="absolute inset-y-0 right-2.5 flex cursor-pointer items-center text-ink-subtle hover:text-ink"
                        >
                          {pinVisible ? (
                            <EyeOff className="size-4" aria-hidden="true" />
                          ) : (
                            <Eye className="size-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      {ownerErr?.pin && (
                        <p className="mt-1 text-xs text-danger">{ownerErr.pin.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Subscription Plan */}
        <section className="rounded-2xl border border-line bg-card p-5 sm:p-6">
          <div className="mb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
            3 · Subscription Plan
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tenant-plan" className={LABEL_CLASS}>
                Plan *
              </label>
              <select
                id="tenant-plan"
                value={plan}
                onChange={(e) => handlePlanChange(e.target.value as "trial" | "standard")}
                className={INPUT_CLASS}
              >
                <option value="trial">Trial (Custom period, ₹0)</option>
                <option value="standard">Standard (Yearly — ₹29,000)</option>
              </select>
            </div>

            {plan === "trial" ? (
              <div>
                <label htmlFor="trial-days" className={LABEL_CLASS}>
                  Trial period (days) *
                </label>
                <input
                  id="trial-days"
                  type="number"
                  min={1}
                  max={365}
                  className={INPUT_CLASS}
                  {...register("trial_days", { valueAsNumber: true })}
                />
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {[14, 30, 60].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setValue("trial_days", d, { shouldValidate: true })}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                        trialDays === d
                          ? "border-ink bg-inset text-ink"
                          : "border-line bg-canvas text-ink-muted hover:text-ink"
                      }`}
                    >
                      {d} days
                    </button>
                  ))}
                  <span className="ml-auto text-xs text-ink-muted">
                    Ends {formatExpiryPreview("trial", trialDays)}
                  </span>
                </div>
                {errors.trial_days && (
                  <p className="mt-1 text-xs text-danger">{errors.trial_days.message}</p>
                )}
              </div>
            ) : (
              <div>
                <label htmlFor="payment-amount" className={LABEL_CLASS}>
                  Yearly payment amount (₹) *
                </label>
                <input
                  id="payment-amount"
                  type="number"
                  min={0}
                  step={100}
                  className={`${INPUT_CLASS} font-mono`}
                  {...register("payment_amount_inr", { valueAsNumber: true })}
                />
                <p className="mt-1 text-xs text-ink-muted">
                  {formatInr(paymentAmount)} upfront · Valid until {formatExpiryPreview("standard", 365)}
                </p>
                {errors.payment_amount_inr && (
                  <p className="mt-1 text-xs text-danger">{errors.payment_amount_inr.message}</p>
                )}
              </div>
            )}

            {plan === "standard" && (
              <>
                <div>
                  <label htmlFor="payment-method" className={LABEL_CLASS}>
                    Payment method *
                  </label>
                  <select
                    id="payment-method"
                    className={INPUT_CLASS}
                    {...register("payment_method")}
                  >
                    <option value="upi">UPI</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="cash">Cash</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="payment-ref" className={LABEL_CLASS}>
                    Payment reference / note (optional)
                  </label>
                  <input
                    id="payment-ref"
                    type="text"
                    placeholder="UTR / UPI ref / note"
                    className={INPUT_CLASS}
                    {...register("payment_reference_note")}
                  />
                </div>
              </>
            )}
          </div>
        </section>

        {/* 4. Advanced Booking Defaults (collapsed by default) */}
        <section className="rounded-2xl border border-line bg-card">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left sm:px-6"
          >
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">
                Booking & Pricing Defaults (Optional)
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">
                Prefix: BK · Starting counter: 0 · Default margin: ₹15,000
              </p>
            </div>
            {showAdvanced ? (
              <ChevronUp className="size-4 text-ink-muted" aria-hidden="true" />
            ) : (
              <ChevronDown className="size-4 text-ink-muted" aria-hidden="true" />
            )}
          </button>

          {showAdvanced && (
            <div className="grid gap-4 border-t border-line px-5 py-5 sm:grid-cols-3 sm:px-6">
              <div>
                <label htmlFor="receipt-prefix" className={LABEL_CLASS}>
                  Receipt prefix
                </label>
                <input
                  id="receipt-prefix"
                  type="text"
                  maxLength={10}
                  className={`${INPUT_CLASS} font-mono`}
                  {...register("receipt_prefix")}
                />
                {errors.receipt_prefix && (
                  <p className="mt-1 text-xs text-danger">{errors.receipt_prefix.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="receipt-counter" className={LABEL_CLASS}>
                  Starting receipt counter
                </label>
                <input
                  id="receipt-counter"
                  type="number"
                  min={0}
                  className={`${INPUT_CLASS} font-mono`}
                  {...register("receipt_counter", { valueAsNumber: true })}
                />
                {errors.receipt_counter && (
                  <p className="mt-1 text-xs text-danger">{errors.receipt_counter.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="default-margin" className={LABEL_CLASS}>
                  Default margin (₹)
                </label>
                <input
                  id="default-margin"
                  type="number"
                  min={0}
                  step={1000}
                  className={`${INPUT_CLASS} font-mono`}
                  {...register("default_margin", { valueAsNumber: true })}
                />
                {errors.default_margin && (
                  <p className="mt-1 text-xs text-danger">{errors.default_margin.message}</p>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Submit bar */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/platform/showrooms"
            className="inline-flex h-12 items-center justify-center rounded-2xl border border-line bg-card px-5 text-sm font-semibold text-ink transition-colors hover:bg-inset"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createTenant.isPending}
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-cta px-6 text-sm font-semibold text-cta-ink shadow-bento transition-colors hover:bg-cta-hover disabled:cursor-wait disabled:opacity-60"
          >
            {createTenant.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Provisioning showroom database…
              </>
            ) : (
              "Create Showroom"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
