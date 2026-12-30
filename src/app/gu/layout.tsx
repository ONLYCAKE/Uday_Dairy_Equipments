import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileContactBar } from "@/components/layout/MobileContactBar";
import { getPublicSettings } from "@/server/services/catalogue.service";

export default async function GujaratiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getPublicSettings().catch(() => ({
    businessName: "Uday Dairy Equipments",
    phonePrimary: "+91 9974396581",
    phoneSecondary: "+91 9228157871",
    address: "48/B, Vijay Plaza, 3, Dayanand Rd, in front of Eka Club, Ahmedabad, Gujarat 380022",
    gstin: null,
    whatsappNumber: null,
    businessHours: null,
  }));

  return (
    <div lang="gu" style={{ fontFamily: "var(--font-gujarati), var(--font-inter), sans-serif" }} className="min-h-screen flex flex-col">
      <SiteHeader
        phonePrimary={settings.phonePrimary}
        phoneSecondary={settings.phoneSecondary}
        locale="gu"
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        businessName={settings.businessName}
        phonePrimary={settings.phonePrimary}
        phoneSecondary={settings.phoneSecondary}
        address={settings.address}
        gstin={settings.gstin}
        businessHours={settings.businessHours}
      />
      <MobileContactBar
        phonePrimary={settings.phonePrimary}
        whatsappNumber={settings.whatsappNumber}
      />
    </div>
  );
}
