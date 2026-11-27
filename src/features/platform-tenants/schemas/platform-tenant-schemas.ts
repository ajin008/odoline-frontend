// features/platform-tenants/schemas/platform-tenant-schemas.ts
import { z } from "zod";

export const DEFAULT_STANDARD_ANNUAL_INR = 29000;
export const DEFAULT_TRIAL_DAYS = 30;
export const MAX_OWNERS_PER_SHOWROOM = 5;

const INDIAN_MOBILE = /^(?:\+91|91)?([6-9]\d{9})$/;
const SLUG_CHARS_REGEX = /^[a-z0-9-]+$/;

function isValidSlug(value: string): boolean {
  return (
    SLUG_CHARS_REGEX.test(value) &&
    !value.startsWith("-") &&
    !value.endsWith("-") &&
    !value.includes("--")
  );
}

const RESERVED_SLUGS = new Set([
  "admin",
  "platform",
  "api",
  "app",
  "www",
  "control",
  "postgres",
  "template0",
  "template1",
  "odoline",
  "default",
  "system",
  "root",
]);

export function slugifyShowroomName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function normaliseIndianPhone(raw: string): string | null {
  const compact = raw.trim().replace(/[\s-]/g, "");
  const match = INDIAN_MOBILE.exec(compact);
  return match ? match[1]! : null;
}

const requiredPhoneSchema = z
  .string()
  .trim()
  .refine((v) => normaliseIndianPhone(v) !== null, "Enter a valid 10-digit Indian mobile number");

const optionalPhoneSchema = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || normaliseIndianPhone(v) !== null,
    "Enter a valid 10-digit Indian mobile number"
  );

const ownerSchema = z.object({
  name: z.string().trim().min(1, "Partner name is required").max(100, "Max 100 characters"),
  phone: requiredPhoneSchema,
  pin: z.string().regex(/^\d{6}$/, "PIN must be exactly 6 digits"),
});

export const createShowroomFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Showroom name must be at least 2 characters")
      .max(100, "Max 100 characters"),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, "Slug must be at least 2 characters")
      .max(40, "Max 40 characters")
      .refine(isValidSlug, "Use lowercase letters, numbers, and single hyphens")
      .refine((s) => !RESERVED_SLUGS.has(s), "This slug is reserved"),
    address: z
      .string()
      .trim()
      .min(5, "Showroom address must be at least 5 characters")
      .max(500, "Max 500 characters"),
    phone1: requiredPhoneSchema,
    phone2: optionalPhoneSchema,
    phone3: optionalPhoneSchema,
    receipt_prefix: z.string().trim().min(1, "Required").max(10, "Max 10 characters"),
    receipt_counter: z.number().int("Whole number only").min(0, "Cannot be negative"),
    default_margin: z.number().min(0, "Cannot be negative").max(10_000_000),
    owners: z
      .array(ownerSchema)
      .min(1, "Add at least 1 owner account")
      .max(MAX_OWNERS_PER_SHOWROOM, `Maximum ${MAX_OWNERS_PER_SHOWROOM} owner accounts`),
    plan: z.enum(["trial", "standard"]),
    trial_days: z.number().int("Whole number of days").min(1, "Min 1 day").max(365, "Max 365 days"),
    payment_amount_inr: z.number().int("Whole rupees only").min(0, "Cannot be negative").max(10_000_000),
    payment_method: z.enum(["upi", "bank_transfer", "cash", "other"]),
    payment_reference_note: z.string().trim().max(255, "Max 255 characters"),
  })
  .superRefine((data, ctx) => {
    const seen = new Set<string>();
    data.owners.forEach((owner, idx) => {
      const norm = normaliseIndianPhone(owner.phone);
      if (norm && seen.has(norm)) {
        ctx.addIssue({
          code: "custom",
          path: ["owners", idx, "phone"],
          message: "Duplicate mobile number in this showroom",
        });
      }
      if (norm) seen.add(norm);
    });
  });

export type CreateShowroomFormValues = z.infer<typeof createShowroomFormSchema>;
