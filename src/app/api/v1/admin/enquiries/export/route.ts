import { NextResponse } from "next/server";
import { db } from "@/server/db";
import { requireOwner } from "@/server/auth/guards";
import { escapeCsvCell } from "@/lib/utils/format";

export async function GET() {
  const { actor, errorResponse } = await requireOwner();
  if (errorResponse) return errorResponse;

  const enquiries = await db.enquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 5000,
    include: {
      product: { select: { nameEn: true } },
      assignedTo: { select: { name: true } },
    },
  });

  const headers = [
    "Reference",
    "Type",
    "Status",
    "Customer Name",
    "Phone",
    "District",
    "Product",
    "Requirement",
    "Assigned To",
    "Created At (UTC)",
  ];

  const rows = enquiries.map((e) => [
    e.reference,
    e.type,
    e.status,
    e.customerName,
    e.customerPhone,
    e.customerDistrict || "",
    e.product?.nameEn || "",
    e.requirement || "",
    e.assignedTo?.name || "",
    e.createdAt.toISOString(),
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n");

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      action: "ENQUIRIES_EXPORTED",
      entity: "Enquiry",
      entityId: "bulk",
      redactedMetadata: JSON.stringify({ count: enquiries.length }),
    },
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="uday-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
