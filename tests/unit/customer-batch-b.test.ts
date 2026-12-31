import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { UserRole } from "@prisma/client";

const mockRequireOwner = vi.fn();
const mockFindUnique = vi.fn();

vi.mock("@/server/auth/guards", () => ({
  requireOwner: () => mockRequireOwner(),
  requireAuth: () => mockRequireOwner(),
}));

vi.mock("@/server/db", () => ({
  db: {
    customer: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
    },
  },
}));

import { POST as mergePost } from "@/app/api/v1/admin/customers/merge/route";
import { POST as lifecyclePost } from "@/app/api/v1/admin/customers/[id]/lifecycle/route";

describe("Customer Batch B (Lifecycle & Merge)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireOwner.mockResolvedValue({
      actor: { id: "owner-1", role: UserRole.OWNER },
      errorResponse: null,
    });
  });

  it("rejects self-merge with 400", async () => {
    const req = new NextRequest("http://localhost/api/v1/admin/customers/merge", {
      method: "POST",
      body: JSON.stringify({
        sourceId: "cust-1",
        targetId: "cust-1",
        reason: "Duplicate",
      }),
    });
    const res = await mergePost(req);
    expect(res.status).toBe(400);
  });

  it("requires archive reason when setting lifecycleStatus to ARCHIVED", async () => {
    mockFindUnique.mockResolvedValueOnce({ id: "cust-1" });
    const req = new NextRequest("http://localhost/api/v1/admin/customers/cust-1/lifecycle", {
      method: "POST",
      body: JSON.stringify({ lifecycleStatus: "ARCHIVED" }),
    });
    const res = await lifecyclePost(req, { params: Promise.resolve({ id: "cust-1" }) });
    expect(res.status).toBe(400);
  });
});
