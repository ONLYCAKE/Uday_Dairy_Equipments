import { Star, ExternalLink, ShieldCheck } from "lucide-react";
import { SpotlightCard } from "./SpotlightCard";
import { CountUp } from "./CountUp";

export function CustomerRatingsSection({
  locale,
  indiamartUrl = "https://www.indiamart.com/udaydairyequipments/",
}: {
  locale: "en" | "gu";
  indiamartUrl?: string;
}) {
  const isGu = locale === "gu";

  return (
    <section className="py-12 bg-white border-y border-[#DBE2E5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <SpotlightCard className="lg:col-span-5 p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#16745C]">
                {isGu ? "ખરીદદારોનો વિશ્વાસ" : "Verified Buyer Ratings"}
              </p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-4xl font-bold text-[#143449]">
                  <CountUp to={4.2} decimals={1} />
                </span>
                <span className="text-base font-medium text-[#52646C]">/ 5</span>
              </div>

              <div className="mt-2 flex items-center gap-1" aria-label="4.2 out of 5 stars">
                {[1, 2, 3, 4].map((n) => (
                  <Star
                    key={n}
                    className="w-5 h-5 fill-[#D4AA5E] text-[#D4AA5E]"
                  />
                ))}
                <span className="relative inline-block w-5 h-5">
                  <Star className="w-5 h-5 text-[#DBE2E5]" />
                  <span className="absolute inset-0 overflow-hidden w-[25%]">
                    <Star className="w-5 h-5 fill-[#D4AA5E] text-[#D4AA5E]" />
                  </span>
                </span>
              </div>

              <p className="mt-2 text-sm text-[#52646C]">
                {isGu
                  ? "IndiaMART પર 5 ખરીદદારોના રેટિંગ પર આધારિત."
                  : "Based on 5 buyer ratings on IndiaMART."}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#DBE2E5]">
              <a
                href={indiamartUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#143449] text-white text-xs font-semibold hover:bg-[#1c4662] transition-colors"
              >
                {isGu ? "IndiaMART પ્રોફાઇલ જુઓ" : "View IndiaMART Profile"}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </SpotlightCard>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                title: isGu ? "1975 થી સ્થાપિત" : "Established in 1975",
                desc: isGu
                  ? "અમદાવાદ, ગુજરાતમાં દાયકાઓનો ડેરી સાધનોનો અનુભવ."
                  : "Decades of dairy equipment experience in Ahmedabad, Gujarat.",
              },
              {
                title: isGu ? "રિટેલ અને હોલસેલ સપ્લાય" : "Retail & Wholesale Supply",
                desc: isGu
                  ? "ખેડૂતો, ડેરી માલિકો, ડિસ્ટ્રિબ્યુટર્સ અને ડીલરો માટે."
                  : "Serving farmers, dairy owners, retailers, and wholesale buyers.",
              },
              {
                title: isGu ? "સર્વિસ અને સ્પેર પાર્ટ્સ" : "Service & Spare Parts",
                desc: isGu
                  ? "ક્રીમ સેપરેટર, વલોણા અને મિલ્ક એનાલાઈઝર માટે આફ્ટર-સેલ્સ સપોર્ટ."
                  : "After-sales servicing and genuine spare parts support.",
              },
              {
                title: isGu ? "અમદાવાદ શોરૂમ" : "Ahmedabad Showroom",
                desc: isGu
                  ? "સીધી પૂછપરછ, મોડેલ માર્ગદર્શન અને ઓફલાઇન ક્વોટેશન."
                  : "Direct showroom guidance and offline quotation support.",
              },
            ].map((item) => (
              <SpotlightCard key={item.title} className="p-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#16745C] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-[#143449] text-sm">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#52646C] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
