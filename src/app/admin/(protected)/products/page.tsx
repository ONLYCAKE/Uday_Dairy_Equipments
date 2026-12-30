import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const actor = await getVerifiedActor();
  if (!actor || actor.role !== UserRole.OWNER) {
    redirect("/admin");
  }

  const [products, categories] = await Promise.all([
    db.product.findMany({
      orderBy: [{ publicationStatus: "asc" }, { nameEn: "asc" }],
      select: {
        id: true,
        sku: true,
        slug: true,
        nameEn: true,
        publicationStatus: true,
        category: { select: { id: true, nameEn: true } },
      },
    }),
    db.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, nameEn: true },
    }),
  ]);

  return <AdminProductsClient initialProducts={products} categories={categories} />;
}
