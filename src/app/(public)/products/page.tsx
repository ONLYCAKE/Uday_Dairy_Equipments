import Link from "next/link";
import Image from "next/image";
import {
  getPublishedCategories,
  getPublishedProducts,
} from "@/server/services/catalogue.service";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Products",
  description: "Browse dairy equipment categories and verified products from Uday Dairy Equipments.",
  alternates: {
    canonical: "/products",
    languages: { en: "/products", gu: "/gu/products" },
  },
};

export default async function ProductsPage({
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
        <Link href="/" className="hover:underline">Home</Link> /{" "}
        <span className="text-[#153548] font-medium">Products</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[32px] lg:text-[40px] font-bold text-[#153548]">
            Dairy Equipment Catalogue
          </h1>
          <p className="text-sm text-[#52646C] mt-1">
            Showing {result.meta.total} published {result.meta.total === 1 ? "product" : "products"}
          </p>
        </div>
      </div>

      {/* Search & Filter Form */}
      <form
        method="GET"
        action="/products"
        className="bg-white border border-[#DCE4E2] rounded-xl p-4 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <div>
          <label htmlFor="prod-q" className="sr-only">Search equipment</label>
          <input
            id="prod-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search cream separator, valona, analyser..."
            className="w-full h-12 px-3.5 rounded-lg border border-[#788C91] text-sm"
          />
        </div>

        <div>
          <label htmlFor="prod-cat" className="sr-only">Category</label>
          <select
            id="prod-cat"
            name="category"
            defaultValue={category}
            className="w-full h-12 px-3.5 rounded-lg border border-[#788C91] text-sm bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="prod-sort" className="sr-only">Sort by</label>
          <select
            id="prod-sort"
            name="sort"
            defaultValue={sort}
            className="w-full h-12 px-3.5 rounded-lg border border-[#788C91] text-sm bg-white"
          >
            <option value="newest">Newest</option>
            <option value="name_asc">Name (A–Z)</option>
            <option value="name_desc">Name (Z–A)</option>
          </select>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 h-12 px-4 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white font-semibold text-sm"
          >
            Apply
          </button>
          {(q || category) && (
            <Link
              href="/products"
              className="h-12 px-4 rounded-lg border border-[#DCE4E2] text-[#153548] font-medium text-sm inline-flex items-center"
            >
              Clear
            </Link>
          )}
        </div>
      </form>

      {/* Product Grid */}
      {result.items.length === 0 ? (
        <div className="bg-white border border-[#DCE4E2] rounded-xl p-10 text-center">
          <h2 className="text-xl font-bold text-[#153548]">No matching products found</h2>
          <p className="text-sm text-[#52646C] mt-2 max-w-md mx-auto">
            Try clearing your filters or contact our Ahmedabad showroom directly to enquire
            about specific dairy equipment.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/products"
              className="h-11 px-5 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold inline-flex items-center"
            >
              Reset Filters
            </Link>
            <Link
              href="/contact#enquiry-form"
              className="h-11 px-5 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center"
            >
              Contact Us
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
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#52646C] px-4 text-center">
                      Photo awaiting verification
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-medium text-[#16745B]">
                      {product.category.nameEn}
                    </span>
                    <h2 className="text-lg font-bold text-[#153548] mt-1">
                      {product.nameEn}
                    </h2>
                    {product.capacityValue && product.capacityUnit && (
                      <p className="text-xs text-[#52646C] mt-1">
                        Capacity: {product.capacityValue} {product.capacityUnit}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex gap-2">
                    <Link
                      href={`/products/${product.category.slug}/${product.slug}`}
                      className="flex-1 h-11 rounded-lg border border-[#153548] text-[#153548] hover:bg-[#F6F7F4] text-sm font-semibold inline-flex items-center justify-center"
                    >
                      View Details
                    </Link>
                    <Link
                      href={`/products/${product.category.slug}/${product.slug}#enquire`}
                      className="flex-1 h-11 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white text-sm font-semibold inline-flex items-center justify-center"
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
      {/* Pagination */}
      {result.meta.totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3">
          {page > 1 && (
            <Link
              href={`/products?${new URLSearchParams({
                ...(q ? { q } : {}),
                ...(category ? { category } : {}),
                ...(sort !== "newest" ? { sort } : {}),
                page: String(page - 1),
              }).toString()}`}
              className="h-11 px-4 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold inline-flex items-center"
            >
              Previous
            </Link>
          )}
          <span className="text-sm text-[#52646C]">
            Page {page} of {result.meta.totalPages}
          </span>
          {page < result.meta.totalPages && (
            <Link
              href={`/products?${new URLSearchParams({
                ...(q ? { q } : {}),
                ...(category ? { category } : {}),
                ...(sort !== "newest" ? { sort } : {}),
                page: String(page + 1),
              }).toString()}`}
              className="h-11 px-4 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold inline-flex items-center"
            >
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
