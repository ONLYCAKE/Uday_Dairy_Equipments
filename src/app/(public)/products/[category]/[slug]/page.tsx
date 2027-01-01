import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Phone, MessageSquare } from "lucide-react";
import {
  getPublishedProductDetail,
  getPublicSettings,
} from "@/server/services/catalogue.service";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { ProductGallery } from "@/components/catalogue/ProductGallery";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const product = await getPublishedProductDetail(category, slug).catch(() => null);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.nameEn,
    description:
      product.summaryEn ||
      `${product.nameEn} in ${product.category.nameEn} — enquire with Uday Dairy Equipments, Ahmedabad.`,
    alternates: {
      canonical: `/products/${category}/${slug}`,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const [product, settings] = await Promise.all([
    getPublishedProductDetail(category, slug).catch(() => null),
    getPublicSettings().catch(() => ({
      phonePrimary: "+91 9974396581",
      whatsappNumber: null,
    })),
  ]);

  if (!product) notFound();

  const primaryMedia = product.media[0];

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://uday-dairy-equipments.netlify.app";

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.nameEn,
            ...(product.sku ? { sku: product.sku } : {}),
            ...(product.model ? { model: product.model } : {}),
            category: product.category.nameEn,
            description: product.summaryEn || `${product.nameEn} from Uday Dairy Equipments, Ahmedabad.`,
            ...(product.media[0]?.url ? { image: product.media.map((m) => m.url) } : {}),
            url: `${baseUrl}/products/${product.category.slug}/${product.slug}`,
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
              { "@type": "ListItem", position: 2, name: "Products", item: `${baseUrl}/products` },
              {
                "@type": "ListItem",
                position: 3,
                name: product.category.nameEn,
                item: `${baseUrl}/products/${product.category.slug}`,
              },
              {
                "@type": "ListItem",
                position: 4,
                name: product.nameEn,
                item: `${baseUrl}/products/${product.category.slug}/${product.slug}`,
              },
            ],
          }),
        }}
      />
      <div className="mb-3">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#DBE2E5] bg-white text-xs font-semibold text-[#143449] hover:bg-[#F5F7F5] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Products
        </Link>
      </div>
      <nav aria-label="Breadcrumb" className="text-xs text-[#52646C]">
        <Link href="/" className="hover:underline">Home</Link> /{" "}
        <Link href="/products" className="hover:underline">Products</Link> /{" "}
        <Link href={`/products/${product.category.slug}`} className="hover:underline">
          {product.category.nameEn}
        </Link>{" "}
        / <span className="text-[#153548] font-medium">{product.nameEn}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery media={product.media} />
        </div>

        {/* Info & Specs */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#16745B]">
              {product.category.nameEn}
            </span>
            <h1 className="text-[28px] lg:text-[36px] font-bold text-[#153548] mt-1">
              {product.nameEn}
            </h1>
            {product.model && (
              <p className="text-sm text-[#52646C] mt-1">Model: {product.model}</p>
            )}
            {product.summaryEn && (
              <p className="text-base text-[#172B36] mt-3 leading-relaxed">
                {product.summaryEn}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="#enquire"
              className="h-12 px-6 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white font-semibold text-sm inline-flex items-center justify-center"
            >
              Request Quotation
            </a>
            <a
              href={`tel:${settings.phonePrimary.replace(/\s+/g, "")}`}
              className="h-12 px-5 rounded-lg border border-[#153548] text-[#153548] font-semibold text-sm inline-flex items-center gap-2"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              Call {settings.phonePrimary}
            </a>
            {settings.whatsappNumber && (
              <a
                href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
                  `Hello Uday Dairy Equipments, I am interested in ${product.nameEn}${
                    product.sku ? ` (${product.sku})` : ""
                  }. Page: ${process.env.NEXT_PUBLIC_SITE_URL || "https://udaydairyequipments.netlify.app"}/products/${product.category.slug}/${product.slug}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-5 rounded-lg border border-[#16745B] text-[#16745B] font-semibold text-sm inline-flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                WhatsApp 1
              </a>
            )}
            {"whatsappSecondary" in settings && settings.whatsappSecondary && (
              <a
                href={`https://wa.me/${settings.whatsappSecondary.replace(/\D/g, "")}?text=${encodeURIComponent(
                  `Hello Uday Dairy Equipments, I am interested in ${product.nameEn}${
                    product.sku ? ` (${product.sku})` : ""
                  }. Page: ${process.env.NEXT_PUBLIC_SITE_URL || "https://udaydairyequipments.netlify.app"}/products/${product.category.slug}/${product.slug}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-5 rounded-lg border border-[#16745B] text-[#16745B] font-semibold text-sm inline-flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                WhatsApp 2
              </a>
            )}
          </div>

          {/* Verified Specifications */}
          {product.specs.length > 0 && (
            <div className="bg-white border border-[#DCE4E2] rounded-xl overflow-hidden">
              <h2 className="text-base font-bold text-[#153548] px-5 py-3.5 border-b border-[#DCE4E2] bg-[#F6F7F4]">
                Verified Specifications
              </h2>
              <dl className="divide-y divide-[#DCE4E2]">
                {product.specs.map((spec) => (
                  <div
                    key={spec.id}
                    className="px-5 py-3 grid grid-cols-2 gap-4 text-sm"
                  >
                    <dt className="font-medium text-[#52646C]">{spec.labelEn}</dt>
                    <dd className="text-[#172B36] font-medium">
                      {spec.valueEn} {spec.unit || ""}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {product.descriptionEn && (
            <div className="text-sm text-[#172B36] leading-relaxed whitespace-pre-line">
              {product.descriptionEn}
            </div>
          )}
        </div>
      </div>

      {/* Prefilled Quote Form */}
      <section id="enquire" className="pt-4">
        <EnquiryForm
          type="RETAIL"
          productId={product.id}
          productName={product.nameEn}
          phonePrimary={settings.phonePrimary}
          title={`Request Quotation for ${product.nameEn}`}
          submitLabel="Request Quotation"
        />
      </section>
    </div>
  );
}
