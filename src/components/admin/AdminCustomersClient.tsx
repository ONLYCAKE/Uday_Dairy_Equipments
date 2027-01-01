"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, Search, Edit2, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { CustomerFormModal, CustomerFormValues, StaffOption } from "./CustomerFormModal";

interface CustomerRow extends CustomerFormValues {
  id: string;
  normalizedPhone: string;
  assignedTo: { id: string; name: string } | null;
  _count: { enquiries: number };
}

export function AdminCustomersClient({
  isOwner,
  staffUsers,
}: {
  isOwner: boolean;
  staffUsers: StaffOption[];
}) {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 20;

  const [q, setQ] = useState("");
  const [buyerType, setBuyerType] = useState("");
  const [leadSource, setLeadSource] = useState("");
  const [district, setDistrict] = useState("");
  const [assignedToId, setAssignedToId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerFormValues | null>(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (q.trim()) params.set("q", q.trim());
      if (buyerType) params.set("buyerType", buyerType);
      if (leadSource) params.set("leadSource", leadSource);
      if (district.trim()) params.set("district", district.trim());
      if (assignedToId && isOwner) params.set("assignedToId", assignedToId);

      const res = await fetch(`/api/v1/admin/customers?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Failed to load customers.");
      } else {
        setCustomers(json.data || []);
        setTotal(json.meta?.total ?? 0);
      }
    } catch {
      setError("Network error while loading customers.");
    } finally {
      setLoading(false);
    }
  }, [page, q, buyerType, leadSource, district, assignedToId, isOwner]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#153548]">Customers</h1>
          <p className="text-sm text-[#52646C]">
            {total} total customer records
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingCustomer(null);
            setModalOpen(true);
          }}
          className="h-10 px-4 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#125d49]"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-[#DCE4E2] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-sm">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[#52646C] absolute left-3 top-3" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Search name, business, phone, email, city..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#788C91]"
          />
        </div>

        <select
          aria-label="Filter by customer type"
          value={buyerType}
          onChange={(e) => {
            setPage(1);
            setBuyerType(e.target.value);
          }}
          className="h-10 px-3 rounded-lg border border-[#788C91] bg-white"
        >
          <option value="">All Types</option>
          <option value="Dairy Farmer">Dairy Farmer</option>
          <option value="Dairy / Milk Collection Centre">Dairy / Collection Centre</option>
          <option value="Retailer / Dealer">Retailer / Dealer</option>
          <option value="Sweet / Paneer / Mawa Unit">Sweet / Paneer / Mawa Unit</option>
          <option value="Other">Other</option>
        </select>

        <select
          aria-label="Filter by source"
          value={leadSource}
          onChange={(e) => {
            setPage(1);
            setLeadSource(e.target.value);
          }}
          className="h-10 px-3 rounded-lg border border-[#788C91] bg-white"
        >
          <option value="">All Sources</option>
          <option value="website">Website</option>
          <option value="indiamart">IndiaMART</option>
          <option value="phone">Phone</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="walk_in">Walk-in</option>
          <option value="referral">Referral</option>
        </select>

        {isOwner ? (
          <select
            aria-label="Filter by assigned staff"
            value={assignedToId}
            onChange={(e) => {
              setPage(1);
              setAssignedToId(e.target.value);
            }}
            className="h-10 px-3 rounded-lg border border-[#788C91] bg-white"
          >
            <option value="">All Staff</option>
            {staffUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="text"
            value={district}
            onChange={(e) => {
              setPage(1);
              setDistrict(e.target.value);
            }}
            placeholder="Filter district..."
            className="h-10 px-3 rounded-lg border border-[#788C91]"
          />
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
          Loading customers...
        </div>
      ) : customers.length === 0 ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-8 text-center text-sm text-[#52646C]">
          No matching customer records found.
        </div>
      ) : (
        <>
          {/* Mobile Card Layout */}
          <div className="md:hidden space-y-3">
            {customers.map((c) => (
              <div
                key={c.id}
                className="bg-white border border-[#DCE4E2] rounded-xl p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/admin/customers/${c.id}`}
                      className="font-semibold text-[#153548] hover:text-[#16745B] hover:underline"
                    >
                      {c.name}
                    </Link>
                    {c.businessName && (
                      <p className="text-xs text-[#52646C]">{c.businessName}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCustomer({
                        ...c,
                        phone: c.normalizedPhone,
                      });
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DCE4E2] text-xs font-medium text-[#153548] hover:bg-[#F6F7F4] shrink-0"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-[#52646C]">
                  <div>
                    <span className="font-medium text-[#153548]">Phone: </span>
                    <span className="font-mono">{c.normalizedPhone}</span>
                  </div>
                  <div>
                    <span className="font-medium text-[#153548]">District: </span>
                    {c.district || "-"}
                  </div>
                  <div>
                    <span className="font-medium text-[#153548]">Source: </span>
                    <span className="capitalize">{c.leadSource?.replace("_", " ") || "-"}</span>
                  </div>
                  <div>
                    <span className="font-medium text-[#153548]">Enquiries: </span>
                    <span className="font-semibold text-[#153548]">{c._count.enquiries}</span>
                  </div>
                </div>
                {c.email && (
                  <p className="text-xs text-[#52646C] truncate">{c.email}</p>
                )}
                <p className="text-xs text-[#52646C]">
                  <span className="font-medium text-[#153548]">Assigned: </span>
                  {c.assignedTo?.name || "Unassigned"}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop Table Layout */}
          <div className="hidden md:block bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">District</th>
                <th className="px-4 py-3 font-semibold">Source</th>
                <th className="px-4 py-3 font-semibold">Assigned</th>
                <th className="px-4 py-3 font-semibold">Enquiries</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE4E2]">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/customers/${c.id}`}
                      className="font-semibold text-[#153548] hover:text-[#16745B] hover:underline"
                    >
                      {c.name}
                    </Link>
                    {c.businessName && (
                      <p className="text-xs text-[#52646C]">{c.businessName}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#52646C]">
                    {c.normalizedPhone}
                    {c.email && <p className="font-sans text-[11px]">{c.email}</p>}
                  </td>
                  <td className="px-4 py-3 text-[#52646C]">{c.district || "-"}</td>
                  <td className="px-4 py-3 text-xs capitalize text-[#52646C]">
                    {c.leadSource?.replace("_", " ") || "-"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#52646C]">
                    {c.assignedTo?.name || "Unassigned"}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#153548]">
                    {c._count.enquiries}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCustomer({
                          ...c,
                          phone: c.normalizedPhone,
                        });
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DCE4E2] text-xs font-medium text-[#153548] hover:bg-[#F6F7F4]"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#52646C]">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-10 px-3 rounded-lg border border-[#DCE4E2] bg-white inline-flex items-center gap-1 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-10 px-3 rounded-lg border border-[#DCE4E2] bg-white inline-flex items-center gap-1 disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <CustomerFormModal
        key={editingCustomer?.id || "new"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={fetchCustomers}
        initialData={editingCustomer}
        isOwner={isOwner}
        staffUsers={staffUsers}
      />
    </div>
  );
}
