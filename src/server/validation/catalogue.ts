import { z } from "zod";
import { PublicationStatus } from "@prisma/client";

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens");

export const categoryInputSchema = z.object({
  slug: slugSchema,
  nameEn: z.string().trim().min(2).max(120),
  nameGu: z.string().trim().max(120).optional().nullable(),
  descriptionEn: z.string().trim().max(1000).optional().nullable(),
  descriptionGu: z.string().trim().max(1000).optional().nullable(),
  parentId: z.string().trim().max(64).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  status: z.nativeEnum(PublicationStatus).default(PublicationStatus.DRAFT),
});

export const brandInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: slugSchema,
  status: z.nativeEnum(PublicationStatus).default(PublicationStatus.DRAFT),
});

export const productSpecInputSchema = z.object({
  labelEn: z.string().trim().min(1).max(120),
  labelGu: z.string().trim().max(120).optional().nullable(),
  valueEn: z.string().trim().min(1).max(240),
  valueGu: z.string().trim().max(240).optional().nullable(),
  unit: z.string().trim().max(40).optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  verified: z.boolean().default(false),
});

export const productInputSchema = z.object({
  categoryId: z.string().trim().min(1),
  brandId: z.string().trim().optional().nullable(),
  sku: z.string().trim().max(64).optional().nullable(),
  slug: slugSchema,
  nameEn: z.string().trim().min(2).max(160),
  nameGu: z.string().trim().max(160).optional().nullable(),
  model: z.string().trim().max(120).optional().nullable(),
  summaryEn: z.string().trim().max(500).optional().nullable(),
  summaryGu: z.string().trim().max(500).optional().nullable(),
  descriptionEn: z.string().trim().max(5000).optional().nullable(),
  descriptionGu: z.string().trim().max(5000).optional().nullable(),
  driveType: z.string().trim().max(80).optional().nullable(),
  capacityValue: z.coerce.number().positive().max(1000000).optional().nullable(),
  capacityUnit: z.string().trim().max(30).optional().nullable(),
  application: z.string().trim().max(240).optional().nullable(),
  supportScope: z.string().trim().max(500).optional().nullable(),
  availabilityNote: z.string().trim().max(240).optional().nullable(),
  sourceReview: z.string().trim().max(500).optional().nullable(),
  specs: z.array(productSpecInputSchema).max(50).optional(),
});

export const guideInputSchema = z.object({
  slug: slugSchema,
  titleEn: z.string().trim().min(2).max(200),
  titleGu: z.string().trim().max(200).optional().nullable(),
  bodyEn: z.string().trim().min(10).max(20000),
  bodyGu: z.string().trim().max(20000).optional().nullable(),
  publicationStatus: z.nativeEnum(PublicationStatus).default(PublicationStatus.DRAFT),
});
