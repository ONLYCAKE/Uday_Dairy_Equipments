"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  href: string;
  label: string;
}

export function AdminSidebarNav({
  actorName,
  actorRole,
  links,
  signOutSlot,
}: {
  actorName: string;
  actorRole: string;
  links: NavItem[];
  signOutSlot: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <aside className="w-full lg:w-64 bg-[#153548] text-white p-4 lg:p-5 flex flex-col justify-between shrink-0">
      <div>
        <div className="flex items-center justify-between pb-3 lg:pb-4 border-b border-white/15">
          <div>
            <h2 className="text-lg font-bold text-white">Uday Admin</h2>
            <p className="text-xs text-[#DCE4E2] mt-0.5">
              {actorName} ({actorRole})
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle navigation menu"
            className="lg:hidden px-3 py-1.5 rounded-lg border border-white/25 text-xs font-medium text-white hover:bg-white/10"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>

        <nav
          className={`${open ? "block" : "hidden"} lg:block mt-4 space-y-1 text-sm`}
        >
          {links.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block px-3 py-2 rounded-lg transition-colors ${
                  active ? "bg-white/15 font-semibold" : "hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className={`${open ? "block" : "hidden"} lg:block mt-4 pt-4 border-t border-white/15`}>
        {signOutSlot}
      </div>
    </aside>
  );
}
