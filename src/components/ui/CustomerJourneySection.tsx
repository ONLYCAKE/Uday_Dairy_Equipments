import Link from "next/link";
import { SpotlightCard } from "./SpotlightCard";

export function CustomerJourneySection({ locale }: { locale: "en" | "gu" }) {
  const isGu = locale === "gu";

  const steps = isGu
    ? [
        {
          step: "01",
          title: "સાધન પસંદ કરો",
          desc: "ક્રીમ સેપરેટર, મિલ્ક એનાલાઈઝર, વલોણા, કેન અને સ્પેર પાર્ટ્સમાંથી તમારી જરૂરિયાત મુજબ પસંદ કરો.",
          href: "/gu/products",
          cta: "ઉત્પાદનો જુઓ",
        },
        {
          step: "02",
          title: "જરૂરિયાત જણાવો",
          desc: "જથ્થો, ક્ષમતા અને શહેર/જિલ્લાની વિગતો ઓનલાઈન ફોર્મ દ્વારા મોકલો.",
          href: "/gu/request-quote",
          cta: "ક્વોટેશન માંગો",
        },
        {
          step: "03",
          title: "ક્વોટેશન મેળવો",
          desc: "અમારી અમદાવાદ ટીમ ફોન અથવા WhatsApp દ્વારા યોગ્ય મોડેલ અને ભાવની માહિતી આપશે.",
          href: "/gu/wholesale",
          cta: "હોલસેલ પૂછપરછ",
        },
        {
          step: "04",
          title: "ખરીદી અને સર્વિસ સપોર્ટ",
          desc: "સંપૂર્ણ માર્ગદર્શન સાથે ખરીદી અને ત્યારબાદ સ્પેર પાર્ટ્સ તથા રિપેરિંગ સપોર્ટ.",
          href: "/gu/service",
          cta: "સર્વિસ અને સપોર્ટ",
        },
      ]
    : [
        {
          step: "01",
          title: "Choose Equipment",
          desc: "Browse cream separators, milk analysers, valona machines, milk cans, and spare parts.",
          href: "/products",
          cta: "Explore Products",
        },
        {
          step: "02",
          title: "Share Requirements",
          desc: "Send your required models, quantities, and city/district via our enquiry form.",
          href: "/request-quote",
          cta: "Request Quote",
        },
        {
          step: "03",
          title: "Receive Quotation",
          desc: "Our Ahmedabad team responds offline via phone or WhatsApp with availability and pricing.",
          href: "/wholesale",
          cta: "Wholesale Enquiry",
        },
        {
          step: "04",
          title: "Purchase & After-Sales Support",
          desc: "Reliable equipment delivery backed by genuine spare parts and servicing support.",
          href: "/service",
          cta: "Service & Support",
        },
      ];

  return (
    <section className="py-12 bg-[#F5F7F5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#143449]">
            {isGu ? "ખરીદીની સરળ પ્રક્રિયા" : "How Enquiry & Supply Works"}
          </h2>
          <p className="text-sm text-[#52646C] mt-1">
            {isGu
              ? "સીધી પૂછપરછથી લઈને સર્વિસ સપોર્ટ સુધીના 4 સરળ પગલાં."
              : "Four straightforward steps from equipment selection to after-sales support."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((s) => (
            <SpotlightCard key={s.step} className="p-5 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#143449] text-[#D4AA5E] text-xs font-bold">
                  {s.step}
                </span>
                <h3 className="mt-3 font-semibold text-[#143449] text-base">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-xs text-[#52646C] leading-relaxed">
                  {s.desc}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#DBE2E5]">
                <Link
                  href={s.href}
                  prefetch={false}
                  className="text-xs font-semibold text-[#16745C] hover:underline"
                >
                  {s.cta} →
                </Link>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </section>
  );
}
