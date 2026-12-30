import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const actor = await getVerifiedActor();
  if (!actor || actor.role !== UserRole.OWNER) {
    redirect("/admin");
  }

  const settings = await db.siteSettings.findMany({
    orderBy: { key: "asc" },
    select: { key: true, value: true, verified: true },
  });

  return <AdminSettingsClient initialSettings={settings} />;
}
