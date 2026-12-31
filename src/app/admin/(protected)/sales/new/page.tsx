import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { UserRole } from "@prisma/client";
import Link from "next/link";
import { AdminSaleForm } from "@/components/admin/AdminSaleForm";

export const dynamic = "force-dynamic";

export default async function NewSalePage() {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const isOwner = actor.role === UserRole.OWNER;
  const [customers, products] = await Promise.all([
    db.customer.findMany({
      where: isOwner
        ? undefined
        : {
            OR: [
              { assignedToId: actor.id },
              { enquiries: { some: { assignedToId: actor.id } } },
            ],
          },
      orderBy: { name: "asc" },
      take: 100,
      select: { id: true, name: true, normalizedPhone: true },
    }),
    db.product.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { nameEn: "asc" },
      select: { id: true, nameEn: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/sales" className="text-xs text-[#16745B] hover:underline">
          &larr; Back to Sales Register
        </Link>
        <h1 className="text-2xl font-bold text-[#153548] mt-1">Record Confirmed Sale</h1>
      </div>
      <AdminSaleForm customers={customers} products={products} isOwner={isOwner} />
    </div>
  );
}
