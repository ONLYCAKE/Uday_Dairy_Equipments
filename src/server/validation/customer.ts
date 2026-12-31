import { z } from "zod";

const phoneRegex = /^[\d\s+\-()]{7,24}$/;

export function isValidCustomerPhone(val: string): boolean {
  if (!phoneRegex.test(val)) return false;
  const digits = val.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 13;
}

export const customerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Customer name must be at least 2 characters")
      .max(120),
    phone: z
      .string()
      .trim()
      .refine(isValidCustomerPhone, "Enter a valid 10-digit Indian mobile number"),
    secondaryPhone: z
      .string()
      .trim()
      .optional()
      .or(z.literal(""))
      .refine(
        (v) => !v || isValidCustomerPhone(v),
        "Enter a valid secondary mobile number"
      ),
    email: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .optional()
      .or(z.literal("")),
    businessName: z.string().trim().max(160).optional().or(z.literal("")),
    buyerType: z.string().trim().max(60).optional().or(z.literal("")),
    address: z.string().trim().max(300).optional().or(z.literal("")),
    city: z.string().trim().max(100).optional().or(z.literal("")),
    district: z.string().trim().max(100).optional().or(z.literal("")),
    gstin: z
      .string()
      .trim()
      .max(20)
      .optional()
      .or(z.literal("")),
    preferredLanguage: z.enum(["en", "gu"]).default("en"),
    preferredChannel: z.enum(["phone", "whatsapp", "email"]).default("phone"),
    leadSource: z.string().trim().min(1).max(60).default("walk_in"),
    assignedToId: z.string().trim().optional().or(z.literal("")),
    notes: z.string().trim().max(2000).optional().or(z.literal("")),
    marketingConsent: z.boolean().default(false),
    relationshipStatus: z
      .enum(["PROSPECT", "ACTIVE", "INACTIVE", "UNVERIFIED_HISTORICAL", "VERIFIED"])
      .default("PROSPECT"),
    relationshipStartYear: z.coerce
      .number()
      .int()
      .min(1975, "Year cannot be before 1975")
      .max(new Date().getFullYear(), "Year cannot be in the future")
      .optional()
      .nullable(),
    isStartYearApprox: z.boolean().default(false),
    productInterests: z.string().trim().max(500).optional().or(z.literal("")),
    referredByCustomerId: z.string().trim().optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.preferredChannel === "email" && !data.email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["email"],
        message: "Email is required when email is the preferred contact method",
      });
    }
  });

export type CustomerInput = z.infer<typeof customerSchema>;
