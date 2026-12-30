import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { AdminUsersClient } from "@/components/admin/AdminUsersClient";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const actor = await getVerifiedActor();
  if (!actor || actor.role !== UserRole.OWNER) {
    redirect("/admin");
  }

  const users = await db.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      active: true,
    },
  });

  return <AdminUsersClient initialUsers={users} />;
}
