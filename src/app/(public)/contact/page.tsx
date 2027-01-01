import { Phone, MapPin, ExternalLink } from "lucide-react";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { getPublicSettings } from "@/server/services/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Us",
  description: "Contact Uday Dairy Equipments in Ahmedabad, Gujarat.",
};

export default async function ContactPage() {
  const settings = await getPublicSettings().catch(() => ({
    phonePrimary: "+91 9974396581",
    phoneSecondary: "+91 9228157871",
    address: "48/B, Vijay Plaza, 3, Dayanand Rd, in front of Eka Club, Ahmedabad, Gujarat 380022",
    businessHours: null,
    gstin: null,
  }));

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `Uday Dairy Equipments, ${settings.address}`
  )}`;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-10">
      <div>
        <h1 className="text-[32px] lg:text-[40px] font-bold text-[#153548]">
          Contact Uday Dairy Equipments
        </h1>
        <p className="text-base text-[#52646C] mt-2">
          Call our Ahmedabad showroom directly or send an enquiry below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#DCE4E2] rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#153548]">Showroom &amp; Phones</h2>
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
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold hover:bg-[#F6F7F4]"
            >
              Open in Google Maps
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div id="enquiry-form" className="lg:col-span-7">
          <EnquiryForm
            type="GENERAL"
            phonePrimary={settings.phonePrimary}
            title="General Enquiry"
            submitLabel="Send Enquiry"
          />
        </div>
      </div>
    </div>
  );
}
