export interface CustomerCompletenessInput {
  name?: string | null;
  normalizedPhone?: string | null;
  district?: string | null;
  buyerType?: string | null;
  email?: string | null;
  preferredChannel?: string | null;
  address?: string | null;
  productInterests?: string | null;
}

export function computeProfileCompleteness(c: CustomerCompletenessInput) {
  const checks = [
    { key: "name", label: "Customer Name", ok: Boolean(c.name?.trim()) },
    { key: "phone", label: "Mobile Number", ok: Boolean(c.normalizedPhone?.trim()) },
    { key: "district", label: "City / District", ok: Boolean(c.district?.trim()) },
    { key: "buyerType", label: "Customer Type", ok: Boolean(c.buyerType?.trim()) },
    ...(c.preferredChannel === "email"
      ? [{ key: "email", label: "Email Address", ok: Boolean(c.email?.trim()) }]
      : []),
    { key: "address", label: "Address", ok: Boolean(c.address?.trim()) },
    { key: "productInterests", label: "Product Interests", ok: Boolean(c.productInterests?.trim()) },
  ];
  const completed = checks.filter((ch) => ch.ok).length;
  const percentage = Math.round((completed / checks.length) * 100);
  const missing = checks.filter((ch) => !ch.ok).map((ch) => ch.label);
  return { percentage, completed, total: checks.length, missing };
}
