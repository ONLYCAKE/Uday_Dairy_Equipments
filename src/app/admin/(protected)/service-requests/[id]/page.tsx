import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { notFound, redirect } from "next/navigation";
import { EnquiryType, UserRole } from "@prisma/client";
import { AdminServiceDetailClient } from "@/components/admin/AdminServiceDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) redirect("/admin/login");

  const { id } = await params;
  const isOwner = actor.role === UserRole.OWNER;

  const [enquiry, staffUsers] = await Promise.all([
    db.enquiry.findUnique({
      where: { id },
      include: {
        serviceRequest: true,
        customer: {
          select: {
            id: true,
            email: true,
          },
        },
        activities: {
          orderBy: { createdAt: "desc" },
          include: { actor: { select: { name: true } } },
        },
      },
    }),
    isOwner
      ? db.user.findMany({
          where: { active: true },
          orderBy: { name: "asc" },
          select: { id: true, name: true, role: true },
        })
      : Promise.resolve([]),
  ]);

  if (!enquiry || enquiry.type !== EnquiryType.SERVICE || !enquiry.serviceRequest) {
    notFound();
  }
  if (!isOwner && enquiry.assignedToId !== actor.id) {
    redirect("/admin/service-requests");
  }

  const equipmentList = await db.customerEquipment.findMany({
    where: { customerId: enquiry.customerId },
    orderBy: { createdAt: "desc" },
    select: { id: true, equipmentName: true, brandModel: true },
  });

  const sr = enquiry.serviceRequest;
  return (
    <AdminServiceDetailClient
      isOwner={isOwner}
      staffUsers={staffUsers}
      equipmentList={equipmentList}
      service={{
        id: enquiry.id,
        reference: enquiry.reference,
        status: enquiry.status,
        customerId: enquiry.customerId,
        customerName: enquiry.customerName,
        customerPhone: enquiry.customerPhone,
        customerEmail: enquiry.customer.email,
        assignedToId: enquiry.assignedToId,
        machineType: sr.machineType,
        brandModel: sr.brandModel,
        issueText: sr.issueText,
        priority: sr.priority,
        equipmentId: sr.equipmentId,
        scheduledAt: sr.scheduledAt ? sr.scheduledAt.toISOString() : null,
        diagnosis: sr.diagnosis,
        workPerformed: sr.workPerformed,
        sparePartsNotes: sr.sparePartsNotes,
        estimatedCost: sr.estimatedCost ? sr.estimatedCost.toString() : null,
        finalCharge: sr.finalCharge ? sr.finalCharge.toString() : null,
        resolution: sr.resolution,
        activities: enquiry.activities.map((a) => ({
          id: a.id,
          action: a.action,
          note: a.note,
          createdAt: a.createdAt.toISOString(),
          actorName: a.actor?.name || null,
        })),
      }}
    />
  );
}
