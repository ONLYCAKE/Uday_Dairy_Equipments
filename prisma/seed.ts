import { PrismaClient, PublicationStatus } from "@prisma/client";

const prisma = new PrismaClient();

const CATEGORIES = [
  {
    slug: "cream-separators",
    nameEn: "Cream Separators",
    nameGu: "ક્રીમ સેપરેટર",
    descriptionEn: "Hand-operated and electric milk cream separators for dairy farms and collection centres.",
    sortOrder: 1,
    status: PublicationStatus.PUBLISHED,
  },
  {
    slug: "valonas-churners",
    nameEn: "Valonas & Churners",
    nameGu: "વલોણા અને ચર્નર",
    descriptionEn: "Buttermilk, curd churning, lassi-making, and butter churning equipment.",
    sortOrder: 2,
    status: PublicationStatus.PUBLISHED,
  },
  {
    slug: "milk-analysers",
    nameEn: "Milk Analysers",
    nameGu: "મિલ્ક એનાલાઈઝર",
    descriptionEn: "Electronic milk analysers and fat testing instruments for dairies and societies.",
    sortOrder: 3,
    status: PublicationStatus.PUBLISHED,
  },
  {
    slug: "milk-cans-handling",
    nameEn: "Milk Cans & Handling",
    nameGu: "દૂધના કેન અને હેન્ડલિંગ",
    descriptionEn: "Stainless steel, aluminium, and plastic milk cans, strainers, tubs, and measures.",
    sortOrder: 4,
    status: PublicationStatus.PUBLISHED,
  },
  {
    slug: "processing-equipment",
    nameEn: "Dairy Processing",
    nameGu: "ડેરી પ્રોસેસિંગ સાધનો",
    descriptionEn: "Heating vessels, khoya/mawa machines, paneer presses, ghee clarifiers, and boilers.",
    sortOrder: 5,
    status: PublicationStatus.PUBLISHED,
  },
  {
    slug: "testing-accessories",
    nameEn: "Testing & Accessories",
    nameGu: "ટેસ્ટિંગ અને એક્સેસરીઝ",
    descriptionEn: "Centrifuges, butyrometers, lactometers, digital thermometers, and cleaning solutions.",
    sortOrder: 6,
    status: PublicationStatus.PUBLISHED,
  },
];

