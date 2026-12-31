import Link from "next/link";
import { redirect } from "next/navigation";
import { getVerifiedActor } from "@/server/auth/guards";
import { signOut } from "@/auth";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getVerifiedActor();
  if (!actor) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F6F7F4]">
      <aside className="w-full lg:w-64 bg-[#153548] text-white p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="pb-4 border-b border-white/15">
            <h2 className="text-lg font-bold text-white">Uday Admin</h2>
            <p className="text-xs text-[#DCE4E2] mt-0.5">
              {actor.name} ({actor.role})
            </p>
          </div>
          <nav className="mt-4 space-y-1 text-sm">
            <Link href="/admin" className="block px-3 py-2 rounded-lg hover:bg-white/10">
              Dashboard
            </Link>
            <Link href="/admin/pipeline" className="block px-3 py-2 rounded-lg hover:bg-white/10">
              Sales Pipeline
            </Link>
            <Link href="/admin/enquiries" className="block px-3 py-2 rounded-lg hover:bg-white/10">
              Enquiries &amp; CRM
            </Link>
            <Link href="/admin/quotations" className="block px-3 py-2 rounded-lg hover:bg-white/10">
              Quotations
            </Link>
            <Link href="/admin/follow-ups" className="block px-3 py-2 rounded-lg hover:bg-white/10">
              Follow-ups
            </Link>
            <Link href="/admin/customers" className="block px-3 py-2 rounded-lg hover:bg-white/10">
              Customers
            </Link>
            {actor.role === "OWNER" && (
              <>
                <Link href="/admin/products" className="block px-3 py-2 rounded-lg hover:bg-white/10">
                  Products &amp; Drafts
                </Link>
                <Link href="/admin/settings" className="block px-3 py-2 rounded-lg hover:bg-white/10">
                  Business Settings
                </Link>
                <Link href="/admin/reviews" className="block px-3 py-2 rounded-lg hover:bg-white/10">
                  Customer Reviews
                </Link>
                <Link href="/admin/users" className="block px-3 py-2 rounded-lg hover:bg-white/10">
                  Staff &amp; Users
                </Link>
              </>
            )}
          </nav>
        </div>

        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/admin/login" });
          }}
          className="mt-6 pt-4 border-t border-white/15"
        >
          <button
            type="submit"
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-[#DCE4E2] hover:bg-white/10"
          >
            Sign Out
          </button>
        </form>
      </aside>

      <main className="flex-1 p-6 lg:p-10">{children}</main>
    </div>
  );
}
