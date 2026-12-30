import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "અમારા વિશે | ઉદય ડેરી ઇક્વિપમેન્ટ્સ",
  description: "અમદાવાદ, ગુજરાતમાં ઉદય ડેરી ઇક્વિપમેન્ટ્સ વિશે જાણો.",
};

const HISTORICAL_PHOTOS = [
  { src: "/brand/history/Manufactre1.jpg", caption: "ઐતિહાસિક ક્રીમ સેપરેટર વર્કશોપ" },
  { src: "/brand/history/Manufactre2.jpg", caption: "ઐતિહાસિક એસેમ્બલી અને ટેસ્ટિંગ" },
  { src: "/brand/history/Manufactre3.jpg", caption: "ઐતિહાસિક ડેરી સાધનોનું નિર્માણ" },
  { src: "/brand/history/Manufactre4.jpg", caption: "ઐતિહાસિક વર્કશોપ આર્કાઇવ" },
];

export default function GujaratiAboutPage() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-12">
      <div className="max-w-3xl space-y-4">
        <h1 className="text-[32px] lg:text-[40px] font-bold text-[#153548]">
          ઉદય ડેરી ઇક્વિપમેન્ટ્સ વિશે
        </h1>
        <p className="text-base text-[#172B36] leading-relaxed">
          અમદાવાદ, ગુજરાતમાં સ્થિત ઉદય ડેરી ઇક્વિપમેન્ટ્સ ખેડૂતો, ડેરી માલિકો,
          દૂધ મંડળીઓ, રિટેલર્સ અને હોલસેલ ખરીદદારોને ડેરી સાધનો પૂરા પાડે છે.
          ક્રીમ સેપરેટર એસેમ્બલી અને ડેરી સાધનોના વેપારમાં દાયકાઓના અનુભવ સાથે
          અમે વ્યવહારુ માર્ગદર્શન અને સપોર્ટ પર ધ્યાન કેન્દ્રિત કરીએ છીએ.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[#153548]">
          ઐતિહાસિક વર્કશોપ આર્કાઇવ
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HISTORICAL_PHOTOS.map((photo) => (
            <figure
              key={photo.src}
              className="bg-white border border-[#DCE4E2] rounded-xl overflow-hidden"
            >
              <div className="relative aspect-[4/3] bg-[#F6F7F4]">
                <Image
                  src={photo.src}
                  alt={photo.caption}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 25vw"
                />
              </div>
              <figcaption className="p-3 text-xs text-[#52646C]">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <div className="bg-white border border-[#DCE4E2] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#153548]">
            કોઈ જરૂરિયાત કે પ્રશ્ન છે?
          </h2>
          <p className="text-sm text-[#52646C] mt-1">
            ફોન અથવા ઓનલાઇન પૂછપરછ દ્વારા અમારી અમદાવાદ ટીમનો સંપર્ક કરો.
          </p>
        </div>
        <Link
          href="/gu/contact#enquiry-form"
          className="h-12 px-6 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white font-semibold text-sm inline-flex items-center"
        >
          ટીમનો સંપર્ક કરો
        </Link>
      </div>
    </div>
  );
}
