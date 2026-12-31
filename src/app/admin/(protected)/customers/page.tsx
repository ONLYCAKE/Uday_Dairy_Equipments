import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { UserRole } from "@prisma/client";
import { AdminCustomersClient } from "@/components/admin/AdminCustomersClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const isOwner = actor.role === UserRole.OWNER;
  const staffUsers = isOwner
    ? await db.user.findMany({
        where: { active: true },
        orderBy: { name: "asc" },
        select: { id: true, name: true, role: true },
      })
    : [];

  return <AdminCustomersClient isOwner={isOwner} staffUsers={staffUsers} />;
}
