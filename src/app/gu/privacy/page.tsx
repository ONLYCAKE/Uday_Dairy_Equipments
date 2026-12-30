import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { getPublicSettings } from "@/server/services/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "પ્રાઇવસી અને DPDP નોટિસ | ઉદય ડેરી ઇક્વિપમેન્ટ્સ",
  description: "ઉદય ડેરી ઇક્વિપમેન્ટ્સની DPDP ડેટા પ્રાઇવસી નોટિસ અને અધિકારો.",
};

export default async function GujaratiPrivacyPage() {
  const settings = await getPublicSettings().catch(() => ({
    phonePrimary: "+91 9974396581",
    phoneSecondary: "+91 9228157871",
    address: "48/B, Vijay Plaza, 3, Dayanand Road, in front of Eka Club, Ahmedabad, Gujarat 380022, India",
  }));

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="max-w-3xl bg-white border border-[#DCE4E2] rounded-xl p-6 sm:p-10 space-y-5">
        <h1 className="text-[28px] lg:text-[36px] font-bold text-[#153548]">
          પ્રાઇવસી અને DPDP ડેટા નોટિસ
        </h1>
        <p className="text-sm text-[#172B36] leading-relaxed">
          <strong>ડેટા ફિડ્યુશિયરી:</strong> ઉદય ડેરી ઇક્વિપમેન્ટ્સ, {settings.address}.
          સંપર્ક: {settings.phonePrimary} / {settings.phoneSecondary}.
        </p>
        <div className="space-y-2 text-sm text-[#172B36] leading-relaxed">
          <h2 className="text-base font-bold text-[#153548]">૧. એકત્રિત માહિતી અને હેતુ</h2>
          <p>
            જ્યારે તમે પૂછપરછ મોકલો છો, ત્યારે અમે તમારું નામ, ફોન નંબર, શહેર/જિલ્લો
            અને સાધનની જરૂરિયાત ફક્ત તમને ઓફલાઇન ક્વોટેશન અથવા સર્વિસ સપોર્ટ આપવા
            માટે એકત્રિત કરીએ છીએ.
          </p>
        </div>
        <div className="space-y-2 text-sm text-[#172B36] leading-relaxed">
          <h2 className="text-base font-bold text-[#153548]">૨. તમારા અધિકારો (સુધારો અને રદ)</h2>
          <p>
            DPDP નિયમો મુજબ તમે તમારી માહિતી જોવા, સુધારવા અથવા દૂર કરવા (Erasure)
            માટે કોલ કરીને અથવા નીચેના ફોર્મ દ્વારા વિનંતી કરી શકો છો.
          </p>
        </div>
      </div>

      <div className="max-w-3xl">
        <EnquiryForm
          type="GENERAL"
          phonePrimary={settings.phonePrimary}
          title="ડેટા સુધારા અથવા રદ કરવાની વિનંતી મોકલો"
          submitLabel="વિનંતી મોકલો"
          locale="gu"
        />
      </div>
    </div>
  );
}
