import { describe, it, expect } from "vitest";
import { computeQuotationTotals } from "@/server/services/quotation.service";

describe("quotation monetary calculations", () => {
  it("computes exact line totals, discounts, GST, freight, and grand total", () => {
    const res = computeQuotationTotals(
      [
        {
          nameEn: "Milk Cream Separator",
          quantity: 2,
          unitPrice: 15000,
          discountAmount: 1000,
          gstRate: 18,
        },
        {
          nameEn: "SS Milk Can",
          quantity: 5,
          unitPrice: 2000,
          discountAmount: 0,
          gstRate: 12,
        },
      ],
      500
    );

    expect(res.subtotal.toFixed(2)).toBe("40000.00");
    expect(res.discountTotal.toFixed(2)).toBe("1000.00");
    // Line 1: 29000 * 18% = 5220; Line 2: 10000 * 12% = 1200 => 6420
    expect(res.taxTotal.toFixed(2)).toBe("6420.00");
    expect(res.freightCharges.toFixed(2)).toBe("500.00");
    // 40000 - 1000 + 6420 + 500 = 45920
    expect(res.grandTotal.toFixed(2)).toBe("45920.00");
  });

  it("rejects negative quantity or discount exceeding line gross", () => {
    expect(() =>
      computeQuotationTotals([{ nameEn: "Test", quantity: -1, unitPrice: 100 }])
    ).toThrow();
    expect(() =>
      computeQuotationTotals([
        { nameEn: "Test", quantity: 1, unitPrice: 100, discountAmount: 200 },
      ])
    ).toThrow();
  });

  it("handles UDE-07 rounding consistency, tiny qty rejection, and overflow", () => {
    const rounded = computeQuotationTotals([
      { nameEn: "Test", quantity: 3, unitPrice: 0.335 },
    ]);
    // 0.335 rounds to 0.34 before multiplication => 3 * 0.34 = 1.02
    expect(rounded.items[0].unitPrice.toFixed(2)).toBe("0.34");
    expect(rounded.grandTotal.toFixed(2)).toBe("1.02");

    // 0.001 rounds to 0.00 => rejected
    expect(() =>
      computeQuotationTotals([{ nameEn: "Test", quantity: 0.001, unitPrice: 100 }])
    ).toThrow();

    // Overflow > Decimal(12,2) => rejected
    expect(() =>
      computeQuotationTotals([
        { nameEn: "Test", quantity: 100000, unitPrice: 100000000 },
      ])
    ).toThrow();
  });
});
