import { describe, it, expect } from "vitest";
import {
  publicEnquirySchema,
  isValidStatusForType,
} from "@/server/validation/enquiry";
import { detectImageType } from "@/server/storage";
import { customerSchema } from "@/server/validation/customer";
import { computeProfileCompleteness } from "@/lib/customers/completeness";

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

  it("requires email when preferredChannel is email", () => {
    const missingEmail = publicEnquirySchema.safeParse({
      type: "GENERAL",
      name: "Ramesh Patel",
      phone: "9974396581",
      district: "Ahmedabad",
      preferredChannel: "email",
      requirement: "Need product catalog",
      receiptNoticeAccepted: true,
    });
    expect(missingEmail.success).toBe(false);

    const withEmail = publicEnquirySchema.safeParse({
      type: "GENERAL",
      name: "Ramesh Patel",
      phone: "9974396581",
      district: "Ahmedabad",
      preferredChannel: "email",
      email: "ramesh@example.com",
      requirement: "Need product catalog",
      receiptNoticeAccepted: true,
    });
    expect(withEmail.success).toBe(true);
  });

  it("validates WHOLESALE enquiry with multiple items and distinct quantities (2, 1, 20)", () => {
    const res = publicEnquirySchema.safeParse({
      type: "WHOLESALE",
      name: "Kiran Dairy",
      phone: "9876543210",
      country: "India",
      stateName: "Gujarat",
      district: "Anand",
      preferredChannel: "whatsapp",
      requirement: "Bulk order for dairy society",
      receiptNoticeAccepted: true,
      items: [
        { productId: "prod-1", quantity: 2, freeText: "500 LPH" },
        { productId: "prod-2", quantity: 1 },
        { productId: "prod-3", quantity: 20, freeText: "40L cans" },
      ],
    });
    expect(res.success).toBe(true);
    if (res.success && res.data.type === "WHOLESALE") {
      expect(res.data.items).toHaveLength(3);
      expect(res.data.items?.map((i) => i.quantity)).toEqual([2, 1, 20]);
    }
  });

  it("validates customerSchema phone numbers and email-when-preferred rule", () => {
    const badPhone = customerSchema.safeParse({
      name: "Test Customer",
      phone: "abc1234567",
      preferredChannel: "phone",
    });
    expect(badPhone.success).toBe(false);

    const missingEmail = customerSchema.safeParse({
      name: "Test Customer",
      phone: "9000012345",
      preferredChannel: "email",
    });
    expect(missingEmail.success).toBe(false);

    const valid = customerSchema.safeParse({
      name: "Test Customer",
      phone: "+91 9000012345",
      preferredChannel: "email",
      email: "customer@example.com",
      leadSource: "indiamart",
    });
    expect(valid.success).toBe(true);
  });

  it("computes customer profile completeness and missing fields", () => {
    const res = computeProfileCompleteness({
      name: "Patel Dairy",
      normalizedPhone: "+919876543210",
      district: "Anand",
      preferredChannel: "phone",
    });
    expect(res.completed).toBe(3);
    expect(res.total).toBe(6);
    expect(res.missing).not.toContain("Email Address");
  });
});
