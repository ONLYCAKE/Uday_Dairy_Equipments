import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "About Us",
  description: "Learn about Uday Dairy Equipments in Ahmedabad, Gujarat.",
};

const HISTORICAL_PHOTOS = [
  { src: "/brand/history/Manufactre1.jpg", caption: "Historical cream separator workshop" },
  { src: "/brand/history/Manufactre2.jpg", caption: "Historical assembly and testing" },
  { src: "/brand/history/Manufactre3.jpg", caption: "Historical dairy equipment fabrication" },
  { src: "/brand/history/Manufactre4.jpg", caption: "Historical workshop archive" },
];

export default function AboutPage() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-12">
      <div className="max-w-3xl space-y-4">
        <h1 className="text-[32px] lg:text-[40px] font-bold text-[#153548]">
          About Uday Dairy Equipments
        </h1>
        <p className="text-base text-[#172B36] leading-relaxed">
          Based in Ahmedabad, Gujarat, Uday Dairy Equipments supplies dairy equipment
          to farmers, dairy owners, milk collection centres, retailers, and wholesale
          buyers. Our background includes decades of experience in cream separator
          assembly and dairy equipment trading, with a continued focus on practical
          guidance and support.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[#153548]">
          Historical Workshop Archive
        </h2>
        <p className="text-sm text-[#52646C]">
          The photographs below document our historical cream separator assembly heritage.
        </p>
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
            Have a requirement or question?
          </h2>
          <p className="text-sm text-[#52646C] mt-1">
            Reach out to our Ahmedabad team by phone or online enquiry.
          </p>
        </div>
        <Link
          href="/contact#enquiry-form"
          className="h-10 px-6 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white font-semibold text-sm inline-flex items-center"
        >
          Contact Team
        </Link>
      </div>
    </div>
  );
}
