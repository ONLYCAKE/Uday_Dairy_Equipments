import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { Prisma, SaleStatus, UserRole } from "@prisma/client";

const mockRequireAuth = vi.fn();
const mockFindUnique = vi.fn();
const mockTransaction = vi.fn();

vi.mock("@/server/auth/guards", () => ({
  requireAuth: () => mockRequireAuth(),
}));

vi.mock("@/server/db", () => ({
  db: {
    sale: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
    },
    $transaction: (...args: unknown[]) => mockTransaction(...args),
  },
}));

import { GET, PATCH } from "@/app/api/v1/admin/sales/[id]/route";

describe("sales/[id] API regression", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireAuth.mockResolvedValue({
      actor: { id: "owner-1", role: UserRole.OWNER },
      errorResponse: null,
    });
    mockFindUnique.mockResolvedValue({
      id: "sale-1",
      status: SaleStatus.CONFIRMED,
      assignedToId: "owner-1",
      grandTotal: new Prisma.Decimal("1000.00"),
      paidTotal: new Prisma.Decimal("0.00"),
    });
  });

  it("returns 500 (never 200) when ADD_PAYMENT transaction fails with DB error", async () => {
    mockTransaction.mockRejectedValueOnce(new Error("DB connection lost"));
    const req = new NextRequest("http://localhost/api/v1/admin/sales/sale-1", {
      method: "PATCH",
      body: JSON.stringify({ action: "ADD_PAYMENT", amount: 500 }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: "sale-1" }) });
    expect(res.status).toBe(500);
  });

  it("returns 500 (never 200) when REVERSE_PAYMENT transaction fails with DB error", async () => {
    mockTransaction.mockRejectedValueOnce(new Error("DB deadlock"));
    const req = new NextRequest("http://localhost/api/v1/admin/sales/sale-1", {
      method: "PATCH",
      body: JSON.stringify({
        action: "REVERSE_PAYMENT",
        paymentId: "pay-1",
        cancellationReason: "Duplicate",
      }),
    });
    const res = await PATCH(req, { params: Promise.resolve({ id: "sale-1" }) });
    expect(res.status).toBe(500);
  });

  it("omits purchaseCost from STAFF GET response", async () => {
    mockRequireAuth.mockResolvedValueOnce({
      actor: { id: "staff-1", role: UserRole.STAFF },
      errorResponse: null,
    });
    mockFindUnique.mockResolvedValueOnce({
      id: "sale-1",
      assignedToId: "staff-1",
      items: [{ id: "item-1", nameEn: "Cream Separator", unitPrice: "1000" }],
    });
    const req = new NextRequest("http://localhost/api/v1/admin/sales/sale-1");
    const res = await GET(req, { params: Promise.resolve({ id: "sale-1" }) });
    expect(res.status).toBe(200);
    const selectArg = mockFindUnique.mock.calls[0][0].include.items.select;
    expect(selectArg.purchaseCost).toBeUndefined();
  });
});
