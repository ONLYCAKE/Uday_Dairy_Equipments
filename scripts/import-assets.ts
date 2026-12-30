import { PrismaClient, PublicationStatus } from "@prisma/client";
import { mkdir, copyFile } from "node:fs/promises";
import path from "node:path";

const prisma = new PrismaClient();

/**
 * Safe, idempotent asset import script.
 * Maps candidate images from private `assets/` to `public/uploads/candidates/`
 * for owner review in the admin panel without auto-publishing any product.
 */
async function main() {
  const candidatesDir = path.join(process.cwd(), "public", "uploads", "candidates");
  await mkdir(candidatesDir, { recursive: true });

  const mappings: Array<{ sku: string; file: string; alt: string }> = [
    { sku: "UDE-P01", file: "cream saparater 1.jpg", alt: "Milk cream separator candidate" },
    { sku: "UDE-P16", file: "lectoscan1.jpg", alt: "Milk analyser candidate" },
    { sku: "UDE-P17", file: "mavamakingmachin.webp", alt: "Khoya / mawa making machine candidate" },
    { sku: "UDE-P19", file: "centrifugal.jpg", alt: "Centrifuge for milk fat testing candidate" },
    { sku: "UDE-P20", file: "panner press.webp", alt: "Manual paneer press candidate" },
    { sku: "UDE-P21", file: "milk-testing-butyrometer.webp", alt: "Milk testing butyrometer candidate" },
    { sku: "UDE-P23", file: "Heating vessel.webp", alt: "Stainless steel heating vessel candidate" },
    { sku: "UDE-P24", file: "milk-storage-tub.webp", alt: "Milk storage tub candidate" },
    { sku: "UDE-P25", file: "plastic-milk-stainer.webp", alt: "Plastic milk strainer candidate" },
    { sku: "UDE-P26", file: "milk-digital-thermometer.webp", alt: "Digital milk thermometer candidate" },
    { sku: "UDE-P31", file: "Valonu.jpg", alt: "Valona churning equipment candidate" },
  ];

  let imported = 0;
  for (const m of mappings) {
    const product = await prisma.product.findUnique({
      where: { sku: m.sku },
      select: { id: true, publicationStatus: true },
    });
    if (!product || product.publicationStatus === PublicationStatus.PUBLISHED) {
      continue;
    }

    const src = path.join(process.cwd(), "assets", m.file);
    const safeName = m.file.replace(/\s+/g, "-").toLowerCase();
    const dest = path.join(candidatesDir, safeName);

    try {
      await copyFile(src, dest);
      const providerKey = `candidates/${safeName}`;
      await prisma.productMedia.upsert({
        where: { providerKey },
        update: {},
        create: {
          productId: product.id,
          providerKey,
          url: `/uploads/${providerKey}`,
          altEn: m.alt,
          isApproved: false, // Requires explicit owner approval before publishing
          source: "assets_import",
        },
      });
      imported++;
    } catch {
      // Skip missing source file
    }
  }

  console.log(`Asset import complete: ${imported} candidate media records staged (unapproved).`);
}

main()
  .catch((err) => {
    console.error("Asset import failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
