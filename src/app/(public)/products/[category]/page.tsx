import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPublishedCategories,
  getPublishedProducts,
} from "@/server/services/catalogue.service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const categories = await getPublishedCategories().catch(() => []);
  const current = categories.find((c) => c.slug === category);
  if (!current) return { title: "Category Not Found" };

  return {
    title: current.nameEn,
    description: current.descriptionEn || `Browse ${current.nameEn} from Uday Dairy Equipments, Ahmedabad.`,
    alternates: { canonical: `/products/${category}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const categories = await getPublishedCategories().catch(() => []);
  const current = categories.find((c) => c.slug === category);
  if (!current) notFound();

  const result = await getPublishedProducts({ categorySlug: category, limit: 24 }).catch(
    () => ({ items: [], meta: { total: 0, page: 1, limit: 24, totalPages: 0 } })
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <nav aria-label="Breadcrumb" className="text-xs text-[#52646C] mb-4">
        <Link href="/" className="hover:underline">Home</Link> /{" "}
        <Link href="/products" className="hover:underline">Products</Link> /{" "}
        <span className="text-[#153548] font-medium">{current.nameEn}</span>
      </nav>

      <h1 className="text-[32px] lg:text-[40px] font-bold text-[#153548]">
        {current.nameEn}
      </h1>
      {current.descriptionEn && (
        <p className="text-base text-[#52646C] mt-2 max-w-2xl">{current.descriptionEn}</p>
      )}
      <p className="text-sm text-[#52646C] mt-2 mb-8">
        {result.meta.total} published {result.meta.total === 1 ? "product" : "products"}
      </p>

      {result.items.length === 0 ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-10 text-center">
          <h2 className="text-xl font-bold text-[#153548]">
            Products in this category are being verified
          </h2>
          <p className="text-sm text-[#52646C] mt-2 max-w-md mx-auto">
            Contact our Ahmedabad team directly for current availability and specifications.
          </p>
          <div className="mt-6">
            <Link
              href="/contact#enquiry-form"
              className="h-11 px-6 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center"
            >
              Send General Enquiry
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {result.items.map((product) => {
            const thumb = product.media[0];
            return (
              <div
                key={product.id}
                className="bg-white border border-[#DCE4E2] rounded-xl overflow-hidden flex flex-col"
              >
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
                    <h2 className="text-lg font-bold text-[#153548]">{product.nameEn}</h2>
                    {product.summaryEn && (
                      <p className="text-xs text-[#52646C] mt-1 line-clamp-2">
                        {product.summaryEn}
                      </p>
                    )}
                  </div>
                  <div className="mt-5 flex gap-2">
                    <Link
                      href={`/products/${category}/${product.slug}`}
                      className="flex-1 h-11 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold inline-flex items-center justify-center"
                    >
                      View Details
                    </Link>
                    <Link
                      href={`/products/${category}/${product.slug}#enquire`}
                      className="flex-1 h-11 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center justify-center"
                    >
                      Enquire
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
