import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const actor = await getVerifiedActor();
  if (!actor || actor.role !== UserRole.OWNER) {
    redirect("/admin");
  }

  const reviews = await db.customerReview.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#153548]">Customer Reviews</h1>
        <p className="text-sm text-[#52646C]">
          Source-attributed ratings &amp; testimonials ({reviews.length} total).
        </p>
      </div>

      <div className="md:hidden space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="bg-white border border-[#DCE4E2] rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-sm text-[#172B36]">{r.customerName}</span>
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  r.isApproved
                    ? "bg-[#166B51]/15 text-[#166B51]"
                    : "bg-[#C5A063]/20 text-[#153548]"
                }`}
              >
                {r.isApproved ? "Approved" : "Pending"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-[#52646C]">
              <span>Rating: {r.rating} / 5</span>
              <span>Source: {r.source}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
            <tr>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Rating</th>
              <th className="px-4 py-3 font-semibold">Source</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE4E2]">
            {reviews.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-medium text-[#172B36]">{r.customerName}</td>
                <td className="px-4 py-3">{r.rating} / 5</td>
                <td className="px-4 py-3 text-[#52646C]">{r.source}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      r.isApproved
                        ? "bg-[#166B51]/15 text-[#166B51]"
                        : "bg-[#C5A063]/20 text-[#153548]"
                    }`}
                  >
                    {r.isApproved ? "Approved" : "Pending"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
