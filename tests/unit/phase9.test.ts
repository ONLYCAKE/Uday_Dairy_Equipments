import { describe, it, expect } from "vitest";
import { customerSchema } from "@/server/validation/customer";
import { computeProfileCompleteness } from "@/lib/customers/completeness";
import {
  escapeCsvCell,
  parseIstDateRange,
} from "@/server/services/analytics.service";

describe("Phase 9 hardening regression", () => {
  it("validates customer relationshipStartYear bounds (1975..currentYear)", () => {
    const tooEarly = customerSchema.safeParse({
      name: "Old Dairy",
      phone: "9000012345",
      relationshipStartYear: 1970,
    });
    expect(tooEarly.success).toBe(false);

    const valid = customerSchema.safeParse({
      name: "Heritage Dairy",
      phone: "9000012345",
      relationshipStatus: "ACTIVE",
      relationshipStartYear: 1998,
      isStartYearApprox: true,
      productInterests: "Cream Separator, Milk Can",
    });
    expect(valid.success).toBe(true);
  });

  it("does not penalize phone/whatsapp customers for missing email in completeness", () => {
    const phoneCust = computeProfileCompleteness({
      name: "Ramesh",
      normalizedPhone: "+919000012345",
      preferredChannel: "whatsapp",
    });
    expect(phoneCust.missing).not.toContain("Email Address");

    const emailCust = computeProfileCompleteness({
      name: "Ramesh",
      normalizedPhone: "+919000012345",
      preferredChannel: "email",
    });
    expect(emailCust.missing).toContain("Email Address");
  });

  it("escapes CSV formula injection with leading whitespace and computes IST quarters", () => {
    expect(escapeCsvCell(" \t=1+1")).toBe("' \t=1+1");
    expect(parseIstDateRange("cal_q").label).toContain("Calendar Q");
    expect(parseIstDateRange("fin_q").label).toContain("Financial Q");
  });
});
