"use client";

import Link from "next/link";
import { Phone, MessageSquare, FileText } from "lucide-react";

interface MobileContactBarProps {
  phonePrimary: string;
  whatsappNumber: string | null;
}

export function MobileContactBar({
  phonePrimary,
  whatsappNumber,
}: MobileContactBarProps) {
  return (
    <div
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#DCE4E2] px-3 py-2 flex items-center gap-2 shadow-[0_-4px_20px_rgba(21,53,72,0.08)]"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <a
        href={`tel:${phonePrimary.replace(/\s+/g, "")}`}
        className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#153548] text-[#153548] text-sm font-semibold"
      >
        <Phone className="w-4 h-4" aria-hidden="true" />
        Call
      </a>

      {whatsappNumber && (
        <a
          href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
            "Hello Uday Dairy Equipments, I would like to enquire about dairy equipment."
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#16745B] text-[#16745B] text-sm font-semibold"
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          WhatsApp
        </a>
      )}

      <Link
        href="/contact#enquiry-form"
        className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#16745B] text-white text-sm font-semibold"
      >
        <FileText className="w-4 h-4" aria-hidden="true" />
        Enquire
      </Link>
    </div>
  );
}
