"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  FileText,
  Inbox,
  Kanban,
  LayoutDashboard,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Star,
  UserCog,
  Users,
} from "lucide-react";
import { broadcastAdminSignOut } from "./AdminCrossTabSync";

interface NavItem {
  href: string;
  label: string;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "/admin": LayoutDashboard,
  "/admin/pipeline": Kanban,
  "/admin/enquiries": Inbox,
  "/admin/quotations": FileText,
  "/admin/follow-ups": CalendarClock,
  "/admin/customers": Users,
  "/admin/products": Package,
  "/admin/settings": Settings,
  "/admin/reviews": Star,
  "/admin/users": UserCog,
};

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
  const [collapsed, setCollapsed] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const pathname = usePathname();

  return (
    <aside
      className={`w-full ${
        collapsed ? "lg:w-16" : "lg:w-64"
      } lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-[#153548] text-white p-4 flex flex-col justify-between shrink-0 transition-all duration-200`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 pb-3 lg:pb-4 border-b border-white/15">
          {!collapsed && (
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-white truncate">Uday Admin</h2>
              <p className="text-xs text-[#DCE4E2] mt-0.5 truncate">
                {actorName} ({actorRole})
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:inline-flex items-center justify-center p-1.5 rounded-lg border border-white/20 text-white hover:bg-white/10 shrink-0 mx-auto"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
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
            const Icon = ICON_MAP[item.href] ?? FileText;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                onClick={() => setOpen(false)}
                className={`flex items-center ${
                  collapsed ? "justify-center px-2" : "gap-2.5 px-3"
                } py-2 rounded-lg transition-colors ${
                  active ? "bg-white/15 font-semibold" : "hover:bg-white/10"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div
        onSubmitCapture={(e) => {
          if (!confirmed) {
            e.preventDefault();
            setConfirmSignOut(true);
          }
        }}
        className={`${open ? "block" : "hidden"} ${
          collapsed ? "lg:hidden" : "lg:block"
        } mt-4 pt-4 border-t border-white/15`}
      >
        {signOutSlot}
      </div>

      {confirmSignOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-[#153548] shadow-xl space-y-4">
            <h3 className="text-base font-bold">Sign Out</h3>
            <p className="text-sm text-[#52646C]">
              Are you sure you want to sign out of Uday Admin?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSignOut(false)}
                className="h-9 px-4 rounded-lg border border-[#DCE4E2] text-xs font-semibold text-[#153548] hover:bg-[#F6F7F4]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(true);
                  setConfirmSignOut(false);
                  broadcastAdminSignOut();
                  const form = document.querySelector<HTMLFormElement>(
                    'aside form button[type="submit"]'
                  )?.closest("form");
                  form?.requestSubmit();
                }}
                className="h-9 px-4 rounded-lg bg-[#A82D35] text-white text-xs font-semibold hover:bg-[#8E232A]"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
