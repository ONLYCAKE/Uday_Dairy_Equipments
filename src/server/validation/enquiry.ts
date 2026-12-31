import { z } from "zod";
import { EnquiryStatus, EnquiryType } from "@prisma/client";

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone or contact number")
  .max(24, "Phone number is too long")
  .regex(/^[+\d\s().-]+$/, "Phone number may only contain digits and +, -, (, ), spaces")
  .refine((val) => {
    const digits = val.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15;
  }, {
    message: "Please enter between 7 and 15 digits",
  });

const baseEnquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120)
    .regex(/^[a-zA-Z\u0A80-\u0AFF\s.'-]+$/, "Name may only contain letters and spaces"),
  phone: phoneSchema,
  email: z.string().trim().email("Please enter a valid email address").optional().or(z.literal("")),
  preferredChannel: z.enum(["phone", "whatsapp", "email"]).optional().default("phone"),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  stateName: z.string().trim().max(80).optional().or(z.literal("")),
  district: z
    .string()
    .trim()
    .min(2, "City / district is required")
    .max(100)
    .regex(/^[a-zA-Z\u0A80-\u0AFF\s.,-]+$/, "City / district may only contain letters and spaces"),
  customerType: z.string().trim().max(60).optional().or(z.literal("")),
  businessName: z.string().trim().max(160).optional().or(z.literal("")),
  requirement: z.string().trim().max(2000).optional().or(z.literal("")),
  productId: z.string().trim().max(64).optional().or(z.literal("")),
  source: z.string().trim().max(60).optional(),
  campaign: z.string().trim().max(120).optional(),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
  receiptNoticeAccepted: z.literal(true, {
    errorMap: () => ({ message: "Please acknowledge the contact notice before submitting" }),
  }),
  marketingConsent: z.boolean().optional().default(false),
  website_url: z.string().max(0, "Spam detected").optional().or(z.literal("")), // Honeypot
});

export const retailEnquirySchema = baseEnquirySchema.extend({
  type: z.literal("RETAIL"),
});

export const generalEnquirySchema = baseEnquirySchema.extend({
  type: z.literal("GENERAL"),
  requirement: z.string().trim().min(5, "Please describe your enquiry").max(2000),
});

export const wholesaleItemSchema = z
  .object({
    productId: z.string().trim().max(64).optional().or(z.literal("")),
    freeText: z.string().trim().max(200).optional().or(z.literal("")),
    quantity: z.coerce.number().int("Quantity must be a whole number").positive("Quantity must be positive").max(100000).optional(),
    quantityUnit: z.string().trim().max(30).optional().or(z.literal("")),
  })
  .refine(
    (item) =>
      (item.productId && item.productId.trim().length > 0) ||
      (item.freeText && item.freeText.trim().length >= 2),
    {
      message: "Each wholesale item must specify a product or description",
      path: ["freeText"],
    }
  );

export const wholesaleEnquirySchema = baseEnquirySchema.extend({
  type: z.literal("WHOLESALE"),
  items: z.array(wholesaleItemSchema).max(20).optional(),
});

export const serviceEnquirySchema = baseEnquirySchema.extend({
  type: z.literal("SERVICE"),
  machineType: z.string().trim().max(120).optional().or(z.literal("")),
  brandModel: z.string().trim().max(160).optional().or(z.literal("")),
  issueText: z.string().trim().min(5, "Please describe the issue or spare part needed").max(2000),
});

export const publicEnquirySchema = z
  .discriminatedUnion("type", [
    retailEnquirySchema,
    wholesaleEnquirySchema,
    serviceEnquirySchema,
    generalEnquirySchema,
  ])
  .superRefine((data, ctx) => {
    if (
      data.preferredChannel === "email" &&
      (!data.email || data.email.trim().length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Email is required when email is selected as preferred contact method",
        path: ["email"],
      });
    }
    if (
      data.type === "WHOLESALE" &&
      (!data.items || data.items.length === 0) &&
      (!data.requirement || data.requirement.trim().length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please add at least one product or describe your wholesale requirement",
        path: ["requirement"],
      });
    }
  });

export type PublicEnquiryInput = z.infer<typeof publicEnquirySchema>;

export const SALES_STATUSES: EnquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "QUOTED",
  "FOLLOW_UP",
  "WON",
  "LOST",
  "CLOSED",
];

export const SERVICE_STATUSES: EnquiryStatus[] = [
  "RECEIVED",
  "ASSESSED",
  "IN_PROGRESS",
  "REFERRED",
  "RESOLVED",
  "CLOSED",
];

export function isValidStatusForType(type: EnquiryType, status: EnquiryStatus): boolean {
  if (type === "SERVICE") {
    return SERVICE_STATUSES.includes(status);
  }
  return SALES_STATUSES.includes(status);
}
