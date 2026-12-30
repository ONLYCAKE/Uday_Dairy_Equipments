export const metadata = {
  title: "Privacy & Data Notice",
  description: "How Uday Dairy Equipments handles enquiry contact information.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <div className="max-w-3xl bg-white border border-[#DCE4E2] rounded-xl p-6 sm:p-10 space-y-4">
        <h1 className="text-[28px] lg:text-[36px] font-bold text-[#153548]">
          Privacy &amp; Data Notice
        </h1>
        <p className="text-sm text-[#172B36] leading-relaxed">
          When you submit an enquiry on the Uday Dairy Equipments website, we collect
          your name, phone number, optional city/district, and equipment requirement
          solely to respond to your enquiry and provide offline quotations or support.
        </p>
        <p className="text-sm text-[#172B36] leading-relaxed">
          We do not sell your contact details or send automated marketing messages.
          To request correction or removal of your enquiry records, please call us at
          +91 9974396581 or +91 9228157871.
        </p>
      </div>
    </div>
  );
}
