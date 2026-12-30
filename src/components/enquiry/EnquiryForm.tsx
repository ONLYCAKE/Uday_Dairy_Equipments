"use client";

import { useState, useRef } from "react";
import { AlertCircle, CheckCircle2, Phone, Loader2 } from "lucide-react";

interface EnquiryFormProps {
  type: "RETAIL" | "WHOLESALE" | "SERVICE" | "GENERAL";
  productId?: string;
  productName?: string;
  phonePrimary: string;
  title?: string;
  submitLabel?: string;
  locale?: "en" | "gu";
}

export function EnquiryForm({
  type,
  productId,
  productName,
  phonePrimary,
  title = "Send an Enquiry",
  submitLabel = "Submit Enquiry",
  locale = "en",
}: EnquiryFormProps) {
  const isGu = locale === "gu";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [customerType, setCustomerType] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [requirement, setRequirement] = useState(
    productName ? `Interested in: ${productName}` : ""
  );
  const [machineType, setMachineType] = useState("");
  const [brandModel, setBrandModel] = useState("");
  const [issueText, setIssueText] = useState("");
  const [wholesaleQty, setWholesaleQty] = useState("");
  const [noticeAccepted, setNoticeAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [reference, setReference] = useState<string | null>(null);

  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const payload: Record<string, unknown> = {
        type,
        name,
        phone,
        district,
        customerType,
        businessName,
        requirement,
        productId: productId || undefined,
        idempotencyKey: idempotencyKeyRef.current,
        receiptNoticeAccepted: noticeAccepted,
        website_url: honeypot,
      };

      if (type === "SERVICE") {
        payload.machineType = machineType;
        payload.brandModel = brandModel;
        payload.issueText = issueText;
      }

      if (type === "WHOLESALE" && wholesaleQty) {
        const qtyNum = Number(wholesaleQty);
        if (!Number.isInteger(qtyNum) || qtyNum <= 0) {
          setErrorMsg(
            isGu
              ? "જથ્થો પૂર્ણાંક (whole number) હોવો જરૂરી છે."
              : "Estimated quantity must be a positive whole number."
          );
          setSubmitting(false);
          return;
        }
        payload.items = [
          {
            productId: productId || undefined,
            freeText: requirement || "Wholesale equipment enquiry",
            quantity: qtyNum,
            quantityUnit: "units",
          },
        ];
      }

      const res = await fetch("/api/v1/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json?.error?.message || "Unable to submit enquiry.");
        if (json?.error?.fields) {
          setFieldErrors(json.error.fields);
        }
        return;
      }

      setReference(json.data.reference);
    } catch {
      setErrorMsg("Network error while saving your enquiry. Please try again or call us directly.");
    } finally {
      setSubmitting(false);
    }
  }

  if (reference) {
    return (
      <div
        role="status"
        className="bg-white border border-[#166B51] rounded-xl p-6 sm:p-8 shadow-sm"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#166B51] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-xl font-bold text-[#153548]">
              {isGu
                ? "આભાર. તમારી પૂછપરછ મળી ગઈ છે."
                : "Thank you. Your enquiry has been received."}
            </h3>
            <p className="mt-2 text-sm text-[#172B36]">
              {isGu ? "રેફરન્સ નંબર:" : "Reference number:"}{" "}
              <strong className="font-mono text-[#153548]">{reference}</strong>
            </p>
            <p className="mt-2 text-sm text-[#52646C]">
              {isGu
                ? "અમારી અમદાવાદ ટીમ તમારી જરૂરિયાતની સમીક્ષા કરીને ઓફલાઇન સંપર્ક કરશે."
                : "Our Ahmedabad team will review your requirement and contact you offline with product details and quotation."}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href={`tel:${phonePrimary.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-2 h-11 px-4 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Call {phonePrimary}
              </a>
              <button
                type="button"
                onClick={() => {
                  setReference(null);
                  setRequirement("");
                  setIssueText("");
                  idempotencyKeyRef.current =
                    typeof crypto !== "undefined" && crypto.randomUUID
                      ? crypto.randomUUID()
                      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
                }}
                className="h-11 px-4 rounded-lg text-sm font-medium text-[#16745B] hover:underline"
              >
                Submit another enquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-[#DCE4E2] rounded-xl p-6 sm:p-8 space-y-5 shadow-[0_4px_20px_rgba(21,53,72,0.06)]"
    >
      <h2 className="text-xl sm:text-2xl font-bold text-[#153548]">{title}</h2>

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-lg bg-[#A82D35]/10 border border-[#A82D35] text-[#A82D35] text-sm flex items-start gap-2.5"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">{errorMsg}</p>
            <p className="mt-1 text-xs text-[#172B36]">
              You can also call us directly at{" "}
              <a
                href={`tel:${phonePrimary.replace(/\s+/g, "")}`}
                className="underline font-semibold"
              >
                {phonePrimary}
              </a>
              .
            </p>
          </div>
        </div>
      )}

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_url">Website</label>
        <input
          id="website_url"
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-name" className="block text-sm font-medium text-[#172B36] mb-1.5">
            {isGu ? "તમારું નામ" : "Your Name"} <span className="text-[#A82D35]">*</span>
          </label>
          <input
            id="enq-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-12 px-3.5 rounded-lg border border-[#788C91] bg-white text-[#172B36] text-base"
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-[#A82D35]">{fieldErrors.name[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-phone" className="block text-sm font-medium text-[#172B36] mb-1.5">
            {isGu ? "ફોન / મોબાઇલ નંબર" : "Phone / Mobile Number"} <span className="text-[#A82D35]">*</span>
          </label>
          <input
            id="enq-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 9XXXXXXXXX"
            className="w-full h-12 px-3.5 rounded-lg border border-[#788C91] bg-white text-[#172B36] text-base"
          />
          {fieldErrors.phone && (
            <p className="mt-1 text-xs text-[#A82D35]">{fieldErrors.phone[0]}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-district" className="block text-sm font-medium text-[#172B36] mb-1.5">
            {isGu ? "શહેર / જિલ્લો" : "City / District"} <span className="text-[#A82D35]">*</span>
          </label>
          <input
            id="enq-district"
            type="text"
            required
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="e.g. Ahmedabad, Anand, Rajkot"
            className="w-full h-12 px-3.5 rounded-lg border border-[#788C91] bg-white text-[#172B36] text-base"
          />
          {fieldErrors.district && (
            <p className="mt-1 text-xs text-[#A82D35]">{fieldErrors.district[0]}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-ctype" className="block text-sm font-medium text-[#172B36] mb-1.5">
            Buyer / Customer Type
          </label>
          <select
            id="enq-ctype"
            value={customerType}
            onChange={(e) => setCustomerType(e.target.value)}
            className="w-full h-12 px-3.5 rounded-lg border border-[#788C91] bg-white text-[#172B36] text-base"
          >
            <option value="">Select (optional)</option>
            <option value="Dairy Farmer">Dairy Farmer</option>
            <option value="Dairy / Milk Collection Centre">Dairy / Milk Collection Centre</option>
            <option value="Retailer / Dealer">Retailer / Dealer</option>
            <option value="Sweet / Paneer / Mawa Unit">Sweet / Paneer / Mawa Unit</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {type === "WHOLESALE" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="enq-biz" className="block text-sm font-medium text-[#172B36] mb-1.5">
              Business / Dairy Name
            </label>
            <input
              id="enq-biz"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full h-12 px-3.5 rounded-lg border border-[#788C91] bg-white text-[#172B36] text-base"
            />
          </div>
          <div>
            <label htmlFor="enq-qty" className="block text-sm font-medium text-[#172B36] mb-1.5">
              Estimated Quantity (optional)
            </label>
            <input
              id="enq-qty"
              type="number"
              min={1}
              value={wholesaleQty}
              onChange={(e) => setWholesaleQty(e.target.value)}
              placeholder="e.g. 10"
              className="w-full h-12 px-3.5 rounded-lg border border-[#788C91] bg-white text-[#172B36] text-base"
            />
          </div>
        </div>
      )}

      {type === "SERVICE" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="enq-mtype" className="block text-sm font-medium text-[#172B36] mb-1.5">
              Equipment Type
            </label>
            <input
              id="enq-mtype"
              type="text"
              value={machineType}
              onChange={(e) => setMachineType(e.target.value)}
              placeholder="e.g. Cream Separator, Milk Analyser"
              className="w-full h-12 px-3.5 rounded-lg border border-[#788C91] bg-white text-[#172B36] text-base"
            />
          </div>
          <div>
            <label htmlFor="enq-bmodel" className="block text-sm font-medium text-[#172B36] mb-1.5">
              Brand / Model (if known)
            </label>
            <input
              id="enq-bmodel"
              type="text"
              value={brandModel}
              onChange={(e) => setBrandModel(e.target.value)}
              className="w-full h-12 px-3.5 rounded-lg border border-[#788C91] bg-white text-[#172B36] text-base"
            />
          </div>
        </div>
      )}

      {type === "SERVICE" ? (
        <div>
          <label htmlFor="enq-issue" className="block text-sm font-medium text-[#172B36] mb-1.5">
            Issue or Spare Part Needed <span className="text-[#A82D35]">*</span>
          </label>
          <textarea
            id="enq-issue"
            rows={4}
            required
            value={issueText}
            onChange={(e) => setIssueText(e.target.value)}
            placeholder="Describe the issue or spare part you need..."
            className="w-full p-3.5 rounded-lg border border-[#788C91] bg-white text-[#172B36] text-base"
          />
          {fieldErrors.issueText && (
            <p className="mt-1 text-xs text-[#A82D35]">{fieldErrors.issueText[0]}</p>
          )}
        </div>
      ) : (
        <div>
          <label htmlFor="enq-req" className="block text-sm font-medium text-[#172B36] mb-1.5">
            Requirement / Message {type !== "RETAIL" && <span className="text-[#A82D35]">*</span>}
          </label>
          <textarea
            id="enq-req"
            rows={4}
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            placeholder="Tell us about the equipment, capacity, or quantity you need..."
            className="w-full p-3.5 rounded-lg border border-[#788C91] bg-white text-[#172B36] text-base"
          />
          {fieldErrors.requirement && (
            <p className="mt-1 text-xs text-[#A82D35]">{fieldErrors.requirement[0]}</p>
          )}
        </div>
      )}

      <div className="flex items-start gap-2.5">
        <input
          id="enq-notice"
          type="checkbox"
          checked={noticeAccepted}
          onChange={(e) => setNoticeAccepted(e.target.checked)}
          className="mt-1 w-5 h-5 rounded border-[#788C91] accent-[#16745B]"
        />
        <label htmlFor="enq-notice" className="text-xs sm:text-sm text-[#52646C]">
          {isGu
            ? "હું આ પૂછપરછ માટે ઉદય ડેરી ઇક્વિપમેન્ટ્સ દ્વારા સંપર્ક કરવામાં આવે તે માટે સંમત છું. "
            : "I agree to be contacted by Uday Dairy Equipments regarding this enquiry. "}
          <a href={isGu ? "/gu/privacy" : "/privacy"} className="underline text-[#153548]">
            {isGu ? "પ્રાઇવસી નોટિસ" : "Privacy Notice"}
          </a>
        </label>
      </div>
      {fieldErrors.receiptNoticeAccepted && (
        <p className="text-xs text-[#A82D35]">{fieldErrors.receiptNoticeAccepted[0]}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto min-w-[200px] h-12 px-6 rounded-lg bg-[#16745B] hover:bg-[#115E49] disabled:opacity-60 text-white font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-colors"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        {submitting ? "Submitting..." : submitLabel}
      </button>
    </form>
  );
}
