import { redirect } from "next/navigation";
import { CustomerLifecycle, UserRole } from "@prisma/client";
import { getVerifiedActor } from "@/server/auth/guards";
import { db } from "@/server/db";
import {
  AdminCustomerDuplicatesClient,
  type DuplicateGroup,
} from "@/components/admin/AdminCustomerDuplicatesClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomerDuplicatesPage() {
  const actor = await getVerifiedActor();
  if (!actor) redirect("/admin/login");
  if (actor.role !== UserRole.OWNER) {
    redirect("/admin/customers");
  }

  const customers = await db.customer.findMany({
    where: {
      lifecycleStatus: { not: CustomerLifecycle.ARCHIVED },
      normalizedPhone: { not: "" },
    },
    orderBy: [{ normalizedPhone: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      name: true,
      businessName: true,
      normalizedPhone: true,
      email: true,
      lifecycleStatus: true,
      _count: {
        select: {
          enquiries: true,
          Sale: true,
        },
      },
    },
  });

  const byPhone = new Map<string, DuplicateGroup["customers"]>();
  for (const c of customers) {
    const list = byPhone.get(c.normalizedPhone) ?? [];
    list.push(c);
    byPhone.set(c.normalizedPhone, list);
  }

  const groups: DuplicateGroup[] = [];
  for (const [normalizedPhone, list] of byPhone.entries()) {
    if (list.length > 1) {
      groups.push({ normalizedPhone, customers: list });
    }
  }

  return <AdminCustomerDuplicatesClient groups={groups} />;
}
