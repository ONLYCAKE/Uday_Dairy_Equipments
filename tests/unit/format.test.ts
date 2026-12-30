import { describe, it, expect } from "vitest";
import {
  normalizePhone,
  hashPayload,
  escapeCsvCell,
  generateEnquiryReference,
} from "@/lib/utils/format";

describe("format utilities", () => {
  it("normalizes 10-digit Indian mobile numbers to +91", () => {
    expect(normalizePhone("9974396581")).toBe("+919974396581");
    expect(normalizePhone("09974396581")).toBe("+919974396581");
    expect(normalizePhone("+91 99743 96581")).toBe("+91 99743 96581".length > 0 ? "+919974396581" : "");
  });

  it("produces deterministic payload hashes", () => {
    const h1 = hashPayload({ b: 2, a: 1 });
    const h2 = hashPayload({ a: 1, b: 2 });
    expect(h1).toBe(h2);
  });

  it("produces different hashes for nested wholesale quantity changes", () => {
    const h1 = hashPayload({ type: "WHOLESALE", items: [{ productId: "p1", quantity: 5 }] });
    const h2 = hashPayload({ type: "WHOLESALE", items: [{ productId: "p1", quantity: 10 }] });
    expect(h1).not.toBe(h2);
  });

  it("escapes CSV formula injection characters including leading whitespace", () => {
    expect(escapeCsvCell("=CMD()")).toBe("'=CMD()");
    expect(escapeCsvCell(" =CMD()")).toBe("' =CMD()");
    expect(escapeCsvCell("+1234")).toBe("'+1234");
    expect(escapeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(escapeCsvCell("Normal text")).toBe("Normal text");
  });

  it("generates enquiry references with UDE- prefix", () => {
    const ref = generateEnquiryReference();
    expect(ref).toMatch(/^UDE-\d{8}-[A-Z0-9]{4}$/);
  });
});
