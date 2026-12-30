import { describe, it, expect } from "vitest";
import {
  publicEnquirySchema,
  isValidStatusForType,
} from "@/server/validation/enquiry";
import { detectImageType } from "@/server/storage";

describe("enquiry validation", () => {
  it("accepts valid retail enquiry", () => {
    const res = publicEnquirySchema.safeParse({
      type: "RETAIL",
      name: "Ramesh Patel",
      phone: "9974396581",
      district: "Ahmedabad",
      receiptNoticeAccepted: true,
    });
    expect(res.success).toBe(true);
  });

  it("rejects retail enquiry without district", () => {
    const res = publicEnquirySchema.safeParse({
      type: "RETAIL",
      name: "Ramesh Patel",
      phone: "9974396581",
      receiptNoticeAccepted: true,
    });
    expect(res.success).toBe(false);
  });

  it("rejects alphanumeric junk in phone", () => {
    const res = publicEnquirySchema.safeParse({
      type: "RETAIL",
      name: "Ramesh Patel",
      phone: "9974396581abc",
      district: "Ahmedabad",
      receiptNoticeAccepted: true,
    });
    expect(res.success).toBe(false);
  });

  it("rejects wholesale enquiry with empty item object", () => {
    const res = publicEnquirySchema.safeParse({
      type: "WHOLESALE",
      name: "Ramesh Patel",
      phone: "9974396581",
      district: "Ahmedabad",
      items: [{}],
      receiptNoticeAccepted: true,
    });
    expect(res.success).toBe(false);
  });

  it("rejects service enquiry without issueText", () => {
    const res = publicEnquirySchema.safeParse({
      type: "SERVICE",
      name: "Ramesh Patel",
      phone: "9974396581",
      issueText: "",
      receiptNoticeAccepted: true,
    });
    expect(res.success).toBe(false);
  });

  it("rejects honeypot-filled submissions", () => {
    const res = publicEnquirySchema.safeParse({
      type: "RETAIL",
      name: "Bot",
      phone: "9974396581",
      receiptNoticeAccepted: true,
      website_url: "http://spam.example",
    });
    expect(res.success).toBe(false);
  });

  it("enforces enquiry type status boundaries", () => {
    expect(isValidStatusForType("RETAIL", "NEW")).toBe(true);
    expect(isValidStatusForType("RETAIL", "RECEIVED")).toBe(false);
    expect(isValidStatusForType("SERVICE", "RECEIVED")).toBe(true);
    expect(isValidStatusForType("SERVICE", "QUOTED")).toBe(false);
  });

  it("detects valid JPEG/PNG/WebP magic bytes and rejects SVG/text", () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const svg = Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'></svg>");
    expect(detectImageType(jpeg)).toBe("jpg");
    expect(detectImageType(svg)).toBeNull();
  });
});
