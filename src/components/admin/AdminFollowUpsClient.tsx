"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Phone,
  MessageSquare,
  Mail,
  CheckCircle2,
  Calendar,
  List,
  Loader2,
  XCircle,
  Clock,
  Edit2,
} from "lucide-react";
import {
  FollowUpFormModal,
  FollowUpCustomerOption,
  FollowUpStaffOption,
  FollowUpFormInitial,
} from "./FollowUpFormModal";

interface FollowUpRow {
  id: string;
  customerId: string;
  enquiryId: string | null;
  quotationId: string | null;
  title: string;
  description: string | null;
  dueAt: string;
  priority: string;
  contactMethod: string;
  status: string;
  outcome: string | null;
  completionNotes: string | null;
  cancellationReason: string | null;
  customer: {
    id: string;
    name: string;
    normalizedPhone: string;
    email: string | null;
  };
  assignedTo: { id: string; name: string } | null;
}

const OUTCOMES = [
  "Interested",
  "Not interested",
  "No response",
  "Callback requested",
  "Quotation requested",
  "Negotiation ongoing",
  "Purchase confirmed",
  "Service required",
  "Other",
];

export function AdminFollowUpsClient({
  customers,
  staffUsers,
  isOwner,
}: {
  customers: FollowUpCustomerOption[];
  staffUsers: FollowUpStaffOption[];
  isOwner: boolean;
}) {
  const [tab, setTab] = useState("today");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [q, setQ] = useState("");
  const [priority, setPriority] = useState("");
  const [assignedToId, setAssignedToId] = useState("");

  const [tasks, setTasks] = useState<FollowUpRow[]>([]);
  const [counts, setCounts] = useState({
    today: 0,
    overdue: 0,
    upcoming: 0,
    completed: 0,
    cancelled: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<FollowUpFormInitial | null>(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ tab });
      if (q.trim()) params.set("q", q.trim());
      if (priority) params.set("priority", priority);
      if (assignedToId && isOwner) params.set("assignedToId", assignedToId);

      const res = await fetch(`/api/v1/admin/follow-ups?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Failed to load follow-ups.");
      } else {
        setTasks(json.data || []);
        if (json.meta?.counts) setCounts(json.meta.counts);
      }
    } catch {
      setError("Network error while loading follow-ups.");
    } finally {
      setLoading(false);
    }
  }, [tab, q, priority, assignedToId, isOwner]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  async function handleComplete(task: FollowUpRow) {
    const outcome = window.prompt(
      `Enter outcome (${OUTCOMES.join(", ")}):`,
      "Interested"
    );
    if (!outcome) return;
    const notes = window.prompt("Completion notes (optional):") || "";
    const res = await fetch("/api/v1/admin/follow-ups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: task.id,
        action: "COMPLETE",
        outcome,
        completionNotes: notes,
      }),
    });
    if (res.ok) fetchTasks();
  }

  async function handleReschedule(task: FollowUpRow) {
    const newDate = window.prompt(
      "Enter new date (YYYY-MM-DD):",
      new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
    );
    if (!newDate) return;
    const reason = window.prompt("Reason for rescheduling (optional):") || "";
    const res = await fetch("/api/v1/admin/follow-ups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: task.id,
        action: "RESCHEDULE",
        dueAt: new Date(`${newDate}T11:00:00+05:30`).toISOString(),
        rescheduleReason: reason,
      }),
    });
    if (res.ok) fetchTasks();
  }

  async function handleCancel(task: FollowUpRow) {
    const reason = window.prompt("Enter cancellation reason (required):");
    if (!reason || reason.trim().length < 2) return;
    const res = await fetch("/api/v1/admin/follow-ups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: task.id,
        action: "CANCEL",
        cancellationReason: reason.trim(),
      }),
    });
    if (res.ok) fetchTasks();
  }

  const tabs = [
    { key: "today", label: `Today (${counts.today})` },
    { key: "overdue", label: `Overdue (${counts.overdue})` },
    { key: "upcoming", label: `Upcoming (${counts.upcoming})` },
    { key: "completed", label: `Completed (${counts.completed})` },
    { key: "cancelled", label: `Cancelled (${counts.cancelled})` },
    { key: "all", label: "All" },
  ];

  // Group tasks by IST date for calendar view
  const groupedByDate = tasks.reduce<Record<string, FollowUpRow[]>>((acc, t) => {
    const d = new Date(t.dueAt).toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });
    if (!acc[d]) acc[d] = [];
    acc[d].push(t);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#153548]">Follow-up Tasks</h1>
          <p className="text-sm text-[#52646C]">
            Schedule, track, and complete customer follow-ups (IST).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#DCE4E2] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${
                viewMode === "list" ? "bg-[#153548] text-white" : "text-[#52646C]"
              }`}
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${
                viewMode === "calendar" ? "bg-[#153548] text-white" : "text-[#52646C]"
              }`}
            >
              <Calendar className="w-3.5 h-3.5" /> Calendar
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setModalOpen(true);
            }}
            className="h-10 px-4 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Follow-up
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              tab === t.key
                ? "bg-[#153548] text-white border-[#153548]"
                : "bg-white text-[#153548] border-[#DCE4E2] hover:bg-[#F6F7F4]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#DCE4E2] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-[#52646C] absolute left-3 top-3" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search customer, phone, title..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#788C91]"
          />
        </div>
        <select
          aria-label="Filter by priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="h-10 px-3 rounded-lg border border-[#788C91] bg-white"
        >
          <option value="">All Priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
        {isOwner && (
          <select
            aria-label="Filter by staff"
            value={assignedToId}
            onChange={(e) => setAssignedToId(e.target.value)}
            className="h-10 px-3 rounded-lg border border-[#788C91] bg-white"
          >
            <option value="">All Staff</option>
            {staffUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#A82D35]/10 border border-[#A82D35] text-sm text-[#A82D35]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-12 flex items-center justify-center gap-2 text-sm text-[#52646C]">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading follow-ups...
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-8 text-center text-sm text-[#52646C]">
          No follow-up tasks in this view.
        </div>
      ) : viewMode === "calendar" ? (
        <div className="space-y-4">
          {Object.entries(groupedByDate).map(([dateStr, items]) => (
            <div key={dateStr} className="bg-white border border-[#DCE4E2] rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-bold text-[#153548]">{dateStr}</h3>
              <div className="divide-y divide-[#DCE4E2] text-xs">
                {items.map((t) => (
                  <div key={t.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-[#153548]">{t.title}</span>
                      <span className="ml-2 text-[#52646C]">
                        — {t.customer.name} ({t.priority})
                      </span>
                    </div>
                    <span className="font-semibold">{t.status}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
              <tr>
                <th className="px-4 py-3 font-semibold">Task</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Due (IST)</th>
                <th className="px-4 py-3 font-semibold">Priority</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE4E2]">
              {tasks.map((t) => (
                <tr key={t.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#153548]">{t.title}</p>
                    {t.outcome && (
                      <p className="text-xs text-[#16745B]">Outcome: {t.outcome}</p>
                    )}
                    {t.cancellationReason && (
                      <p className="text-xs text-[#A82D35]">
                        Cancelled: {t.cancellationReason}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/customers/${t.customer.id}`}
                      className="font-medium text-[#16745B] hover:underline"
                    >
                      {t.customer.name}
                    </Link>
                    <p className="text-xs font-mono text-[#52646C]">
                      {t.customer.normalizedPhone}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#52646C]">
                    {new Date(t.dueAt).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{t.priority}</td>
                  <td className="px-4 py-3 text-xs font-semibold">{t.status}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <a
                        href={`tel:${t.customer.normalizedPhone}`}
                        title="Call"
                        className="p-1.5 rounded border border-[#DCE4E2] text-[#153548]"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={`https://wa.me/${t.customer.normalizedPhone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="WhatsApp"
                        className="p-1.5 rounded border border-[#DCE4E2] text-[#16745B]"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>
                      {t.customer.email && (
                        <a
                          href={`mailto:${t.customer.email}`}
                          title="Email"
                          className="p-1.5 rounded border border-[#DCE4E2] text-[#52646C]"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {t.status === "PENDING" && (
                        <>
                          <button
                            type="button"
                            title="Edit"
                            onClick={() => {
                              setEditingTask(t);
                              setModalOpen(true);
                            }}
                            className="p-1.5 rounded border border-[#DCE4E2] text-[#153548]"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Complete"
                            onClick={() => handleComplete(t)}
                            className="p-1.5 rounded border border-[#16745B] text-[#16745B]"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Reschedule"
                            onClick={() => handleReschedule(t)}
                            className="p-1.5 rounded border border-[#DCE4E2] text-[#153548]"
                          >
                            <Clock className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Cancel"
                            onClick={() => handleCancel(t)}
                            className="p-1.5 rounded border border-[#A82D35] text-[#A82D35]"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <FollowUpFormModal
        key={editingTask?.id || "new"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={fetchTasks}
        customers={customers}
        staffUsers={staffUsers}
        isOwner={isOwner}
        initialData={editingTask}
      />
    </div>
  );
}
