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
  const [enquiry, staffUsers] = await Promise.all([
    db.enquiry.findUnique({
      where: { id },
      include: {
        product: { select: { nameEn: true } },
        customer: { select: { email: true, preferredChannel: true } },
        items: {
          include: { product: { select: { nameEn: true, sku: true } } },
        },
        serviceRequest: {
          select: { machineType: true, brandModel: true, issueText: true },
        },
        activities: {
          orderBy: { createdAt: "desc" },
          include: { actor: { select: { name: true } } },
        },
      },
    }),
    actor.role === UserRole.OWNER
      ? db.user.findMany({
          where: { active: true },
          orderBy: { name: "asc" },
          select: { id: true, name: true, role: true },
        })
      : Promise.resolve([]),
  ]);

  if (!enquiry) notFound();
  if (actor.role === UserRole.STAFF && enquiry.assignedToId !== actor.id) {
    redirect("/admin/enquiries");
  }

  return (
    <AdminEnquiryDetail
      isOwner={actor.role === UserRole.OWNER}
      staffUsers={staffUsers}
      enquiry={{
        ...enquiry,
        customerId: enquiry.customerId,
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
