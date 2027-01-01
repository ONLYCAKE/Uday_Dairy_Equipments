import Link from "next/link";
import Image from "next/image";
import {
  getPublishedCategories,
  getPublishedProducts,
} from "@/server/services/catalogue.service";
import { GU_DICT } from "@/lib/i18n/gu";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "પ્રોડક્ટ્સ | ઉદય ડેરી ઇક્વિપમેન્ટ્સ",
  description: "ઉદય ડેરી ઇક્વિપમેન્ટ્સના ડેરી સાધનો અને શ્રેણીઓ જુઓ.",
  alternates: {
    canonical: "/gu/products",
    languages: { en: "/products", gu: "/gu/products" },
  },
};

export default async function GujaratiProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q || "";
  const category = sp.category || "";
  const sort =
    sp.sort === "name_asc" || sp.sort === "name_desc" ? sp.sort : "newest";
  const page = Math.max(1, Number(sp.page || "1") || 1);

  const [categories, result] = await Promise.all([
    getPublishedCategories().catch(() => []),
    getPublishedProducts({
      q: q || undefined,
      categorySlug: category || undefined,
      sort,
      page,
      limit: 24,
    }).catch(() => ({
      items: [],
      meta: { total: 0, page: 1, limit: 24, totalPages: 0 },
    })),
  ]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
      <nav aria-label="Breadcrumb" className="text-xs text-[#52646C] mb-4">
        <Link href="/gu" className="hover:underline">હોમ</Link> /{" "}
        <span className="text-[#153548] font-medium">પ્રોડક્ટ્સ</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-[32px] lg:text-[40px] font-bold text-[#153548]">
          {GU_DICT.products.title}
        </h1>
        <p className="text-sm text-[#52646C] mt-1">
          કુલ {result.meta.total} પ્રકાશિત પ્રોડક્ટ્સ
        </p>
      </div>

      <form
        method="GET"
        action="/gu/products"
        className="bg-white border border-[#DCE4E2] rounded-xl p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder={GU_DICT.products.searchPlaceholder}
          className="w-full h-10 px-3.5 rounded-lg border border-[#788C91] text-sm"
        />
        <select
          name="category"
          defaultValue={category}
          className="w-full h-10 px-3.5 rounded-lg border border-[#788C91] text-sm bg-white"
        >
          <option value="">{GU_DICT.products.allCategories}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.nameGu || c.nameEn}
            </option>
          ))}
        </select>
        <select
          name="sort"
          defaultValue={sort}
          className="w-full h-10 px-3.5 rounded-lg border border-[#788C91] text-sm bg-white"
        >
          <option value="newest">નવીનતમ</option>
          <option value="name_asc">નામ (A–Z)</option>
          <option value="name_desc">નામ (Z–A)</option>
        </select>
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 h-10 px-4 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white font-semibold text-sm"
          >
            {GU_DICT.products.apply}
          </button>
          {(q || category) && (
            <Link
              href="/gu/products"
              className="h-10 px-4 rounded-lg border border-[#DCE4E2] text-[#153548] font-medium text-sm inline-flex items-center"
            >
              {GU_DICT.products.clear}
            </Link>
          )}
        </div>
      </form>

      {result.items.length === 0 ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-10 text-center">
          <h2 className="text-xl font-bold text-[#153548]">{GU_DICT.products.noResults}</h2>
          <p className="text-sm text-[#52646C] mt-2">{GU_DICT.products.noResultsDesc}</p>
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
                      ફોટો ચકાસણી બાકી
                    </div>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-medium text-[#16745B]">
                      {product.category.nameGu || product.category.nameEn}
                    </span>
                    <h2 className="text-lg font-bold text-[#153548] mt-1">
                      {product.nameGu || product.nameEn}
                    </h2>
                  </div>
                  <div className="mt-5 flex gap-2">
                    <Link
                      href={`/products/${product.category.slug}/${product.slug}`}
                      className="flex-1 h-10 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold inline-flex items-center justify-center"
                    >
                      {GU_DICT.products.viewDetails}
                    </Link>
                    <Link
                      href={`/products/${product.category.slug}/${product.slug}#enquire`}
                      className="flex-1 h-10 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center justify-center"
                    >
                      {GU_DICT.products.enquire}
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
