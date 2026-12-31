import { NextRequest } from "next/server";
import { db } from "@/server/db";
import { requireAuth } from "@/server/auth/guards";
import { apiError } from "@/server/http";
import { UserRole } from "@prisma/client";
import PDFDocument from "pdfkit";
import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";

function fmtInr(val: unknown): string {
  const num = Number(val ?? 0);
  return `Rs. ${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function amountInWords(amount: number): string {
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seven", "Eighty", "Ninety"];
  const twoDigits = (n: number): string =>
    n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? " " + ones[n % 10] : ""}`;
  const threeDigits = (n: number): string => {
    const h = Math.floor(n / 100);
    const r = n % 100;
    return `${h ? ones[h] + " Hundred" + (r ? " " : "") : ""}${r ? twoDigits(r) : ""}`;
  };
  const whole = Math.floor(Math.max(0, amount));
  if (whole === 0) return "Rupees Zero Only";
  const crore = Math.floor(whole / 10000000);
  const lakh = Math.floor((whole % 10000000) / 100000);
  const thousand = Math.floor((whole % 100000) / 1000);
  const rest = whole % 1000;
  const parts: string[] = [];
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));
  return `Rupees ${parts.join(" ")} Only`;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { actor, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const quotation = await db.quotation.findUnique({
    where: { id },
    include: {
      items: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!quotation) return apiError("NOT_FOUND", "Quotation not found", 404);
  if (actor.role === UserRole.STAFF && quotation.assignedToId !== actor.id) {
    return apiError("FORBIDDEN", "Access denied", 403);
  }

  const cust = (quotation.customerSnapshot || {}) as {
    name?: string;
    phone?: string;
    email?: string | null;
    businessName?: string | null;
    district?: string | null;
    address?: string | null;
    gstin?: string | null;
  };

  const doc = new PDFDocument({
    size: "A4",
    margin: 40,
    bufferPages: true,
  });

  const guFontPath = path.join(process.cwd(), "public", "fonts", "NotoSansGujarati.ttf");
  const hasGuFont = fs.existsSync(guFontPath);
  if (hasGuFont) {
    doc.registerFont("Gujarati", guFontPath);
  }
  const fontFor = (text: string, bold = false) =>
    hasGuFont && /[\u0A80-\u0AFF]/.test(text)
      ? "Gujarati"
      : bold
        ? "Helvetica-Bold"
        : "Helvetica";

  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));

  const pdfDone = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const logoPath = path.join(process.cwd(), "public", "images", "logo.png");
  if (fs.existsSync(logoPath)) {
    try {
      doc.image(logoPath, 40, 36, { width: 48 });
    } catch {
      // Ignore logo decode issues
    }
  }

  // Header
  doc
    .fillColor("#153548")
    .fontSize(16)
    .font("Helvetica-Bold")
    .text("Uday Dairy Equipments", 98, 38);
  doc
    .fillColor("#52646C")
    .fontSize(8.5)
    .font("Helvetica")
    .text("Established 1975 • Dairy Equipment Supplier, Trader & Service", 98, 57)
    .text(
      "48/B, Vijay Plaza, 3, Dayanand Road, in front of Eka Club, Ahmedabad, Gujarat 380022",
      98,
      69
    )
    .text("Phone: +91 9974396581 / +91 9228157871 • GSTIN: 24AADFU1188L1ZX", 98, 81);

  doc
    .fillColor("#16745B")
    .fontSize(11)
    .font("Helvetica-Bold")
    .text("QUOTATION — NOT A TAX INVOICE", 40, 102, { align: "right" });

  doc.moveTo(40, 118).lineTo(555, 118).strokeColor("#DCE4E2").stroke();

  // Meta & Customer
  const metaY = 128;
  doc.fillColor("#153548").fontSize(9.5).font("Helvetica-Bold");
  doc.text(`Quotation No: ${quotation.reference}`, 40, metaY);
  doc.text(
    `Revision: R${String(quotation.revisionNumber).padStart(2, "0")} (${quotation.status})`,
    40,
    metaY + 14
  );
  doc.font("Helvetica").fillColor("#52646C").fontSize(9);
  doc.text(`Date: ${quotation.createdAt.toISOString().slice(0, 10)}`, 40, metaY + 28);

  doc.fillColor("#153548").fontSize(9.5).font("Helvetica-Bold");
  doc.text("Customer Details:", 310, metaY);
  doc.font(fontFor(cust.name || "Customer")).fillColor("#172B36").fontSize(9);
  doc.text(cust.name || "Customer", 310, metaY + 14);
  if (cust.businessName) doc.font(fontFor(cust.businessName)).text(cust.businessName, 310, metaY + 26);
  doc.font("Helvetica").text(`Phone: ${cust.phone || "-"}`, 310, metaY + 38);
  if (cust.address || cust.district) {
    const addr = cust.address || cust.district || "";
    doc.font(fontFor(addr)).text(addr, 310, metaY + 50, { width: 240 });
  }
  if (cust.gstin) {
    doc.text(`GSTIN: ${cust.gstin}`, 310, metaY + 64);
  }

  // Table Header helper
  const drawTableHeader = (y: number) => {
    doc.rect(40, y, 515, 20).fill("#153548");
    doc.fillColor("#FFFFFF").fontSize(8.5).font("Helvetica-Bold");
    doc.text("#", 46, y + 6, { width: 20 });
    doc.text("Product / Description", 68, y + 6, { width: 200 });
    doc.text("Qty", 272, y + 6, { width: 40, align: "right" });
    doc.text("Rate", 318, y + 6, { width: 70, align: "right" });
    doc.text("GST %", 394, y + 6, { width: 45, align: "right" });
    doc.text("Line Total", 445, y + 6, { width: 102, align: "right" });
    return y + 24;
  };

  let y = drawTableHeader(212);

  quotation.items.forEach((item, idx) => {
    if (y > 720) {
      doc.addPage();
      y = drawTableHeader(40);
    }
    doc.fillColor("#172B36").fontSize(8.5).font("Helvetica");
    doc.text(String(idx + 1), 46, y, { width: 20 });
    doc.font(fontFor(item.nameEn, true)).text(item.nameEn, 68, y, { width: 200 });
    const descParts = [item.model, item.description].filter(Boolean).join(" • ");
    if (descParts) {
      doc.font(fontFor(descParts)).fillColor("#52646C").fontSize(7.5);
      doc.text(descParts, 68, y + 11, { width: 200 });
    }
    doc.fillColor("#172B36").fontSize(8.5).font("Helvetica");
    doc.text(`${item.quantity} ${item.unit}`, 272, y, { width: 40, align: "right" });
    doc.text(fmtInr(item.unitPrice), 318, y, { width: 70, align: "right" });
    doc.text(`${Number(item.gstRate)}%`, 394, y, { width: 45, align: "right" });
    doc.font("Helvetica-Bold").text(fmtInr(item.lineTotal), 445, y, {
      width: 102,
      align: "right",
    });

    const rowHeight = descParts ? 28 : 18;
    doc
      .moveTo(40, y + rowHeight - 2)
      .lineTo(555, y + rowHeight - 2)
      .strokeColor("#E2E8F0")
      .stroke();
    y += rowHeight + 4;
  });

  if (y > 650) {
    doc.addPage();
    y = 40;
  }

  // Totals
  y += 10;
  const drawTotalRow = (label: string, val: string, bold = false) => {
    doc
      .font(bold ? "Helvetica-Bold" : "Helvetica")
      .fontSize(bold ? 10 : 9)
      .fillColor(bold ? "#153548" : "#172B36");
    doc.text(label, 340, y, { width: 100, align: "right" });
    doc.text(val, 445, y, { width: 102, align: "right" });
    y += bold ? 18 : 14;
  };

  drawTotalRow("Subtotal:", fmtInr(quotation.subtotal));
  if (Number(quotation.discountTotal) > 0) {
    drawTotalRow("Discount:", `-${fmtInr(quotation.discountTotal)}`);
  }
  drawTotalRow("GST Total:", fmtInr(quotation.taxTotal));
  if (Number(quotation.freightCharges) > 0) {
    drawTotalRow("Freight / Packing:", fmtInr(quotation.freightCharges));
  }
  drawTotalRow("Grand Total:", fmtInr(quotation.grandTotal), true);
  doc
    .fillColor("#52646C")
    .font("Helvetica-Oblique")
    .fontSize(8.5)
    .text(`Amount in Words: ${amountInWords(Number(quotation.grandTotal))}`, 40, y, {
      width: 515,
      align: "right",
    });
  y += 16;

  // Terms
  y += 10;
  doc.fillColor("#153548").font("Helvetica-Bold").fontSize(9.5).text("Commercial Terms", 40, y);
  y += 14;
  doc.fillColor("#172B36").font("Helvetica").fontSize(8.5);
  if (quotation.paymentTerms) {
    doc.font(fontFor(quotation.paymentTerms)).text(`Payment Terms: ${quotation.paymentTerms}`, 40, y, { width: 515 });
    y += 14;
  }
  if (quotation.deliveryTerms) {
    doc.font(fontFor(quotation.deliveryTerms)).text(`Delivery Terms: ${quotation.deliveryTerms}`, 40, y, { width: 515 });
    y += 14;
  }
  if (quotation.warrantyTerms) {
    doc.font(fontFor(quotation.warrantyTerms)).text(`Warranty Terms: ${quotation.warrantyTerms}`, 40, y, { width: 515 });
    y += 14;
  }
  if (quotation.notes) {
    doc.font(fontFor(quotation.notes)).text(`Notes: ${quotation.notes}`, 40, y, { width: 515 });
    y += 14;
  }

  doc
    .fillColor("#153548")
    .font("Helvetica-Bold")
    .fontSize(9)
    .text("For Uday Dairy Equipments", 400, Math.min(760, y + 24), { align: "right" });
  doc
    .fillColor("#52646C")
    .font("Helvetica")
    .fontSize(8)
    .text("Authorised Signatory", 400, Math.min(775, y + 48), { align: "right" });

  // Watermark & Page Numbers
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    if (quotation.status === "DRAFT") {
      doc.save();
      doc.rotate(-35, { origin: [300, 400] });
      doc.fillColor("#E2E8F0").opacity(0.35).fontSize(64).font("Helvetica-Bold");
      doc.text("DRAFT", 180, 380);
      doc.restore();
    }
    doc
      .fillColor("#52646C")
      .opacity(1)
      .fontSize(8)
      .font("Helvetica")
      .text(`Page ${i + 1} of ${range.count}`, 40, 800, { align: "center", width: 515 });
  }

  doc.end();
  const pdfBuffer = await pdfDone;
  const revTag = `R${String(quotation.revisionNumber).padStart(2, "0")}`;
  const filename = `${quotation.reference}-${revTag}.pdf`;

  return new Response(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
