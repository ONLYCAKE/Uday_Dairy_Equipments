import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-bold text-[#153548]">Page not found</h1>
      <p className="text-sm text-[#52646C] mt-2 max-w-md">
        The page or product you are looking for may have been moved or is no longer published.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/products"
          className="h-11 px-5 rounded-lg bg-[#16745B] text-white text-sm font-semibold inline-flex items-center"
        >
          Browse Products
        </Link>
        <Link
          href="/"
          className="h-11 px-5 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold inline-flex items-center"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
