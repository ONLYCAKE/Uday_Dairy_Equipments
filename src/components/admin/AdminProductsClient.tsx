"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Loader2 } from "lucide-react";

interface CategoryOption {
  id: string;
  nameEn: string;
}

interface ProductRow {
  id: string;
  sku: string | null;
  slug: string;
  nameEn: string;
  publicationStatus: string;
  category: { id: string; nameEn: string };
}

export function AdminProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: ProductRow[];
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const [nameEn, setNameEn] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [model, setModel] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = initialProducts.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.nameEn.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = !statusFilter || p.publicationStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/v1/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nameEn,
          slug:
            slug ||
            nameEn
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
          categoryId,
          model: model || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Failed to create draft product");
        return;
      }
      setShowCreate(false);
      setNameEn("");
      setSlug("");
      setModel("");
      router.push(`/admin/products/${json.data.id}`);
      router.refresh();
    } catch {
      setError("Network error while creating product.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#153548]">Products &amp; Drafts</h1>
          <p className="text-sm text-[#52646C]">
            {filtered.length} of {initialProducts.length} products shown.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="h-10 px-4 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Draft Product
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-[#153548]">Create New Draft</h2>
          {error && <p className="text-sm text-[#A82D35]">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Product Name *"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="h-10 px-3 rounded-lg border border-[#788C91] text-sm"
            />
            <input
              type="text"
              placeholder="URL Slug (auto if blank)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="h-10 px-3 rounded-lg border border-[#788C91] text-sm"
            />
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-10 px-3 rounded-lg border border-[#788C91] text-sm bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Model (optional)"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="h-10 px-3 rounded-lg border border-[#788C91] text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={creating}
              className="h-10 px-4 rounded-lg bg-[#153548] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              {creating && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Draft
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="h-10 px-4 rounded-lg border border-[#DCE4E2] text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#52646C] absolute left-3 top-3.5" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name or SKU..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#788C91] bg-white text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 px-3 rounded-lg border border-[#788C91] bg-white text-sm"
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">DRAFT</option>
          <option value="PUBLISHED">PUBLISHED</option>
          <option value="ARCHIVED">ARCHIVED</option>
        </select>
      </div>

      <div className="md:hidden space-y-3">
        {filtered.map((p) => (
          <div key={p.id} className="bg-white border border-[#DCE4E2] rounded-xl p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm text-[#172B36]">{p.nameEn}</p>
                <p className="font-mono text-xs text-[#52646C]">{p.sku || "-"}</p>
              </div>
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0 ${
                  p.publicationStatus === "PUBLISHED"
                    ? "bg-[#166B51]/15 text-[#166B51]"
                    : p.publicationStatus === "ARCHIVED"
                    ? "bg-[#A82D35]/15 text-[#A82D35]"
                    : "bg-[#C5A063]/20 text-[#153548]"
                }`}
              >
                {p.publicationStatus}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#52646C]">{p.category.nameEn}</span>
              <Link
                href={`/admin/products/${p.id}`}
                className="text-[#16745B] font-semibold hover:underline"
              >
                Edit &amp; Review
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden md:block bg-white border border-[#DCE4E2] rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F6F7F4] border-b border-[#DCE4E2] text-[#153548]">
            <tr>
              <th className="px-4 py-3 font-semibold">SKU</th>
              <th className="px-4 py-3 font-semibold">Product Name</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DCE4E2]">
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-mono text-xs text-[#52646C]">
                  {p.sku || "-"}
                </td>
                <td className="px-4 py-3 font-medium text-[#172B36]">{p.nameEn}</td>
                <td className="px-4 py-3 text-[#52646C]">{p.category.nameEn}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      p.publicationStatus === "PUBLISHED"
                        ? "bg-[#166B51]/15 text-[#166B51]"
                        : p.publicationStatus === "ARCHIVED"
                        ? "bg-[#A82D35]/15 text-[#A82D35]"
                        : "bg-[#C5A063]/20 text-[#153548]"
                    }`}
                  >
                    {p.publicationStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="text-[#16745B] font-semibold hover:underline"
                  >
                    Edit &amp; Review
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
