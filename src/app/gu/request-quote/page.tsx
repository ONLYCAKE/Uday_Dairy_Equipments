import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { getPublicSettings, getPublishedProducts } from "@/server/services/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "ક્વોટેશન મંગાવો | ઉદય ડેરી ઇક્વિપમેન્ટ્સ",
  description: "ઉદય ડેરી ઇક્વિપમેન્ટ્સ, અમદાવાદ પાસેથી ડેરી સાધનો માટે ક્વોટેશન મંગાવો.",
  alternates: {
    canonical: "/gu/request-quote",
    languages: { en: "/request-quote", gu: "/gu/request-quote" },
  },
};

export default async function GujaratiRequestQuotePage() {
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
          ક્વોટેશન મંગાવો
        </h1>
        <p className="text-base text-[#52646C] mt-3 leading-relaxed">
          તમારી જરૂરી ડેરી સાધનો, ક્ષમતા અથવા જથ્થાની વિગત જણાવો. અમારી અમદાવાદ
          ટીમ તમારો સંપર્ક કરીને ઓફલાઇન ક્વોટેશન આપશે.
        </p>
      </div>

      <EnquiryForm
        type="WHOLESALE"
        availableProducts={productsRes.items.map((p) => ({ id: p.id, nameEn: p.nameEn }))}
        phonePrimary={settings.phonePrimary}
        title="સાધનોના ક્વોટેશન માટે પૂછપરછ"
        submitLabel="ક્વોટેશન મંગાવો"
        locale="gu"
      />
    </div>
  );
}
