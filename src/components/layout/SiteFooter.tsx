import Link from "next/link";
import { Phone, MapPin } from "lucide-react";

interface SiteFooterProps {
  businessName: string;
  phonePrimary: string;
  phoneSecondary: string;
  address: string;
  gstin: string | null;
  businessHours: string | null;
}

export function SiteFooter({
  businessName,
  phonePrimary,
  phoneSecondary,
  address,
  gstin,
  businessHours,
}: SiteFooterProps) {
  return (
    <footer className="bg-[#153548] text-white mt-auto pb-20 lg:pb-0">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <h2 className="text-lg font-bold text-white mb-3">{businessName}</h2>
          <p className="text-sm text-[#DCE4E2] leading-relaxed mb-4">
            Dairy equipment. Decades of experience. Serving farmers, dairy owners,
            retailers, and wholesale buyers across Gujarat.
          </p>
          {gstin && (
            <p className="text-xs text-[#C5A063] font-medium">
              GSTIN: {gstin}
            </p>
          )}
          {businessHours && (
            <p className="text-xs text-[#DCE4E2] mt-1">Hours: {businessHours}</p>
          )}
        </div>

        <div>
          <h3 className="text-base font-semibold text-white mb-3">Quick Links</h3>
          <ul className="space-y-2 text-sm text-[#DCE4E2]">
            <li>
              <Link href="/products" className="hover:text-white hover:underline">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/wholesale" className="hover:text-white hover:underline">
                Wholesale Enquiries
              </Link>
            </li>
            <li>
              <Link href="/service" className="hover:text-white hover:underline">
                Service &amp; Support
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white hover:underline">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white hover:underline">
                Contact &amp; Location
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-white hover:underline">
                Privacy &amp; Data Notice
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-base font-semibold text-white mb-3">Contact Us</h3>
          <div className="space-y-3 text-sm text-[#DCE4E2]">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-1 shrink-0 text-[#C5A063]" aria-hidden="true" />
              <span>{address}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 shrink-0 text-[#C5A063]" aria-hidden="true" />
              <a
                href={`tel:${phonePrimary.replace(/\s+/g, "")}`}
                className="hover:text-white hover:underline"
              >
                {phonePrimary}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 shrink-0 text-[#C5A063]" aria-hidden="true" />
              <a
                href={`tel:${phoneSecondary.replace(/\s+/g, "")}`}
                className="hover:text-white hover:underline"
              >
                {phoneSecondary}
              </a>
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#DCE4E2]">
          <span>&copy; {new Date().getFullYear()} {businessName}. All rights reserved.</span>
          <span>Enquiry-only digital showroom. Offline quotation &amp; fulfillment.</span>
        </div>
      </div>
    </footer>
  );
}
