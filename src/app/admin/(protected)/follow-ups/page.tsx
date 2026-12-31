import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { UserRole } from "@prisma/client";
import { AdminFollowUpsClient } from "@/components/admin/AdminFollowUpsClient";

export const dynamic = "force-dynamic";

export default async function AdminFollowUpsPage() {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const isOwner = actor.role === UserRole.OWNER;

  const [customers, staffUsers] = await Promise.all([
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
    isOwner
      ? db.user.findMany({
          where: { active: true },
          orderBy: { name: "asc" },
          select: { id: true, name: true, role: true },
        })
      : Promise.resolve([]),
  ]);

  return (
    <AdminFollowUpsClient
      customers={customers}
      staffUsers={staffUsers}
      isOwner={isOwner}
    />
  );
}
