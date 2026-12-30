import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { getPublicSettings } from "@/server/services/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Privacy & DPDP Notice",
  description: "Digital Personal Data Protection (DPDP) notice and data rights for Uday Dairy Equipments.",
};

export default async function PrivacyPage() {
  const settings = await getPublicSettings().catch(() => ({
    phonePrimary: "+91 9974396581",
    phoneSecondary: "+91 9228157871",
    address: "48/B, Vijay Plaza, 3, Dayanand Road, in front of Eka Club, Ahmedabad, Gujarat 380022, India",
  }));

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="max-w-3xl bg-white border border-[#DCE4E2] rounded-xl p-6 sm:p-10 space-y-5">
        <h1 className="text-[28px] lg:text-[36px] font-bold text-[#153548]">
          Privacy &amp; DPDP Data Notice
        </h1>
        <p className="text-sm text-[#172B36] leading-relaxed">
          <strong>Data Fiduciary:</strong> Uday Dairy Equipments, {settings.address}.
          Contact: {settings.phonePrimary} / {settings.phoneSecondary}.
        </p>
        <div className="space-y-2 text-sm text-[#172B36] leading-relaxed">
          <h2 className="text-base font-bold text-[#153548]">1. Data Collected &amp; Purpose</h2>
          <p>
            When you submit an enquiry, we collect your name, phone number, city/district,
            and equipment or service requirement solely to respond to your request and
            provide offline quotations or support. We do not sell your data or send
            automated marketing messages.
          </p>
        </div>
        <div className="space-y-2 text-sm text-[#172B36] leading-relaxed">
          <h2 className="text-base font-bold text-[#153548]">2. Your Rights (Access, Correction &amp; Erasure)</h2>
          <p>
            Under India&apos;s Digital Personal Data Protection (DPDP) framework, you may
            request access to, correction of, or erasure/anonymization of your enquiry
            records, or withdraw consent at any time by calling us or submitting the
            request form below.
          </p>
        </div>
      </div>

      <div className="max-w-3xl">
        <EnquiryForm
          type="GENERAL"
          phonePrimary={settings.phonePrimary}
          title="Submit a Data Access, Correction, or Erasure Request"
          submitLabel="Submit Privacy Request"
        />
      </div>
    </div>
  );
}
