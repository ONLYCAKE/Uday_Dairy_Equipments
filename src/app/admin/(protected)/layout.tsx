import { redirect } from "next/navigation";
import { getVerifiedActor } from "@/server/auth/guards";
import { signOut } from "@/auth";
import type { Metadata } from "next";
import { AdminSidebarNav } from "@/components/admin/AdminSidebarNav";
import { AdminCrossTabSync } from "@/components/admin/AdminCrossTabSync";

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

  const links = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/pipeline", label: "Sales Pipeline" },
    { href: "/admin/enquiries", label: "Enquiries & CRM" },
    { href: "/admin/quotations", label: "Quotations" },
    { href: "/admin/follow-ups", label: "Follow-ups" },
    { href: "/admin/customers", label: "Customers" },
    ...(actor.role === "OWNER"
      ? [
          { href: "/admin/products", label: "Products & Drafts" },
          { href: "/admin/settings", label: "Business Settings" },
          { href: "/admin/reviews", label: "Customer Reviews" },
          { href: "/admin/users", label: "Staff & Users" },
        ]
      : []),
  ];

  const signOutForm = (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/admin/login" });
      }}
    >
      <button
        type="submit"
        className="w-full text-left px-3 py-2 rounded-lg text-sm text-[#DCE4E2] hover:bg-white/10"
      >
        Sign Out
      </button>
    </form>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F6F7F4]">
      <AdminCrossTabSync />
      <AdminSidebarNav
        actorName={actor.name}
        actorRole={actor.role}
        links={links}
        signOutSlot={signOutForm}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-10 min-w-0">{children}</main>
    </div>
  );
}
