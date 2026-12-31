import { db } from "@/server/db";
import { getVerifiedActor } from "@/server/auth/guards";
import { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";
import Link from "next/link";
import { DEFAULT_TEMPLATES } from "@/lib/communication/templates";

export const dynamic = "force-dynamic";

export default async function AdminTemplatesPage() {
  const actor = await getVerifiedActor();
  if (!actor) redirect("/admin/login");
  if (actor.role !== UserRole.OWNER) redirect("/admin/communications");

  const count = await db.communicationTemplate.count();
  if (count === 0) {
    await db.communicationTemplate.createMany({ data: DEFAULT_TEMPLATES });
  }

  const templates = await db.communicationTemplate.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <Link href="/admin/communications" className="text-xs text-[#16745B] hover:underline">
          &larr; Back to Communication Centre
        </Link>
        <h1 className="text-2xl font-bold text-[#153548] mt-1">
          Message Templates (EN / GU)
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((t) => (
          <div key={t.id} className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-[#153548] text-sm">{t.name}</h2>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F6F7F4] text-[#153548]">
                {t.channel}
              </span>
            </div>
            <p className="text-xs text-[#52646C]">{t.bodyEn}</p>
            <p className="text-xs text-[#16745B]">{t.bodyGu}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