const DRAFT_PRODUCTS = [
  { sku: "UDE-P01", slug: "milk-cream-separator", nameEn: "Milk Cream Separator", categorySlug: "cream-separators", sourceReview: "A+B; indexed listing 300 LPH, SS body, 0.5 HP; confirm model" },
  { sku: "UDE-P02", slug: "cream-separator-with-pump", nameEn: "Cream Separator with Pump", categorySlug: "cream-separators", sourceReview: "A; pump type/capacity unknown" },
  { sku: "UDE-P03", slug: "60-lph-cream-separator", nameEn: "60 LPH Cream Separator", categorySlug: "cream-separators", sourceReview: "A; drive type and current availability unknown" },
  { sku: "UDE-P04", slug: "60-lph-hand-operated-cream-separator", nameEn: "60 LPH Hand-Operated Cream Separator", categorySlug: "cream-separators", sourceReview: "A; verify whether distinct from P03" },
  { sku: "UDE-P05", slug: "100-lph-hand-operated-cream-separator", nameEn: "100 LPH Hand-Operated Cream Separator", categorySlug: "cream-separators", sourceReview: "A+B; capacity in product name" },
  { sku: "UDE-P06", slug: "20-l-lassi-making-machine", nameEn: "20 L Lassi-Making Machine", categorySlug: "valonas-churners", sourceReview: "A; confirm drive, vessel and capacity" },
  { sku: "UDE-P07", slug: "stainless-steel-lassi-making-machine", nameEn: "Stainless Steel Lassi-Making Machine", categorySlug: "valonas-churners", sourceReview: "A; confirm specs" },
  { sku: "UDE-P08", slug: "heavy-duty-lassi-machine", nameEn: "Heavy-Duty Lassi Machine", categorySlug: "valonas-churners", sourceReview: "A+B; indexed 200 L, 2 HP; verify" },
  { sku: "UDE-P09", slug: "stainless-steel-milk-cans", nameEn: "Stainless Steel Milk Cans", categorySlug: "milk-cans-handling", sourceReview: "A; confirm grades/capacities" },
  { sku: "UDE-P10", slug: "plastic-milk-cans", nameEn: "Plastic Milk Cans", categorySlug: "milk-cans-handling", sourceReview: "A; confirm capacities" },
  { sku: "UDE-P11", slug: "aluminium-milk-cans", nameEn: "Aluminium Milk Cans", categorySlug: "milk-cans-handling", sourceReview: "A; confirm capacities" },
  { sku: "UDE-P12", slug: "milk-fat-testing-machine", nameEn: "Milk Fat Testing Machine", categorySlug: "milk-analysers", sourceReview: "A; confirm mechanism, capacity" },
  { sku: "UDE-P13", slug: "electronic-milk-tester", nameEn: "Electronic Milk Tester", categorySlug: "milk-analysers", sourceReview: "A+B; indexed 40 samples/hour; verify" },
  { sku: "UDE-P14", slug: "30-l-high-speed-lassi-machine", nameEn: "30 L High-Speed Lassi Machine", categorySlug: "valonas-churners", sourceReview: "A; verify speed/drive" },
  { sku: "UDE-P15", slug: "milk-stirrer", nameEn: "Milk Stirrer", categorySlug: "valonas-churners", sourceReview: "A+B; indexed 60 L; verify model" },
  { sku: "UDE-P16", slug: "milk-analyser", nameEn: "Milk Analyser", categorySlug: "milk-analysers", sourceReview: "A+B; confirm brand/model, parameters and throughput" },
  { sku: "UDE-P17", slug: "khoya-mawa-making-machine", nameEn: "Khoya / Mawa-Making Machine", categorySlug: "processing-equipment", sourceReview: "A; verify power, capacity" },
  { sku: "UDE-P18", slug: "butter-churner", nameEn: "Butter Churner", categorySlug: "valonas-churners", sourceReview: "A+B; indexed 100 L SS; verify" },
  { sku: "UDE-P19", slug: "centrifuge-milk-fat-testing", nameEn: "Centrifuge for Milk Fat Testing", categorySlug: "testing-accessories", sourceReview: "A; confirm rotor/tube capacity" },
  { sku: "UDE-P20", slug: "manual-paneer-press", nameEn: "Manual Paneer Press", categorySlug: "processing-equipment", sourceReview: "A; confirm plate size, capacity" },
  { sku: "UDE-P21", slug: "milk-testing-butyrometer", nameEn: "Milk Testing Butyrometer", categorySlug: "testing-accessories", sourceReview: "A; confirm range and type" },
  { sku: "UDE-P22", slug: "milk-testing-lactometer", nameEn: "Milk Testing Lactometer", categorySlug: "testing-accessories", sourceReview: "A; confirm range" },
  { sku: "UDE-P23", slug: "stainless-steel-heating-vessel", nameEn: "Stainless Steel Heating Vessel", categorySlug: "processing-equipment", sourceReview: "A; confirm heat source and capacity" },
  { sku: "UDE-P24", slug: "milk-storage-tub", nameEn: "Milk Storage Tub", categorySlug: "milk-cans-handling", sourceReview: "A; confirm exact role and capacity" },
  { sku: "UDE-P25", slug: "plastic-milk-strainer", nameEn: "Plastic Milk Strainer", categorySlug: "milk-cans-handling", sourceReview: "A; confirm diameter and material" },
  { sku: "UDE-P26", slug: "digital-milk-thermometer", nameEn: "Digital Milk Thermometer", categorySlug: "testing-accessories", sourceReview: "A; confirm temperature range" },
  { sku: "UDE-P27", slug: "automatic-electric-milking-machine", nameEn: "Automatic Electric Milking Machine", categorySlug: "processing-equipment", sourceReview: "A; confirm capacity and configuration" },
  { sku: "UDE-P28", slug: "ghee-clarifier", nameEn: "Ghee Clarifier", categorySlug: "processing-equipment", sourceReview: "A; confirm capacity, mechanism" },
  { sku: "UDE-P29", slug: "milk-analyser-cleaning-solution", nameEn: "Milk Analyser Cleaning Solution", categorySlug: "testing-accessories", sourceReview: "A+B; indexed 250 ml; verify packaging" },
  { sku: "UDE-P30", slug: "shrikhand-trays", nameEn: "Shrikhand Trays", categorySlug: "processing-equipment", sourceReview: "A; verify dimensions/material" },
  { sku: "UDE-P31", slug: "valona-churner", nameEn: "Valona (Buttermilk / Curd Churning Equipment)", categorySlug: "valonas-churners", sourceReview: "C; owner supplied 2 images; confirm naming and specs" },
  { sku: "UDE-P32", slug: "steam-milk-boiler", nameEn: "Steam / Milk Boiler", categorySlug: "processing-equipment", sourceReview: "C; exact type and models to confirm" },
  { sku: "UDE-P33", slug: "hand-cum-electric-cream-separator", nameEn: "Hand-cum-Electric Cream Separator", categorySlug: "cream-separators", sourceReview: "C; confirm if distinct from P01-P05" },
  { sku: "UDE-P34", slug: "milk-can-scrubbing-brush", nameEn: "Milk Can Scrubbing Brush", categorySlug: "milk-cans-handling", sourceReview: "C; earlier owner discussion" },
  { sku: "UDE-P35", slug: "aluminium-milk-litre-measure-set", nameEn: "Aluminium Milk Litre Measure Set", categorySlug: "milk-cans-handling", sourceReview: "C; earlier owner discussion" },
  { sku: "UDE-P36", slug: "bottle-stands-plastic-bottles", nameEn: "Bottle Stands & Plastic Bottles", categorySlug: "testing-accessories", sourceReview: "C; confirm applications" },
  { sku: "UDE-P37", slug: "sulfuric-acid-milk-testing", nameEn: "Sulfuric Acid for Milk Testing", categorySlug: "testing-accessories", sourceReview: "C; HOLD from public catalogue pending hazardous-material compliance review" },
];

