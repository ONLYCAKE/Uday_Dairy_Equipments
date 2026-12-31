import { describe, it, expect } from "vitest";
import {
  escapeCsvCell,
  parseIstDateRange,
} from "@/server/services/analytics.service";

describe("analytics service", () => {
  it("escapes CSV formula injection characters including leading whitespace", () => {
    expect(escapeCsvCell("=CMD()")).toBe("'=CMD()");
    expect(escapeCsvCell("  =CMD()")).toBe("'  =CMD()");
    expect(escapeCsvCell("+1234")).toBe("'+1234");
    expect(escapeCsvCell("-100")).toBe("'-100");
    expect(escapeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(escapeCsvCell("Patel, Anand")).toBe('"Patel, Anand"');
  });

  it("computes Indian financial year and quarter boundaries", () => {
    const { start, endExclusive } = parseIstDateRange("this_fy");
    expect(start.toISOString()).toContain("-03-31T18:30:00.000Z");
    expect(endExclusive.getTime()).toBeGreaterThan(start.getTime());

    const calQ = parseIstDateRange("cal_q");
    expect(calQ.label).toContain("Calendar Q");
    const finQ = parseIstDateRange("fin_q");
    expect(finQ.label).toContain("Financial Q");
  });
});
