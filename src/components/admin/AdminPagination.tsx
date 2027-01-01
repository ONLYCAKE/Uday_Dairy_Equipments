import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function AdminPagination({
  page,
  totalPages,
  basePath,
}: {
  page: number;
  totalPages: number;
  basePath: string;
}) {
  if (totalPages <= 1) return null;

  const prevPage = Math.max(1, page - 1);
  const nextPage = Math.min(totalPages, page + 1);

  return (
    <div className="flex items-center justify-between text-xs text-[#52646C] pt-2">
      <span>
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        {page <= 1 ? (
          <span className="h-10 px-3 rounded-lg border border-[#DCE4E2] bg-white inline-flex items-center gap-1 opacity-40">
            <ChevronLeft className="w-4 h-4" />
            Prev
          </span>
        ) : (
          <Link
            href={`${basePath}?page=${prevPage}`}
            className="h-10 px-3 rounded-lg border border-[#DCE4E2] bg-white inline-flex items-center gap-1 hover:bg-[#F6F7F4]"
          >
            <ChevronLeft className="w-4 h-4" />
            Prev
          </Link>
        )}
        {page >= totalPages ? (
          <span className="h-10 px-3 rounded-lg border border-[#DCE4E2] bg-white inline-flex items-center gap-1 opacity-40">
            Next
            <ChevronRight className="w-4 h-4" />
          </span>
        ) : (
          <Link
            href={`${basePath}?page=${nextPage}`}
            className="h-10 px-3 rounded-lg border border-[#DCE4E2] bg-white inline-flex items-center gap-1 hover:bg-[#F6F7F4]"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
