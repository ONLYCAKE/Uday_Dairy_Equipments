import { Phone, MapPin, ExternalLink } from "lucide-react";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { getPublicSettings } from "@/server/services/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "સંપર્ક | ઉદય ડેરી ઇક્વિપમેન્ટ્સ",
  description: "ઉદય ડેરી ઇક્વિપમેન્ટ્સ, અમદાવાદ, ગુજરાતનો સંપર્ક કરો.",
};

export default async function GujaratiContactPage() {
  const settings = await getPublicSettings().catch(() => ({
    phonePrimary: "+91 9974396581",
    phoneSecondary: "+91 9228157871",
    address: "48/B, Vijay Plaza, 3, Dayanand Rd, in front of Eka Club, Ahmedabad, Gujarat 380022",
  }));

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `Uday Dairy Equipments, ${settings.address}`
  )}`;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-10">
      <div>
        <h1 className="text-[32px] lg:text-[40px] font-bold text-[#153548]">
          ઉદય ડેરી ઇક્વિપમેન્ટ્સનો સંપર્ક કરો
        </h1>
        <p className="text-base text-[#52646C] mt-2">
          અમારા અમદાવાદ શોરૂમ પર સીધો ફોન કરો અથવા નીચે પૂછપરછ મોકલો.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#153548]">શોરૂમ અને ફોન નંબર</h2>
            <div className="space-y-3 text-sm text-[#172B36]">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-5 h-5 text-[#16745B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{settings.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-5 h-5 text-[#16745B] shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${settings.phonePrimary.replace(/\s+/g, "")}`}
                  className="font-semibold text-[#153548] hover:underline"
                >
                  {settings.phonePrimary}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-5 h-5 text-[#16745B] shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${settings.phoneSecondary.replace(/\s+/g, "")}`}
                  className="font-semibold text-[#153548] hover:underline"
                >
                  {settings.phoneSecondary}
                </a>
              </p>
            </div>

            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-11 px-4 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold hover:bg-[#F6F7F4]"
            >
              Google Maps માં જુઓ
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div id="enquiry-form" className="lg:col-span-7">
          <EnquiryForm
            type="GENERAL"
            phonePrimary={settings.phonePrimary}
            title="સામાન્ય પૂછપરછ"
            submitLabel="પૂછપરછ મોકલો"
            locale="gu"
          />
        </div>
      </div>
    </div>
  );
}