const DEFAULT_SETTINGS = [
  { key: "business_name", value: "Uday Dairy Equipments", verified: true },
  { key: "phone_primary", value: "+91 9974396581", verified: true },
  { key: "phone_secondary", value: "+91 9228157871", verified: true },
  { key: "address", value: "48/B, Vijay Plaza, 3, Dayanand Rd, in front of Eka Club, Ahmedabad, Gujarat 380022", verified: true },
  { key: "gstin", value: "24AADFU1188L1ZX", verified: false },
  { key: "whatsapp_number", value: "", verified: false },
  { key: "business_hours", value: "", verified: false },
  { key: "email_public", value: "", verified: false },
  { key: "established_year", value: "", verified: false },
];

async function main() {
  console.log("Seeding Uday Dairy Equipments database...");

  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const upserted = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        nameEn: cat.nameEn,
        nameGu: cat.nameGu,
        descriptionEn: cat.descriptionEn,
        sortOrder: cat.sortOrder,
        status: cat.status,
      },
      create: cat,
    });
    categoryMap.set(cat.slug, upserted.id);
  }

  for (const prod of DRAFT_PRODUCTS) {
    const categoryId = categoryMap.get(prod.categorySlug);
    if (!categoryId) continue;

    await prisma.product.upsert({
      where: { sku: prod.sku },
      update: {
        nameEn: prod.nameEn,
        sourceReview: prod.sourceReview,
      },
      create: {
        sku: prod.sku,
        slug: prod.slug,
        nameEn: prod.nameEn,
        categoryId,
        publicationStatus: PublicationStatus.DRAFT,
        sourceReview: prod.sourceReview,
      },
    });
  }

  for (const setting of DEFAULT_SETTINGS) {
    await prisma.siteSettings.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("Seed completed: 6 categories, 37 draft products, and site settings.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
