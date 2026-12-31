import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { UserRole } from "@prisma/client";
import { AdminCommunicationsClient } from "@/components/admin/AdminCommunicationsClient";

export const dynamic = "force-dynamic";

export default async function AdminCommunicationsPage() {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const isOwner = actor.role === UserRole.OWNER;
  const customers = await db.customer.findMany({
    where: isOwner
      ? undefined
      : {
          OR: [
            { assignedToId: actor.id },
            { enquiries: { some: { assignedToId: actor.id } } },
          ],
        },
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      normalizedPhone: true,
      email: true,
      businessName: true,
      district: true,
      preferredLanguage: true,
      preferredChannel: true,
    },
  });

  return (
    <AdminCommunicationsClient
      customers={customers}
      staffName={actor.name}
      isOwner={isOwner}
    />
  );
}
