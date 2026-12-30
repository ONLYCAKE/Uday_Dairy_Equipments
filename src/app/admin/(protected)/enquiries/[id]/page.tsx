import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { notFound, redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { AdminEnquiryDetail } from "@/components/admin/AdminEnquiryDetail";

export const dynamic = "force-dynamic";

export default async function AdminEnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) redirect("/admin/login");

  const { id } = await params;
  const enquiry = await db.enquiry.findUnique({
    where: { id },
    include: {
      product: { select: { nameEn: true } },
      serviceRequest: {
        select: { machineType: true, brandModel: true, issueText: true },
      },
      activities: {
        orderBy: { createdAt: "desc" },
        include: { actor: { select: { name: true } } },
      },
    },
  });

  if (!enquiry) notFound();
  if (actor.role === UserRole.STAFF && enquiry.assignedToId !== actor.id) {
    redirect("/admin/enquiries");
  }

  return (
    <AdminEnquiryDetail
      enquiry={{
        ...enquiry,
        nextFollowUpAt: enquiry.nextFollowUpAt
          ? enquiry.nextFollowUpAt.toISOString()
          : null,
        activities: enquiry.activities.map((a) => ({
          ...a,
          createdAt: a.createdAt.toISOString(),
        })),
      }}
    />
  );
}
