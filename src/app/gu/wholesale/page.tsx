import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { getPublicSettings, getPublishedProducts } from "@/server/services/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "હોલસેલ પૂછપરછ | ઉદય ડેરી ઇક્વિપમેન્ટ્સ",
  description: "રિટેલર્સ, ડીલરો અને ડેરી વ્યવસાયો માટે બલ્ક સાધનોની પૂછપરછ.",
  alternates: {
    canonical: "/gu/wholesale",
    languages: { en: "/wholesale", gu: "/gu/wholesale" },
  },
};

export default async function GujaratiWholesalePage() {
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
          રિટેલર્સ અને ડેરી વ્યવસાયો માટે સાધનોની પૂછપરછ
        </h1>
        <p className="text-base text-[#52646C] mt-3 leading-relaxed">
          તમારી જરૂરી સાધનોની યાદી, અંદાજિત જથ્થો અને શહેર/જિલ્લો જણાવો. અમારી
          અમદાવાદ ટીમ ઉપલબ્ધતા અને ક્વોટેશન માટે ઓફલાઇન સંપર્ક કરશે.
        </p>
      </div>

      <EnquiryForm
        type="WHOLESALE"
        availableProducts={productsRes.items.map((p) => ({ id: p.id, nameEn: p.nameEn }))}
        phonePrimary={settings.phonePrimary}
        title="હોલસેલ અને બલ્ક પૂછપરછ"
        submitLabel="હોલસેલ પૂછપરછ મોકલો"
        locale="gu"
      />
    </div>
  );
}
