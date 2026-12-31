import { describe, it, expect } from "vitest";
import { renderTemplateText } from "@/lib/communication/templates";

describe("communication template rendering", () => {
  it("substitutes allowlisted placeholders and leaves unknown ones untouched", () => {
    const out = renderTemplateText(
      "Hello {{customerName}}, ref {{quotationRef}}, unknown {{secretKey}}",
      { customerName: "Ramesh Patel", quotationRef: "UDE-QT-2026-00001" }
    );
    expect(out).toBe(
      "Hello Ramesh Patel, ref UDE-QT-2026-00001, unknown {{secretKey}}"
    );
  });
});
