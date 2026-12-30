import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const APPROVED_SETTINGS = [
  { key: "business_name", value: "Uday Dairy Equipments", verified: true },
  { key: "established_year", value: "1975", verified: true },
  { key: "phone_primary", value: "+91 9974396581", verified: true },
  { key: "phone_secondary", value: "+91 9228157871", verified: true },
  { key: "whatsapp_number", value: "919974396581", verified: true },
  { key: "whatsapp_secondary", value: "919228157871", verified: true },
  {
    key: "address",
    value: "48/B, Vijay Plaza, 3, Dayanand Road, in front of Eka Club, Ahmedabad, Gujarat 380022, India",
    verified: true,
  },
  {
    key: "business_hours",
    value: "Monday to Saturday, 10:00 AM to 7:00 PM (Sunday: Holiday)",
    verified: true,
  },
  { key: "gstin", value: "24AADFU1188L1ZX", verified: true },
  { key: "email_public", value: "", verified: false },
];

async function main() {
  for (const s of APPROVED_SETTINGS) {
    await prisma.siteSettings.upsert({
      where: { key: s.key },
      update: { value: s.value, verified: s.verified },
      create: { key: s.key, value: s.value, verified: s.verified },
    });
  }
  console.log("Updated 10 SiteSettings records idempotently.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
