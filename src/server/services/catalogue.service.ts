import { db } from "@/server/db";
import { Prisma, PublicationStatus } from "@prisma/client";

const SEARCH_SYNONYMS: Record<string, string[]> = {
  analyser: ["analyzer", "milk tester", "lactoscan"],
  analyzer: ["analyser", "milk tester", "lactoscan"],
  valona: ["churner", "lassi", "stirrer", "buttermilk"],
  churner: ["valona", "lassi", "butter"],
  separator: ["cream separator"],
  khoya: ["mawa"],
  mawa: ["khoya"],
};

export async function getPublishedCategories() {
  return db.category.findMany({
    where: { status: PublicationStatus.PUBLISHED },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      nameEn: true,
      nameGu: true,
      descriptionEn: true,
      descriptionGu: true,
      sortOrder: true,
      _count: {
        select: {
          products: {
            where: { publicationStatus: PublicationStatus.PUBLISHED },
          },
        },
      },
    },
  });
}

export interface ProductListParams {
  q?: string;
  categorySlug?: string;
  driveType?: string;
  sort?: "newest" | "name_asc" | "name_desc";
  page?: number;
  limit?: number;
}

export async function getPublishedProducts(params: ProductListParams) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(100, Math.max(1, params.limit ?? 24));
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {
    publicationStatus: PublicationStatus.PUBLISHED,
    category: { status: PublicationStatus.PUBLISHED },
  };

  if (params.categorySlug) {
    where.category = {
      status: PublicationStatus.PUBLISHED,
      slug: params.categorySlug,
    };
  }

  if (params.driveType) {
    where.driveType = { equals: params.driveType, mode: "insensitive" };
  }

  if (params.q && params.q.trim().length > 0) {
    const rawQ = params.q.trim().toLowerCase();
    const terms = new Set<string>([rawQ]);
    for (const [key, aliases] of Object.entries(SEARCH_SYNONYMS)) {
      if (rawQ.includes(key)) {
        aliases.forEach((a) => terms.add(a));
      }
    }

    where.OR = Array.from(terms).flatMap((term) => [
      { nameEn: { contains: term, mode: "insensitive" as const } },
      { nameGu: { contains: term, mode: "insensitive" as const } },
      { model: { contains: term, mode: "insensitive" as const } },
      { summaryEn: { contains: term, mode: "insensitive" as const } },
      { application: { contains: term, mode: "insensitive" as const } },
    ]);
  }

  let orderBy: Prisma.ProductOrderByWithRelationInput = { publishedAt: "desc" };
  if (params.sort === "name_asc") orderBy = { nameEn: "asc" };
  if (params.sort === "name_desc") orderBy = { nameEn: "desc" };

  const [items, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: {
        id: true,
        slug: true,
        nameEn: true,
        nameGu: true,
        model: true,
        summaryEn: true,
        summaryGu: true,
        driveType: true,
        capacityValue: true,
        capacityUnit: true,
        category: {
          select: { slug: true, nameEn: true, nameGu: true },
        },
        media: {
          where: { isApproved: true },
          orderBy: { sortOrder: "asc" },
          take: 1,
          select: { url: true, altEn: true, altGu: true },
        },
      },
    }),
    db.product.count({ where }),
  ]);

  return {
    items,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getPublishedProductDetail(categorySlug: string, productSlug: string) {
  return db.product.findFirst({
    where: {
      slug: productSlug,
      publicationStatus: PublicationStatus.PUBLISHED,
      category: {
        slug: categorySlug,
        status: PublicationStatus.PUBLISHED,
      },
    },
    select: {
      id: true,
      sku: true,
      slug: true,
      nameEn: true,
      nameGu: true,
      model: true,
      summaryEn: true,
      summaryGu: true,
      descriptionEn: true,
      descriptionGu: true,
      driveType: true,
      capacityValue: true,
      capacityUnit: true,
      application: true,
      supportScope: true,
      availabilityNote: true,
      category: {
        select: { id: true, slug: true, nameEn: true, nameGu: true },
      },
      brand: {
        select: { name: true, slug: true },
      },
      specs: {
        where: { verified: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          labelEn: true,
          labelGu: true,
          valueEn: true,
          valueGu: true,
          unit: true,
        },
      },
      media: {
        where: { isApproved: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          url: true,
          altEn: true,
          altGu: true,
          type: true,
        },
      },
      relations: {
        where: {
          verified: true,
          related: { publicationStatus: PublicationStatus.PUBLISHED },
        },
        select: {
          relationshipType: true,
          related: {
            select: {
              id: true,
              slug: true,
              nameEn: true,
              nameGu: true,
              category: { select: { slug: true } },
              media: {
                where: { isApproved: true },
                orderBy: { sortOrder: "asc" },
                take: 1,
                select: { url: true, altEn: true },
              },
            },
          },
        },
      },
    },
  });
}

export async function getPublicSettings() {
  const rows = await db.siteSettings.findMany({
    where: { verified: true },
  });
  const map: Record<string, string> = {};
  for (const r of rows) {
    map[r.key] = r.value;
  }
  return {
    businessName: map.business_name || "Uday Dairy Equipments",
    phonePrimary: map.phone_primary || "+91 9974396581",
    phoneSecondary: map.phone_secondary || "+91 9228157871",
    address:
      map.address ||
      "48/B, Vijay Plaza, 3, Dayanand Rd, in front of Eka Club, Ahmedabad, Gujarat 380022",
    gstin: map.gstin || null,
    whatsappNumber: map.whatsapp_number || process.env.NEXT_PUBLIC_CONFIRMED_WHATSAPP || null,
    whatsappSecondary: map.whatsapp_secondary || null,
    businessHours: map.business_hours || null,
    emailPublic: map.email_public || null,
    establishedYear: map.established_year || null,
  };
}
