import type { MetadataRoute } from "next";
import { db } from "@/server/db";
import { PublicationStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/products",
    "/wholesale",
    "/service",
    "/about",
    "/contact",
    "/privacy",
    "/gu",
    "/gu/products",
    "/gu/wholesale",
    "/gu/service",
    "/gu/about",
    "/gu/contact",
    "/gu/privacy",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  try {
    const [categories, products] = await Promise.all([
      db.category.findMany({
        where: { status: PublicationStatus.PUBLISHED },
        select: { slug: true, updatedAt: true },
      }),
      db.product.findMany({
        where: {
          publicationStatus: PublicationStatus.PUBLISHED,
          category: { status: PublicationStatus.PUBLISHED },
        },
        select: {
          slug: true,
          updatedAt: true,
          category: { select: { slug: true } },
        },
      }),
    ]);

    const categoryRoutes = categories.map((c) => ({
      url: `${baseUrl}/products/${c.slug}`,
      lastModified: c.updatedAt,
    }));

    const productRoutes = products.map((p) => ({
      url: `${baseUrl}/products/${p.category.slug}/${p.slug}`,
      lastModified: p.updatedAt,
    }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
