"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Phone,
  MessageSquare,
  Mail,
  Send,
  Loader2,
  FileText,
  Copy,
  CheckCircle2,
} from "lucide-react";
import { renderTemplateText } from "@/lib/communication/templates";

interface CustomerItem {
  id: string;
  name: string;
  normalizedPhone: string;
  email: string | null;
  businessName: string | null;
  district: string | null;
  preferredLanguage: string;
  preferredChannel: string;
}

interface TemplateItem {
  id: string;
  name: string;
  channel: string;
  subjectEn: string | null;
  bodyEn: string;
  subjectGu: string | null;
  bodyGu: string;
}

interface CommRecordItem {
  id: string;
  channel: string;
  direction: string;
  status: string;
  subject: string | null;
  body: string;
  outcome: string | null;
  createdAt: string;
  actor: { name: string } | null;
}

export function AdminCommunicationsClient({
  customers,
  staffName,
  isOwner,
}: {
  customers: CustomerItem[];
  staffName: string;
  isOwner: boolean;
}) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(customers[0]?.id || "");
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [records, setRecords] = useState<CommRecordItem[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);

  const [channel, setChannel] = useState<"WHATSAPP" | "EMAIL" | "PHONE" | "MEETING" | "NOTE">("WHATSAPP");
  const [direction, setDirection] = useState<"OUTGOING" | "INCOMING" | "INTERNAL">("OUTGOING");
  const [lang, setLang] = useState<"en" | "gu">("en");
  const [templateId, setTemplateId] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [outcome, setOutcome] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredCustomers = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.normalizedPhone.toLowerCase().includes(q) ||
      (c.businessName || "").toLowerCase().includes(q) ||
      (c.district || "").toLowerCase().includes(q)
    );
  });

  const selectedCustomer =
    customers.find((c) => c.id === selectedId) || filteredCustomers[0] || null;

  useEffect(() => {
    fetch("/api/v1/admin/communications/templates")
      .then((r) => r.json())
      .then((j) => {
        if (j?.data) setTemplates(j.data);
      })
      .catch(() => {});
  }, []);

  const loadRecords = useCallback(async () => {
    if (!selectedCustomer) return;
    setLoadingRecords(true);
    try {
      const res = await fetch(
        `/api/v1/admin/communications?customerId=${selectedCustomer.id}`
      );
      const json = await res.json();
      if (res.ok) setRecords(json.data || []);
    } finally {
      setLoadingRecords(false);
    }
  }, [selectedCustomer]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  function applyTemplate(tid: string, targetLang: "en" | "gu") {
    setTemplateId(tid);
    const tpl = templates.find((t) => t.id === tid);
    if (!tpl || !selectedCustomer) return;
    const vars = {
      customerName: selectedCustomer.name,
      businessName: selectedCustomer.businessName || selectedCustomer.name,
      product: "Dairy Equipment",
      quotationRef: "",
      quotationValidity: "",
      contactNumber: selectedCustomer.normalizedPhone,
      staffName,
    };
    const rawSubj = targetLang === "gu" ? tpl.subjectGu || tpl.subjectEn || "" : tpl.subjectEn || "";
    const rawBody = targetLang === "gu" ? tpl.bodyGu : tpl.bodyEn;
    setSubject(renderTemplateText(rawSubj, vars));
    setBody(renderTemplateText(rawBody, vars));
  }

  async function handleLog(status: "LOGGED" | "MANUALLY_SENT") {
    if (!selectedCustomer || !body.trim()) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/v1/admin/communications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: selectedCustomer.id,
          templateId: templateId || null,
          channel,
          direction,
          status,
          subject: subject.trim() || null,
          body: body.trim(),
          outcome: outcome.trim() || null,
        }),
      });
      if (res.ok) {
        setBody("");
        setOutcome("");
        setFeedback(
          status === "MANUALLY_SENT"
            ? "Confirmed as manually sent."
            : "Communication logged."
        );
        loadRecords();
      }
    } finally {
      setSaving(false);
    }
  }

  const waHref = selectedCustomer
    ? `https://wa.me/${selectedCustomer.normalizedPhone.replace(/\D/g, "")}?text=${encodeURIComponent(body)}`
    : "#";
  const mailHref =
    selectedCustomer?.email
      ? `mailto:${selectedCustomer.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      : "#";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#153548]">Communication Centre</h1>
          <p className="text-sm text-[#52646C]">
            Centralized WhatsApp, Email, Phone &amp; Offline interaction workspace.
          </p>
        </div>
        {isOwner && (
          <Link
            href="/admin/communications/templates"
            className="h-9 px-4 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4" /> Manage Templates
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel: Customer Directory */}
        <div className="lg:col-span-4 bg-white border border-[#DCE4E2] rounded-xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#52646C] absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, city..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#788C91] text-sm"
            />
          </div>

          <div className="divide-y divide-[#DCE4E2] max-h-[520px] overflow-y-auto">
            {filteredCustomers.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`w-full text-left py-2.5 px-2 rounded-lg transition-colors ${
                  selectedCustomer?.id === c.id
                    ? "bg-[#153548] text-white"
                    : "hover:bg-[#F6F7F4] text-[#172B36]"
                }`}
              >
                <p className="text-sm font-semibold">{c.name}</p>
                <p
                  className={`text-xs font-mono ${
                    selectedCustomer?.id === c.id ? "text-white/80" : "text-[#52646C]"
                  }`}
                >
                  {c.normalizedPhone} {c.district ? `â€¢ ${c.district}` : ""}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Main Panel: Composer & Timeline */}
        <div className="lg:col-span-8 space-y-4">
          {!selectedCustomer ? (
            <div className="bg-white border border-[#DCE4E2] rounded-xl p-8 text-center text-sm text-[#52646C]">
              Select a customer to view or log communications.
            </div>
          ) : (
            <>
              <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <Link
                    href={`/admin/customers/${selectedCustomer.id}`}
                    className="text-lg font-bold text-[#153548] hover:underline"
                  >
                    {selectedCustomer.name}
                  </Link>
                  <p className="text-xs text-[#52646C]">
                    {selectedCustomer.normalizedPhone}
                    {selectedCustomer.email ? ` â€¢ ${selectedCustomer.email}` : ""} â€¢ Prefers{" "}
                    <span className="uppercase font-semibold">
                      {selectedCustomer.preferredChannel} ({selectedCustomer.preferredLanguage})
                    </span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`tel:${selectedCustomer.normalizedPhone}`}
                    className="h-9 px-3 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call
                  </a>
                  <Link
                    href={`/admin/customers/${selectedCustomer.id}`}
                    className="h-9 px-3 rounded-lg bg-[#153548] text-white text-xs font-semibold inline-flex items-center"
                  >
                    Open Profile
                  </Link>
                </div>
              </div>

              {/* Composer */}
              <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-3 text-sm">
                {feedback && (
                  <div className="p-2.5 rounded-lg bg-[#16745B]/10 border border-[#16745B] text-xs text-[#16745B] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    {feedback}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select
                    aria-label="Channel"
                    value={channel}
                    onChange={(e) =>
                      setChannel(
                        e.target.value as "WHATSAPP" | "EMAIL" | "PHONE" | "MEETING" | "NOTE"
                      )
                    }
                    className="h-9 px-2.5 rounded-lg border border-[#788C91] bg-white text-xs"
                  >
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="EMAIL">Email</option>
                    <option value="PHONE">Phone Call</option>
                    <option value="MEETING">Meeting</option>
                    <option value="NOTE">Internal Note</option>
                  </select>

                  <select
                    aria-label="Direction"
                    value={direction}
                    onChange={(e) =>
                      setDirection(e.target.value as "OUTGOING" | "INCOMING" | "INTERNAL")
                    }
                    className="h-9 px-2.5 rounded-lg border border-[#788C91] bg-white text-xs"
                  >
                    <option value="OUTGOING">Outgoing</option>
                    <option value="INCOMING">Incoming</option>
                    <option value="INTERNAL">Internal</option>
                  </select>

                  <select
                    aria-label="Template Language"
                    value={lang}
                    onChange={(e) => {
                      const nextLang = e.target.value as "en" | "gu";
                      setLang(nextLang);
                      if (templateId) applyTemplate(templateId, nextLang);
                    }}
                    className="h-9 px-2.5 rounded-lg border border-[#788C91] bg-white text-xs"
                  >
                    <option value="en">English</option>
                    <option value="gu">Gujarati</option>
                  </select>

                  <select
                    aria-label="Message Template"
                    value={templateId}
                    onChange={(e) => applyTemplate(e.target.value, lang)}
                    className="h-9 px-2.5 rounded-lg border border-[#788C91] bg-white text-xs"
                  >
                    <option value="">-- Select Template --</option>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                {channel === "EMAIL" && (
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Email subject..."
                    className="w-full h-9 px-3 rounded-lg border border-[#788C91] text-xs"
                  />
                )}

                <textarea
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write message or interaction notes..."
                  className="w-full p-3 rounded-lg border border-[#788C91] text-xs"
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    {channel === "WHATSAPP" && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-9 px-3 rounded-lg border border-[#16745B] text-[#16745B] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Open WhatsApp Draft
                      </a>
                    )}
                    {channel === "EMAIL" && selectedCustomer.email && (
                      <a
                        href={mailHref}
                        className="h-9 px-3 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5" /> Open Email Draft
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(body)}
                      className="h-9 px-3 rounded-lg border border-[#DCE4E2] text-[#52646C] text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                  </div>

                  <div className="flex gap-2">
                    {(channel === "WHATSAPP" || channel === "EMAIL") && (
                      <button
                        type="button"
                        disabled={saving || !body.trim()}
                        onClick={() => handleLog("MANUALLY_SENT")}
                        className="h-9 px-3 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" /> Confirm Sent
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={saving || !body.trim()}
                      onClick={() => handleLog("LOGGED")}
                      className="h-9 px-3 rounded-lg bg-[#153548] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Log Interaction
                    </button>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div className="bg-white border border-[#DCE4E2] rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-bold text-[#153548]">
                  Communication History
                </h2>
                {loadingRecords ? (
                  <p className="text-xs text-[#52646C]">Loading...</p>
                ) : records.length === 0 ? (
                  <p className="text-xs text-[#52646C]">No communication records yet.</p>
                ) : (
                  <ul className="divide-y divide-[#DCE4E2] text-xs">
                    {records.map((r) => (
                      <li key={r.id} className="py-2.5 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#153548]">
                            {r.channel} â€¢ {r.direction} â€¢ {r.status}
                          </span>
                          <span className="text-[#52646C]">
                            {r.createdAt.slice(0, 10)} {r.actor?.name ? `by ${r.actor.name}` : ""}
                          </span>
                        </div>
                        {r.subject && <p className="font-medium text-[#172B36]">{r.subject}</p>}
                        <p className="text-[#52646C] whitespace-pre-line">{r.body}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
