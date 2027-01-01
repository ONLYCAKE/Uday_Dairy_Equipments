"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Loader2, Trash2, CheckCircle2, Upload, Archive } from "lucide-react";

interface MediaItem {
  id: string;
  url: string;
  altEn: string;
  isApproved: boolean;
}

interface ProductDetail {
  id: string;
  sku: string | null;
  slug: string;
  nameEn: string;
  model: string | null;
  summaryEn: string | null;
  descriptionEn: string | null;
  publicationStatus: string;
  sourceReview: string | null;
  category: { id: string; slug: string; nameEn: string };
  media: MediaItem[];
}

export function AdminProductEditor({ product }: { product: ProductDetail }) {
  const router = useRouter();
  const [nameEn, setNameEn] = useState(product.nameEn);
  const [model, setModel] = useState(product.model || "");
  const [summaryEn, setSummaryEn] = useState(product.summaryEn || "");
  const [descriptionEn, setDescriptionEn] = useState(product.descriptionEn || "");

  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [attestation, setAttestation] = useState(false);
  const [allowNoMedia, setAllowNoMedia] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/v1/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nameEn,
          model: model || null,
          summaryEn: summaryEn || null,
          descriptionEn: descriptionEn || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: json?.error?.message || "Save failed" });
        return;
      }
      setMessage({ type: "ok", text: "Draft details saved." });
      router.refresh();
    } catch {
      setMessage({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish() {
    setPublishing(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/v1/admin/products/${product.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attestation, allowNoMedia }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: json?.error?.message || "Publish failed" });
        return;
      }
      setMessage({ type: "ok", text: "Product published to public catalogue." });
      router.refresh();
    } catch {
      setMessage({ type: "err", text: "Network error while publishing." });
    } finally {
      setPublishing(false);
    }
  }

  async function handleArchive() {
    if (!confirm("Archive this product? It will be removed from public pages.")) return;
    setMessage(null);
    const res = await fetch(`/api/v1/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicationStatus: "ARCHIVED" }),
    });
    if (res.ok) {
      setMessage({ type: "ok", text: "Product archived." });
      router.refresh();
    } else {
      setMessage({ type: "err", text: "Failed to archive product." });
    }
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("altEn", nameEn);
      form.append("isApproved", "false");
      const res = await fetch(`/api/v1/admin/products/${product.id}/media`, {
        method: "POST",
        body: form,
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: "err", text: json?.error?.message || "Upload failed" });
        return;
      }
      setMessage({ type: "ok", text: "Image uploaded (pending approval)." });
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  async function toggleMediaApproval(mediaId: string, isApproved: boolean) {
    const res = await fetch(`/api/v1/admin/products/${product.id}/media/${mediaId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved: !isApproved }),
    });
    if (res.ok) router.refresh();
  }

  async function deleteMedia(mediaId: string) {
    const res = await fetch(`/api/v1/admin/products/${product.id}/media/${mediaId}`, {
      method: "DELETE",
    });
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/products" className="text-xs text-[#16745B] hover:underline">
            &larr; Back to Products
          </Link>
          <h1 className="text-2xl font-bold text-[#153548] mt-1">{product.nameEn}</h1>
          <p className="text-xs text-[#52646C]">
            SKU: {product.sku || "-"} | Category: {product.category.nameEn} | Status:{" "}
            <strong>{product.publicationStatus}</strong>
          </p>
        </div>
        {product.publicationStatus === "PUBLISHED" && (
          <Link
            href={`/products/${product.category.slug}/${product.slug}`}
            target="_blank"
            className="h-10 px-4 rounded-lg border border-[#153548] text-sm font-semibold inline-flex items-center"
          >
            View Public Page
          </Link>
        )}
      </div>

      {message && (
        <div
          role="status"
          className={`p-3.5 rounded-lg border text-sm ${
            message.type === "ok"
              ? "bg-[#166B51]/10 border-[#166B51] text-[#166B51]"
              : "bg-[#A82D35]/10 border-[#A82D35] text-[#A82D35]"
          }`}
        >
          {message.text}
        </div>
      )}

      {product.sourceReview && (
        <div className="p-3.5 rounded-lg bg-[#C5A063]/15 border border-[#C5A063] text-xs text-[#153548]">
          <strong>Source Review Note:</strong> {product.sourceReview}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#153548]">Product Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#52646C] mb-1">Name (EN)</label>
            <input
              type="text"
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#788C91] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#52646C] mb-1">Model</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#788C91] text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Summary</label>
          <input
            type="text"
            value={summaryEn}
            onChange={(e) => setSummaryEn(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-[#788C91] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#52646C] mb-1">Description</label>
          <textarea
            rows={4}
            value={descriptionEn}
            onChange={(e) => setDescriptionEn(e.target.value)}
            className="w-full p-3 rounded-lg border border-[#788C91] text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="h-10 px-5 rounded-lg bg-[#153548] text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Save Draft
        </button>
      </form>

      {/* Media Management */}
      <div className="bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#153548]">Product Media</h2>
          <label className="h-10 px-4 rounded-lg border border-[#16745B] text-[#16745B] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            {uploading ? "Uploading..." : "Upload Image"}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        {product.media.length === 0 ? (
          <p className="text-sm text-[#52646C]">No images uploaded yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {product.media.map((m) => (
              <div key={m.id} className="border border-[#DCE4E2] rounded-lg p-3 space-y-2">
                <div className="relative aspect-[4/3] bg-[#F6F7F4] rounded overflow-hidden">
                  <Image src={m.url} alt={m.altEn} fill className="object-contain" sizes="200px" />
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => toggleMediaApproval(m.id, m.isApproved)}
                    className={`px-2 py-1 rounded font-semibold ${
                      m.isApproved
                        ? "bg-[#166B51]/15 text-[#166B51]"
                        : "bg-[#C5A063]/20 text-[#153548]"
                    }`}
                  >
                    {m.isApproved ? "Approved" : "Approve"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMedia(m.id)}
                    aria-label="Delete image"
                    className="p-1 text-[#A82D35] hover:bg-[#A82D35]/10 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Publish & Archive Controls */}
      <div className="bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#153548]">Publication &amp; Lifecycle</h2>
        <label className="flex items-center gap-2 text-sm text-[#172B36]">
          <input
            type="checkbox"
            checked={attestation}
            onChange={(e) => setAttestation(e.target.checked)}
            className="w-4 h-4 accent-[#16745B]"
          />
          I attest that this product&apos;s name, model, and specifications are verified for public display.
        </label>
        <label className="flex items-center gap-2 text-sm text-[#52646C]">
          <input
            type="checkbox"
            checked={allowNoMedia}
            onChange={(e) => setAllowNoMedia(e.target.checked)}
            className="w-4 h-4 accent-[#16745B]"
          />
          Allow publishing without an approved image (shows placeholder).
        </label>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={publishing}
            onClick={handlePublish}
            className="h-10 px-5 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            {publishing ? "Publishing..." : "Publish Product"}
          </button>
          <button
            type="button"
            onClick={handleArchive}
            className="h-10 px-5 rounded-lg border border-[#A82D35] text-[#A82D35] text-sm font-semibold inline-flex items-center gap-2"
          >
            <Archive className="w-4 h-4" />
            Archive Product
          </button>
        </div>
      </div>
    </div>
  );
}
