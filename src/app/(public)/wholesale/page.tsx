import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { getPublicSettings, getPublishedProducts } from "@/server/services/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Wholesale Enquiries",
  description: "Equipment enquiries for retailers, dealers, and dairy businesses in Gujarat.",
  alternates: {
    canonical: "/wholesale",
    languages: { en: "/wholesale", gu: "/gu/wholesale" },
  },
};

export default async function WholesalePage() {
  const [settings, productsRes] = await Promise.all([
    getPublicSettings().catch(() => ({
      phonePrimary: "+91 9974396581",
    })),
    getPublishedProducts({ limit: 50, sort: "name_asc" }).catch(() => ({
      items: [],
    })),
  ]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-[32px] lg:text-[40px] font-bold text-[#153548]">
          Equipment enquiries for retailers and dairy businesses
        </h1>
        <p className="text-base text-[#52646C] mt-3 leading-relaxed">
          Share your required equipment categories, estimated quantities, and city/district.
          Our Ahmedabad team will contact you offline to discuss availability and quotation.
        </p>
      </div>

      <EnquiryForm
        type="WHOLESALE"
        availableProducts={productsRes.items.map((p) => ({ id: p.id, nameEn: p.nameEn }))}
        phonePrimary={settings.phonePrimary}
        title="Wholesale &amp; Bulk Enquiry"
        submitLabel="Submit Wholesale Enquiry"
      />
    </div>
  );
}
