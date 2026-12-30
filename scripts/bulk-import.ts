import { PrismaClient, PublicationStatus } from "@prisma/client";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { uploadProductImage } from "../src/server/storage";

const prisma = new PrismaClient();

interface ManifestSpec {
  labelEn: string;
  valueEn: string;
  unit: string | null;
  publishAfterBatchOwnerAttestation?: boolean;
}

interface ManifestMedia {
  path: string;
  altEn: string;
  sortOrder: number;
}

interface ManifestProduct {
  sku: string;
  slug: string;
  nameEn: string;
  categorySlug: string;
  summaryEn?: string;
  descriptionEn?: string;
  application?: string;
  availabilityNote?: string;
  sourceReview?: string;
  capacityValue?: number;
  capacityUnit?: string;
  importDisposition?: string;
  specifications?: ManifestSpec[];
  media?: ManifestMedia[];
}

async function main() {
  const shouldPublish = process.argv.includes("--publish");
  const manifestPath = path.join(process.cwd(), "Uday_Catalogue_Bulk_Import", "manifest.json");
  const raw = await readFile(manifestPath, "utf8");
  const manifest = JSON.parse(raw) as { products: ManifestProduct[] };

  const categories = await prisma.category.findMany({ select: { id: true, slug: true } });
  const catMap = new Map(categories.map((c) => [c.slug, c.id]));

  let imported = 0;
  let uploadedImages = 0;
  let published = 0;
  let held = 0;

  for (const item of manifest.products) {
    const categoryId = catMap.get(item.categorySlug);
    if (!categoryId) {
      console.warn(`Skipping ${item.sku}: unknown category ${item.categorySlug}`);
      continue;
    }

    const isHold =
      item.importDisposition === "HOLD" ||
      (item.sourceReview ? /\bHOLD\b/i.test(item.sourceReview) : false);

    const product = await prisma.product.upsert({
      where: { sku: item.sku },
      update: {
        nameEn: item.nameEn,
        slug: item.slug,
        summaryEn: item.summaryEn || null,
        descriptionEn: item.descriptionEn || null,
        application: item.application || null,
        availabilityNote: item.availabilityNote || null,
        sourceReview: item.sourceReview || null,
        capacityValue: item.capacityValue ?? null,
        capacityUnit: item.capacityUnit || null,
      },
      create: {
        sku: item.sku,
        slug: item.slug,
        nameEn: item.nameEn,
        categoryId,
        summaryEn: item.summaryEn || null,
        descriptionEn: item.descriptionEn || null,
        application: item.application || null,
        availabilityNote: item.availabilityNote || null,
        sourceReview: item.sourceReview || null,
        capacityValue: item.capacityValue ?? null,
        capacityUnit: item.capacityUnit || null,
        publicationStatus: PublicationStatus.DRAFT,
      },
    });
    imported++;

    if (item.specifications && item.specifications.length > 0) {
      await prisma.productSpec.deleteMany({ where: { productId: product.id } });
      await prisma.productSpec.createMany({
        data: item.specifications.map((s, idx) => ({
          productId: product.id,
          labelEn: s.labelEn,
          valueEn: s.valueEn,
          unit: s.unit || null,
          sortOrder: idx,
          verified: !isHold && Boolean(s.publishAfterBatchOwnerAttestation),
        })),
      });
    }

    if (item.media && item.media.length > 0) {
      const existingMedia = await prisma.productMedia.findMany({
        where: { productId: product.id },
        select: { id: true, sortOrder: true },
      });

      for (const m of item.media) {
        const alreadyExists = existingMedia.some((em) => em.sortOrder === m.sortOrder);
        if (alreadyExists) continue;

        const filePath = path.join(process.cwd(), "Uday_Catalogue_Bulk_Import", m.path);
        const buf = await readFile(filePath).catch(() => null);
        if (!buf) continue;

        const stored = await uploadProductImage(buf, product.id);
        await prisma.productMedia.create({
          data: {
            productId: product.id,
            providerKey: stored.providerKey,
            url: stored.url,
            altEn: m.altEn,
            sortOrder: m.sortOrder,
            isApproved: !isHold && item.importDisposition === "READY_FOR_BATCH_OWNER_APPROVAL",
            source: "bulk_import",
          },
        });
        uploadedImages++;
      }
    }

    if (shouldPublish && !isHold && item.importDisposition === "READY_FOR_BATCH_OWNER_APPROVAL") {
      await prisma.product.update({
        where: { id: product.id },
        data: {
          publicationStatus: PublicationStatus.PUBLISHED,
          publishedAt: new Date(),
          reviewedAt: new Date(),
        },
      });
      published++;
    } else if (isHold) {
      held++;
    }
  }

  console.log(
    JSON.stringify({ imported, uploadedImages, published, held }, null, 2)
  );
}

main()
  .catch((err) => {
    console.error("Bulk import failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
