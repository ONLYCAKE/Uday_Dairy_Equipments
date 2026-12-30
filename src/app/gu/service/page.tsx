import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { getPublicSettings } from "@/server/services/catalogue.service";

export const metadata = {
  title: "સર્વિસ અને સપોર્ટ | ઉદય ડેરી ઇક્વિપમેન્ટ્સ",
  description: "ડેરી સાધનોના રિપેરિંગ અને સ્પેર પાર્ટ્સ માટે સપોર્ટ પૂછપરછ.",
};

export default async function GujaratiServicePage() {
  const settings = await getPublicSettings().catch(() => ({
    phonePrimary: "+91 9974396581",
  }));

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-[32px] lg:text-[40px] font-bold text-[#153548]">
          સર્વિસ અને સ્પેર પાર્ટ્સ સપોર્ટ
        </h1>
        <p className="text-base text-[#52646C] mt-3 leading-relaxed">
          ક્રીમ સેપરેટર, મિલ્ક એનાલાઈઝર અથવા ડેરી મશીન માટે મદદ જોઈએ છે? નીચે
          મશીનની વિગત અને સમસ્યા જણાવો, અમારી ટીમ તમારો સંપર્ક કરશે.
        </p>
      </div>

      <EnquiryForm
        type="SERVICE"
        phonePrimary={settings.phonePrimary}
        title="સપોર્ટ વિનંતી મોકલો"
        submitLabel="સપોર્ટ વિનંતી મોકલો"
        locale="gu"
      />
    </div>
  );
}
