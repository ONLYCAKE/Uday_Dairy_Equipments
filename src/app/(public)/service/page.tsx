import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { getPublicSettings } from "@/server/services/catalogue.service";

export const metadata = {
  title: "Service & Support",
  description: "Submit a service, repair, or spare-parts enquiry for dairy equipment.",
};

export default async function ServicePage() {
  const settings = await getPublicSettings().catch(() => ({
    phonePrimary: "+91 9974396581",
  }));

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-[32px] lg:text-[40px] font-bold text-[#153548]">
          Service &amp; Spare Parts Support
        </h1>
        <p className="text-base text-[#52646C] mt-3 leading-relaxed">
          Need assistance with a cream separator, milk analyser, or dairy processing machine?
          Describe the equipment and issue below, and our team will review and get back to you.
        </p>
      </div>

      <EnquiryForm
        type="SERVICE"
        phonePrimary={settings.phonePrimary}
        title="Request Support"
        submitLabel="Request Support"
      />
    </div>
  );
}
