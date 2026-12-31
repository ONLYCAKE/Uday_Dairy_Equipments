"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";

export interface StaffOption {
  id: string;
  name: string;
  role: string;
}

export interface CustomerFormValues {
  id?: string;
  name: string;
  phone: string;
  secondaryPhone?: string | null;
  email?: string | null;
  businessName?: string | null;
  buyerType?: string | null;
  address?: string | null;
  city?: string | null;
  district?: string | null;
  gstin?: string | null;
  preferredLanguage?: string;
  preferredChannel?: string;
  leadSource?: string;
  assignedToId?: string | null;
  notes?: string | null;
  marketingConsent?: boolean;
  relationshipStatus?: string;
  relationshipStartYear?: number | null;
  isStartYearApprox?: boolean;
  productInterests?: string | null;
}

export function CustomerFormModal({
  open,
  onClose,
  onSaved,
  initialData,
  isOwner,
  staffUsers,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initialData?: CustomerFormValues | null;
  isOwner: boolean;
  staffUsers: StaffOption[];
}) {
  const isEdit = Boolean(initialData?.id);
  const [name, setName] = useState(initialData?.name || "");
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [secondaryPhone, setSecondaryPhone] = useState(initialData?.secondaryPhone || "");
  const [email, setEmail] = useState(initialData?.email || "");
  const [businessName, setBusinessName] = useState(initialData?.businessName || "");
  const [buyerType, setBuyerType] = useState(initialData?.buyerType || "");
  const [address, setAddress] = useState(initialData?.address || "");
  const [city, setCity] = useState(initialData?.city || "");
  const [district, setDistrict] = useState(initialData?.district || "");
  const [gstin, setGstin] = useState(initialData?.gstin || "");
  const [preferredLanguage, setPreferredLanguage] = useState(
    initialData?.preferredLanguage || "en"
  );
  const [preferredChannel, setPreferredChannel] = useState(
    initialData?.preferredChannel || "phone"
  );
  const [leadSource, setLeadSource] = useState(initialData?.leadSource || "walk_in");
  const [assignedToId, setAssignedToId] = useState(initialData?.assignedToId || "");
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [marketingConsent, setMarketingConsent] = useState(
    Boolean(initialData?.marketingConsent)
  );
  const [relationshipStatus, setRelationshipStatus] = useState(
    initialData?.relationshipStatus || "PROSPECT"
  );
  const [relationshipStartYear, setRelationshipStartYear] = useState(
    initialData?.relationshipStartYear ? String(initialData.relationshipStartYear) : ""
  );
  const [isStartYearApprox, setIsStartYearApprox] = useState(
    Boolean(initialData?.isStartYearApprox)
  );
  const [productInterests, setProductInterests] = useState(
    initialData?.productInterests || ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (preferredChannel === "email" && !email.trim()) {
      setError("Email is required when email is the preferred contact method.");
      return;
    }

    setSaving(true);
    try {
      const url = isEdit
        ? `/api/v1/admin/customers/${initialData!.id}`
        : "/api/v1/admin/customers";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          secondaryPhone,
          email,
          businessName,
          buyerType,
          address,
          city,
          district,
          gstin,
          preferredLanguage,
          preferredChannel,
          leadSource,
          ...(isOwner ? { assignedToId } : {}),
          notes,
          marketingConsent,
          relationshipStatus,
          relationshipStartYear: relationshipStartYear ? Number(relationshipStartYear) : null,
          isStartYearApprox,
          productInterests,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Failed to save customer.");
      } else {
        onSaved();
        onClose();
      }
    } catch {
      setError("Network error while saving customer.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl border border-[#DCE4E2] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DCE4E2]">
          <h2 className="text-lg font-bold text-[#153548]">
            {isEdit ? "Edit Customer" : "Add New Customer"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-[#52646C] hover:bg-[#F6F7F4]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          {error && (
            <div className="p-3 rounded-lg bg-[#A82D35]/10 border border-[#A82D35] text-[#A82D35] text-xs font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cust-name" className="block text-xs font-medium text-[#52646C] mb-1">
                Customer Name *
              </label>
              <input
                id="cust-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>

            <div>
              <label htmlFor="cust-phone" className="block text-xs font-medium text-[#52646C] mb-1">
                Primary Mobile *
              </label>
              <input
                id="cust-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>

            <div>
              <label htmlFor="cust-phone2" className="block text-xs font-medium text-[#52646C] mb-1">
                Secondary Mobile
              </label>
              <input
                id="cust-phone2"
                type="tel"
                value={secondaryPhone}
                onChange={(e) => setSecondaryPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>

            <div>
              <label htmlFor="cust-email" className="block text-xs font-medium text-[#52646C] mb-1">
                Email {preferredChannel === "email" ? "*" : "(optional)"}
              </label>
              <input
                id="cust-email"
                type="email"
                required={preferredChannel === "email"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>

            <div>
              <label htmlFor="cust-biz" className="block text-xs font-medium text-[#52646C] mb-1">
                Business / Dairy Name
              </label>
              <input
                id="cust-biz"
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>

            <div>
              <label htmlFor="cust-type" className="block text-xs font-medium text-[#52646C] mb-1">
                Customer Type
              </label>
              <select
                id="cust-type"
                value={buyerType}
                onChange={(e) => setBuyerType(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
              >
                <option value="">Select type</option>
                <option value="Dairy Farmer">Dairy Farmer</option>
                <option value="Dairy / Milk Collection Centre">Dairy / Milk Collection Centre</option>
                <option value="Retailer / Dealer">Retailer / Dealer</option>
                <option value="Sweet / Paneer / Mawa Unit">Sweet / Paneer / Mawa Unit</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="cust-city" className="block text-xs font-medium text-[#52646C] mb-1">
                City
              </label>
              <input
                id="cust-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>

            <div>
              <label htmlFor="cust-district" className="block text-xs font-medium text-[#52646C] mb-1">
                District
              </label>
              <input
                id="cust-district"
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="cust-address" className="block text-xs font-medium text-[#52646C] mb-1">
                Address
              </label>
              <input
                id="cust-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>

            <div>
              <label htmlFor="cust-gstin" className="block text-xs font-medium text-[#52646C] mb-1">
                GSTIN (if applicable)
              </label>
              <input
                id="cust-gstin"
                type="text"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
              />
            </div>

            <div>
              <label htmlFor="cust-source" className="block text-xs font-medium text-[#52646C] mb-1">
                Customer Source
              </label>
              <select
                id="cust-source"
                value={leadSource}
                onChange={(e) => setLeadSource(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
              >
                <option value="walk_in">Walk-in</option>
                <option value="phone">Phone Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="indiamart">IndiaMART</option>
                <option value="referral">Referral</option>
                <option value="website">Website</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="cust-lang" className="block text-xs font-medium text-[#52646C] mb-1">
                Preferred Language
              </label>
              <select
                id="cust-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
              >
                <option value="en">English</option>
                <option value="gu">Gujarati</option>
              </select>
            </div>

            <div>
              <label htmlFor="cust-channel" className="block text-xs font-medium text-[#52646C] mb-1">
                Preferred Contact Method *
              </label>
              <select
                id="cust-channel"
                value={preferredChannel}
                onChange={(e) => setPreferredChannel(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
              >
                <option value="phone">Phone Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
              </select>
            </div>

            {isOwner && (
              <div className="sm:col-span-2">
                <label htmlFor="cust-staff" className="block text-xs font-medium text-[#52646C] mb-1">
                  Assigned Staff
                </label>
                <select
                  id="cust-staff"
                  value={assignedToId}
                  onChange={(e) => setAssignedToId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
                >
                  <option value="">Unassigned</option>
                  {staffUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label htmlFor="cust-notes" className="block text-xs font-medium text-[#52646C] mb-1">
                Internal Notes
              </label>
              <textarea
                id="cust-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#788C91]"
              />
            </div>

            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#DCE4E2]">
              <div>
                <label htmlFor="cust-rel-status" className="block text-xs font-medium text-[#52646C] mb-1">
                  Relationship Status
                </label>
                <select
                  id="cust-rel-status"
                  value={relationshipStatus}
                  onChange={(e) => setRelationshipStatus(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#788C91] bg-white"
                >
                  <option value="PROSPECT">Prospect</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="UNVERIFIED_HISTORICAL">Unverified Historical</option>
                  <option value="VERIFIED">Verified</option>
                </select>
              </div>
              <div>
                <label htmlFor="cust-rel-year" className="block text-xs font-medium text-[#52646C] mb-1">
                  Relationship Start Year
                </label>
                <input
                  id="cust-rel-year"
                  type="number"
                  min={1975}
                  max={new Date().getFullYear()}
                  value={relationshipStartYear}
                  onChange={(e) => setRelationshipStartYear(e.target.value)}
                  placeholder="e.g. 2012"
                  className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
                />
              </div>
              <div className="flex items-end pb-2 gap-2">
                <input
                  id="cust-rel-approx"
                  type="checkbox"
                  checked={isStartYearApprox}
                  onChange={(e) => setIsStartYearApprox(e.target.checked)}
                  className="w-4 h-4 rounded border-[#788C91]"
                />
                <label htmlFor="cust-rel-approx" className="text-xs text-[#172B36]">
                  Approximate Year
                </label>
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="cust-interests" className="block text-xs font-medium text-[#52646C] mb-1">
                  Product Interests
                </label>
                <input
                  id="cust-interests"
                  type="text"
                  value={productInterests}
                  onChange={(e) => setProductInterests(e.target.value)}
                  placeholder="e.g. Cream Separator, Milk Analyser"
                  className="w-full h-10 px-3 rounded-lg border border-[#788C91]"
                />
              </div>
            </div>

            <div className="sm:col-span-2 flex items-center gap-2">
              <input
                id="cust-consent"
                type="checkbox"
                checked={marketingConsent}
                onChange={(e) => setMarketingConsent(e.target.checked)}
                className="w-4 h-4 rounded border-[#788C91]"
              />
              <label htmlFor="cust-consent" className="text-xs text-[#172B36]">
                Customer has consented to follow-up &amp; product updates
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-[#DCE4E2]">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-[#788C91] text-[#172B36] text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-5 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {isEdit ? "Save Changes" : "Create Customer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
