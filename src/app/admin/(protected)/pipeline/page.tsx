import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { EnquiryType, UserRole } from "@prisma/client";
import { AdminPipelineClient } from "@/components/admin/AdminPipelineClient";

export const dynamic = "force-dynamic";

export default async function AdminPipelinePage() {
  const actor = await getVerifiedActor();
  if (!actor) return null;

  const where = {
    type: { not: EnquiryType.SERVICE },
    ...(actor.role === UserRole.STAFF ? { assignedToId: actor.id } : {}),
  };

  const leads = await db.enquiry.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    take: 200,
    select: {
      id: true,
      reference: true,
      customerName: true,
      customerDistrict: true,
      status: true,
      product: { select: { nameEn: true } },
    },
  });

  return <AdminPipelineClient initialLeads={leads} />;
}
