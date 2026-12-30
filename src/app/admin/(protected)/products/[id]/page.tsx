import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { notFound, redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { AdminProductEditor } from "@/components/admin/AdminProductEditor";

export const dynamic = "force-dynamic";

export default async function AdminProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor || actor.role !== UserRole.OWNER) {
    redirect("/admin");
  }

  const { id } = await params;
  const product = await db.product.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, slug: true, nameEn: true } },
      media: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!product) notFound();

  return <AdminProductEditor product={product} />;
}
