import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Wrench, PhoneCall } from "lucide-react";
import {
  getPublishedCategories,
  getPublishedProducts,
  getPublicSettings,
} from "@/server/services/catalogue.service";
import { db } from "@/server/db";
import { BlurText } from "@/components/ui/BlurText";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { CountUp } from "@/components/ui/CountUp";
import { ReviewCarousel } from "@/components/ui/ReviewCarousel";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { ScrollStack } from "@/components/ui/ScrollStack";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, featuredResult, settings, reviews] = await Promise.all([
    getPublishedCategories().catch(() => []),
    getPublishedProducts({ limit: 6, sort: "newest" }).catch(() => ({
      items: [],
      meta: { total: 0, page: 1, limit: 6, totalPages: 0 },
    })),
    getPublicSettings().catch(() => ({
      phonePrimary: "+91 9974396581",
      phoneSecondary: "+91 9228157871",
      address:
        "48/B, Vijay Plaza, 3, Dayanand Road, in front of Eka Club, Ahmedabad, Gujarat 380022, India",
      establishedYear: "1975",
    })),
    db.customerReview
      .findMany({
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      })
      .catch(() => []),
  ]);

  const prioritySlugs = ["cream-separators", "valonas-churners", "milk-analysers"];
  const priorityCategories = categories.filter((c) => prioritySlugs.includes(c.slug));
  const otherCategories = categories.filter((c) => !prioritySlugs.includes(c.slug));

  return (
    <div>
      {/* Split Hero with subtle background image */}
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
              Since {settings.establishedYear || "1975"} • Ahmedabad, Gujarat
            </span>
            <h1 className="text-[36px] lg:text-[54px] font-bold leading-[1.12] text-[#153548]">
              <BlurText text="Dairy equipment. Decades of experience." />
            </h1>
            <p className="text-[17px] lg:text-[18px] text-[#52646C] leading-[1.5]">
              Trusted dairy equipment supplier, trader, and service partner for farmers,
              dairy owners, retailers, and wholesale buyers across Gujarat.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white font-semibold text-[15px] transition-colors"
              >
                Explore Products
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact#enquiry-form"
                className="inline-flex items-center justify-center h-12 px-6 rounded-lg border border-[#153548] text-[#153548] hover:bg-[#F6F7F4] font-semibold text-[15px] transition-colors"
              >
                Request a Quote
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

      {/* Verified Heritage Stats */}
      <section className="bg-[#153548] text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
          <div>
            <p className="text-3xl font-bold text-[#C5A063]">
              <CountUp from={1900} to={1975} />
            </p>
            <p className="text-xs text-[#DCE4E2] mt-1">Established in Ahmedabad</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-[#C5A063]">
              <CountUp to={50} suffix="+" />
            </p>
            <p className="text-xs text-[#DCE4E2] mt-1">Years of Dairy Equipment Experience</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-[#C5A063]">
              <CountUp to={featuredResult.meta.total || 31} />
            </p>
            <p className="text-xs text-[#DCE4E2] mt-1">Published Equipment Models</p>
          </div>
        </div>
      </section>

      {/* Three Trust Pillars */}
      <ScrollReveal>
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SpotlightCard className="p-6">
            <ShieldCheck className="w-7 h-7 text-[#16745B] mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#153548] mb-1.5">
              Direct Showroom Guidance
            </h2>
            <p className="text-sm text-[#52646C]">
              Discuss your daily milk volume and setup requirements directly with our Ahmedabad team.
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-6">
            <Wrench className="w-7 h-7 text-[#16745B] mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#153548] mb-1.5">
              Service &amp; Spares Enquiry
            </h2>
            <p className="text-sm text-[#52646C]">
              Submit maintenance or spare-part requests for cream separators, analysers, and dairy machines.
            </p>
          </SpotlightCard>
          <SpotlightCard className="p-6">
            <PhoneCall className="w-7 h-7 text-[#16745B] mb-3" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#153548] mb-1.5">
              Offline Quotation &amp; Bulk Supply
            </h2>
            <p className="text-sm text-[#52646C]">
              Transparent offline quotations tailored for individual farmers, dairies, and wholesale dealers.
            </p>
          </SpotlightCard>
        </div>
        </section>
      </ScrollReveal>

      {/* Priority Categories */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-[28px] lg:text-[36px] font-bold text-[#153548]">
              Core Equipment Categories
            </h2>
            <p className="text-sm text-[#52646C] mt-1">
              Browse our primary dairy equipment lines.
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-[#16745B] hover:underline"
          >
            View all &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {priorityCategories.map((cat) => (
            <SpotlightCard key={cat.id} className="p-6">
              <Link href={`/products/${cat.slug}`} className="flex flex-col justify-between h-full">
                <div>
                  <h3 className="text-xl font-bold text-[#153548]">{cat.nameEn}</h3>
                  {cat.descriptionEn && (
                    <p className="mt-2 text-sm text-[#52646C]">{cat.descriptionEn}</p>
                  )}
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#16745B]">
                  Explore category <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            </SpotlightCard>
          ))}
        </div>

        {otherCategories.length > 0 && (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {otherCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products/${cat.slug}`}
                className="bg-white border border-[#DCE4E2] rounded-xl p-5 hover:border-[#16745B] transition-colors"
              >
                <h3 className="text-base font-bold text-[#153548]">{cat.nameEn}</h3>
                {cat.descriptionEn && (
                  <p className="mt-1 text-xs text-[#52646C]">{cat.descriptionEn}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Published Products */}
      {featuredResult.items.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-[28px] lg:text-[34px] font-bold text-[#153548]">
                Featured Equipment
              </h2>
              <p className="text-sm text-[#52646C] mt-1">
                Verified models ready for retail and wholesale enquiries.
              </p>
            </div>
            <Link href="/products" className="text-sm font-semibold text-[#16745B] hover:underline">
              Browse all &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredResult.items.map((product) => {
              const thumb = product.media[0];
              return (
                <SpotlightCard key={product.id} className="flex flex-col">
                  <div className="relative aspect-[4/3] bg-[#F6F7F4] border-b border-[#DCE4E2]">
                    {thumb ? (
                      <Image
                        src={thumb.url}
                        alt={thumb.altEn}
                        fill
                        className="object-contain p-3"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-[#52646C]">
                        Photo awaiting verification
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-medium text-[#16745B]">
                        {product.category.nameEn}
                      </span>
                      <h3 className="text-lg font-bold text-[#153548] mt-1">{product.nameEn}</h3>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Link
                        href={`/products/${product.category.slug}/${product.slug}`}
                        className="flex-1 h-10 rounded-lg border border-[#153548] text-[#153548] text-xs font-semibold inline-flex items-center justify-center"
                      >
                        View Details
                      </Link>
                      <Link
                        href={`/products/${product.category.slug}/${product.slug}#enquire`}
                        className="flex-1 h-10 rounded-lg bg-[#16745B] text-white text-xs font-semibold inline-flex items-center justify-center"
                      >
                        Enquire
                      </Link>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </section>
      )}

      {/* Customer Ratings & Reviews */}
      {reviews.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
          <div className="mb-6">
            <h2 className="text-[28px] lg:text-[34px] font-bold text-[#153548]">
              Customer Ratings &amp; Reviews
            </h2>
            <p className="text-sm text-[#52646C] mt-1">
              Source-attributed buyer feedback from IndiaMART.
            </p>
          </div>
          <ScrollStack reviews={reviews} locale="en" />
        </section>
      )}

      {/* Wholesale & Service Split */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#153548] text-white rounded-xl p-8 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Wholesale &amp; Dealer Enquiries
              </h2>
              <p className="text-sm text-[#DCE4E2] leading-relaxed">
                Equipping a dairy society, retail counter, or multiple collection centres?
                Share your product list and estimated quantities for an offline quotation.
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/wholesale"
                className="inline-flex items-center justify-center h-12 px-6 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white font-semibold text-sm"
              >
                Wholesale Enquiry
              </Link>
            </div>
          </div>

          <div className="bg-white border border-[#DCE4E2] rounded-xl p-8 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#153548] mb-2">
                Service &amp; Spare Parts
              </h2>
              <p className="text-sm text-[#52646C] leading-relaxed">
                Need assistance with an existing cream separator, milk analyser, or dairy
                machine? Submit a support request with your equipment details.
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/service"
                className="inline-flex items-center justify-center h-12 px-6 rounded-lg border border-[#153548] text-[#153548] hover:bg-[#F6F7F4] font-semibold text-sm"
              >
                Request Support
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="bg-white border-t border-[#DCE4E2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-[#153548]">
              Speak with our Ahmedabad team
            </h2>
            <p className="text-sm text-[#52646C] mt-1">{settings.address}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={`tel:${settings.phonePrimary.replace(/\s+/g, "")}`}
              className="inline-flex items-center justify-center h-12 px-5 rounded-lg border border-[#153548] text-[#153548] font-semibold text-sm"
            >
              Call {settings.phonePrimary}
            </a>
            <Link
              href="/contact#enquiry-form"
              className="inline-flex items-center justify-center h-12 px-6 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white font-semibold text-sm"
            >
              Send Enquiry
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
