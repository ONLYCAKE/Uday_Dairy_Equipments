import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Wrench, PhoneCall } from "lucide-react";
import { getPublishedCategories, getPublicSettings } from "@/server/services/catalogue.service";
import { GU_DICT } from "@/lib/i18n/gu";

export const dynamic = "force-dynamic";

export default async function GujaratiHomePage() {
  const [categories, settings] = await Promise.all([
    getPublishedCategories().catch(() => []),
    getPublicSettings().catch(() => ({
      phonePrimary: "+91 9974396581",
      address: "48/B, Vijay Plaza, 3, Dayanand Rd, in front of Eka Club, Ahmedabad, Gujarat 380022",
    })),
  ]);

  const prioritySlugs = ["cream-separators", "valonas-churners", "milk-analysers"];
  const priorityCategories = categories.filter((c) => prioritySlugs.includes(c.slug));

  return (
    <div>
      <section className="relative overflow-hidden bg-white border-b border-[#DCE4E2]">
        <Image
          src="/brand/hero-bg.jpg"
          alt=""
          fill
          priority
          aria-hidden="true"
          className="object-cover object-right opacity-20 pointer-events-none select-none"
          sizes="100vw"
        />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-[#16745B] bg-[#F6F7F4] px-3 py-1 rounded-full border border-[#DCE4E2]">
              {GU_DICT.hero.badge}
            </span>
            <h1 className="text-[34px] lg:text-[48px] font-bold leading-[1.2] text-[#153548]">
              {GU_DICT.hero.title}
            </h1>
            <p className="text-[17px] lg:text-[18px] text-[#52646C] leading-[1.6]">
              {GU_DICT.hero.subtitle}
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/gu/products"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white font-semibold text-[15px]"
              >
                {GU_DICT.hero.ctaExplore}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/gu/contact#enquiry-form"
                className="inline-flex items-center justify-center h-12 px-6 rounded-lg border border-[#153548] text-[#153548] hover:bg-[#F6F7F4] font-semibold text-[15px]"
              >
                {GU_DICT.hero.ctaQuote}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#F6F7F4] border border-[#DCE4E2]">
              <Image
                src="/brand/hero-showcase.jpg"
                alt="Uday Dairy Equipments — Cream Separator, Milk Analyser, Valona, and Milk Can"
                fill
                className="object-cover"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#DCE4E2] rounded-xl p-6">
            <ShieldCheck className="w-7 h-7 text-[#16745B] mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#153548] mb-1.5">{GU_DICT.pillars[0].title}</h2>
            <p className="text-sm text-[#52646C] leading-relaxed">{GU_DICT.pillars[0].desc}</p>
          </div>
          <div className="bg-white border border-[#DCE4E2] rounded-xl p-6">
            <Wrench className="w-7 h-7 text-[#16745B] mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#153548] mb-1.5">{GU_DICT.pillars[1].title}</h2>
            <p className="text-sm text-[#52646C] leading-relaxed">{GU_DICT.pillars[1].desc}</p>
          </div>
          <div className="bg-white border border-[#DCE4E2] rounded-xl p-6">
            <PhoneCall className="w-7 h-7 text-[#16745B] mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#153548] mb-1.5">{GU_DICT.pillars[2].title}</h2>
            <p className="text-sm text-[#52646C] leading-relaxed">{GU_DICT.pillars[2].desc}</p>
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-[28px] lg:text-[34px] font-bold text-[#153548]">
              {GU_DICT.categories.heading}
            </h2>
            <p className="text-sm text-[#52646C] mt-1">{GU_DICT.categories.subheading}</p>
          </div>
          <Link href="/gu/products" className="text-sm font-semibold text-[#16745B] hover:underline">
            {GU_DICT.categories.viewAll}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {priorityCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products/${cat.slug}`}
              className="group bg-white border border-[#DCE4E2] rounded-xl p-6 hover:border-[#16745B] transition-colors flex flex-col justify-between"
            >
              <div>
                <h3 className="text-xl font-bold text-[#153548] group-hover:text-[#16745B]">
                  {cat.nameGu || cat.nameEn}
                </h3>
                {cat.descriptionEn && (
                  <p className="mt-2 text-sm text-[#52646C]">{cat.descriptionEn}</p>
                )}
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#16745B]">
                {GU_DICT.categories.explore} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white border-t border-[#DCE4E2] mt-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <p className="text-sm text-[#52646C]">{settings.address}</p>
          <a
            href={`tel:${settings.phonePrimary.replace(/\s+/g, "")}`}
            className="h-11 px-5 rounded-lg border border-[#153548] text-[#153548] font-semibold text-sm inline-flex items-center"
          >
            {settings.phonePrimary}
          </a>
        </div>
      </section>
    </div>
  );
}
