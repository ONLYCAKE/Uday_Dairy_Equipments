import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { notFound, redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { AdminCustomerDetailClient } from "@/components/admin/AdminCustomerDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getVerifiedActor();
  if (!actor) redirect("/admin/login");

  const { id } = await params;
  const isOwner = actor.role === UserRole.OWNER;

  const [customer, quotations, equipment, staffUsers, products, auditLogs] = await Promise.all([
    db.customer.findUnique({
      where: { id },
      include: {
        assignedTo: { select: { id: true, name: true } },
        enquiries: {
          where: isOwner ? undefined : { assignedToId: actor.id },
          orderBy: { createdAt: "desc" },
          include: {
            product: { select: { nameEn: true } },
            items: {
              include: { product: { select: { nameEn: true } } },
            },
            serviceRequest: {
              select: { machineType: true, brandModel: true, issueText: true },
            },
          },
        },
        followUps: {
          where: isOwner ? undefined : { assignedToId: actor.id },
          orderBy: { dueAt: "asc" },
        },
      },
    }),
    db.quotation.findMany({
      where: {
        customerId: id,
        ...(isOwner ? {} : { assignedToId: actor.id }),
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        reference: true,
        status: true,
        grandTotal: true,
        createdAt: true,
      },
    }),
    db.customerEquipment.findMany({
      where: { customerId: id },
      orderBy: { createdAt: "desc" },
    }),
    isOwner
      ? db.user.findMany({
          where: { active: true },
          orderBy: { name: "asc" },
          select: { id: true, name: true, role: true },
        })
      : Promise.resolve([]),
    db.product.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { nameEn: "asc" },
      select: { id: true, nameEn: true, sku: true },
    }),
    db.auditLog.findMany({
      where: { entity: "Customer", entityId: id },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { actor: { select: { name: true } } },
    }),
  ]);

  if (!customer) notFound();
  if (
    !isOwner &&
    customer.assignedToId !== actor.id &&
    customer.enquiries.length === 0
  ) {
    redirect("/admin/customers");
  }

  return (
    <AdminCustomerDetailClient
      isOwner={isOwner}
      staffUsers={staffUsers}
      products={products}
      customer={{
        ...customer,
        phone: customer.normalizedPhone,
        enquiries: customer.enquiries.map((e) => ({
          ...e,
          createdAt: e.createdAt.toISOString(),
        })),
        quotations: quotations.map((q) => ({
          ...q,
          grandTotal: q.grandTotal.toString(),
          createdAt: q.createdAt.toISOString(),
        })),
        followUps: customer.followUps.map((f) => ({
          ...f,
          dueAt: f.dueAt.toISOString(),
        })),
        equipment: equipment.map((eq) => ({
          ...eq,
          purchaseDate: eq.purchaseDate ? eq.purchaseDate.toISOString() : null,
          createdAt: eq.createdAt.toISOString(),
          updatedAt: eq.updatedAt.toISOString(),
        })),
        activities: auditLogs.map((a) => ({
          id: a.id,
          action: a.action,
          note: a.redactedMetadata || null,
          createdAt: a.createdAt.toISOString(),
          actorName: a.actor?.name || null,
        })),
      }}
    />
  );
}
