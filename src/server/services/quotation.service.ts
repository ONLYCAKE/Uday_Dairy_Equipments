import { Prisma } from "@prisma/client";

export interface QuotationLineInput {
  productId?: string | null;
  sku?: string | null;
  nameEn: string;
  model?: string | null;
  description?: string | null;
  quantity: number | string;
  unit?: string;
  unitPrice: number | string;
  discountAmount?: number | string;
  hsnCode?: string | null;
  gstRate?: number | string;
}

export interface ComputedQuotationLine {
  productId: string | null;
  sku: string | null;
  nameEn: string;
  model: string | null;
  description: string | null;
  quantity: Prisma.Decimal;
  unit: string;
  unitPrice: Prisma.Decimal;
  discountAmount: Prisma.Decimal;
  hsnCode: string | null;
  gstRate: Prisma.Decimal;
  taxableAmount: Prisma.Decimal;
  taxAmount: Prisma.Decimal;
  lineTotal: Prisma.Decimal;
  sortOrder: number;
}

export interface ComputedQuotationTotals {
  items: ComputedQuotationLine[];
  subtotal: Prisma.Decimal;
  discountTotal: Prisma.Decimal;
  taxTotal: Prisma.Decimal;
  freightCharges: Prisma.Decimal;
  grandTotal: Prisma.Decimal;
}

/**
 * Server-authoritative monetary calculation using Prisma.Decimal.
 * Rejects negative quantities, negative prices, or discounts exceeding line subtotal.
 */
export function computeQuotationTotals(
  rawItems: QuotationLineInput[],
  rawFreight: number | string = 0
): ComputedQuotationTotals {
  if (!rawItems || rawItems.length === 0) {
    throw new Error("Quotation must contain at least one line item.");
  }

  const freight = new Prisma.Decimal(rawFreight || 0);
  if (freight.isNegative()) {
    throw new Error("Freight charges cannot be negative.");
  }

  let subtotal = new Prisma.Decimal(0);
  let discountTotal = new Prisma.Decimal(0);
  let taxTotal = new Prisma.Decimal(0);

  const items: ComputedQuotationLine[] = rawItems.map((item, idx) => {
    const qty = new Prisma.Decimal(item.quantity).toDecimalPlaces(2);
    const price = new Prisma.Decimal(item.unitPrice).toDecimalPlaces(2);
    const discount = new Prisma.Decimal(item.discountAmount || 0).toDecimalPlaces(2);
    const gstRate = new Prisma.Decimal(item.gstRate || 0).toDecimalPlaces(2);

    if (qty.lte(0)) throw new Error(`Line ${idx + 1}: Quantity must be greater than zero.`);
    if (price.isNegative()) throw new Error(`Line ${idx + 1}: Unit price cannot be negative.`);
    if (discount.isNegative()) throw new Error(`Line ${idx + 1}: Discount cannot be negative.`);
    if (gstRate.isNegative() || gstRate.gt(28)) {
      throw new Error(`Line ${idx + 1}: GST rate must be between 0 and 28%.`);
    }

    const gross = qty.mul(price).toDecimalPlaces(2);
    if (discount.gt(gross)) {
      throw new Error(`Line ${idx + 1}: Discount cannot exceed line amount.`);
    }

    const taxable = gross.sub(discount).toDecimalPlaces(2);
    const tax = taxable.mul(gstRate).div(100).toDecimalPlaces(2);
    const lineTotal = taxable.add(tax).toDecimalPlaces(2);

    subtotal = subtotal.add(gross);
    discountTotal = discountTotal.add(discount);
    taxTotal = taxTotal.add(tax);

    return {
      productId: item.productId || null,
      sku: item.sku || null,
      nameEn: item.nameEn.trim(),
      model: item.model?.trim() || null,
      description: item.description?.trim() || null,
      quantity: qty,
      unit: item.unit?.trim() || "nos",
      unitPrice: price,
      discountAmount: discount,
      hsnCode: item.hsnCode?.trim() || null,
      gstRate,
      taxableAmount: taxable,
      taxAmount: tax,
      lineTotal,
      sortOrder: idx,
    };
  });

  const grandTotal = subtotal
    .sub(discountTotal)
    .add(taxTotal)
    .add(freight)
    .toDecimalPlaces(2);

  if (grandTotal.gt(new Prisma.Decimal("9999999999.99"))) {
    throw new Error("Grand total exceeds maximum allowed amount.");
  }

  return {
    items,
    subtotal: subtotal.toDecimalPlaces(2),
    discountTotal: discountTotal.toDecimalPlaces(2),
    taxTotal: taxTotal.toDecimalPlaces(2),
    freightCharges: freight.toDecimalPlaces(2),
    grandTotal,
  };
}

/**
 * Concurrency-safe quotation sequence generator: UDE-QT-YYYY-00001
 */
export async function generateQuotationReference(
  tx: Prisma.TransactionClient,
  year = new Date().getUTCFullYear()
): Promise<string> {
  const seq = await tx.quotationSequence.upsert({
    where: { year },
    update: { lastNumber: { increment: 1 } },
    create: { year, lastNumber: 1 },
  });
  return `UDE-QT-${year}-${String(seq.lastNumber).padStart(5, "0")}`;
}
