"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Phone, Globe } from "lucide-react";

interface SiteHeaderProps {
  phonePrimary: string;
  phoneSecondary: string;
  locale?: "en" | "gu";
}

export function SiteHeader({ phonePrimary, phoneSecondary, locale = "en" }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const prefix = locale === "gu" ? "/gu" : "";
  const switchHref =
    locale === "gu"
      ? pathname.replace(/^\/gu/, "") || "/"
      : `/gu${pathname === "/" ? "" : pathname}`;

  const NAV_LINKS =
    locale === "gu"
      ? [
          { href: "/gu", label: "હોમ" },
          { href: "/gu/products", label: "પ્રોડક્ટ્સ" },
          { href: "/gu/about", label: "અમારા વિશે" },
          { href: "/gu/wholesale", label: "હોલસેલ" },
          { href: "/gu/service", label: "સર્વિસ અને સપોર્ટ" },
          { href: "/gu/contact", label: "સંપર્ક" },
        ]
      : [
          { href: "/", label: "Home" },
          { href: "/products", label: "Products" },
          { href: "/about", label: "About" },
          { href: "/wholesale", label: "Wholesale" },
          { href: "/service", label: "Service & Support" },
          { href: "/contact", label: "Contact" },
        ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#DCE4E2]">
      {/* Top contact strip (desktop) */}
      <div className="hidden lg:block bg-[#153548] text-white text-xs">
        <div className="max-w-[1280px] mx-auto px-10 h-[34px] flex items-center justify-between">
          <span>Ahmedabad, Gujarat — Dairy Equipment Showroom</span>
          <div className="flex items-center gap-6">
            <a
              href={`tel:${phonePrimary.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1.5 hover:underline"
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              {phonePrimary}
            </a>
            <a
              href={`tel:${phoneSecondary.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1.5 hover:underline"
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              {phoneSecondary}
            </a>
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 h-16 lg:h-[76px] flex items-center justify-between gap-4">
        <Link
          href={locale === "gu" ? "/gu" : "/"}
          className="flex items-center gap-3 min-h-[44px] focus-visible:outline-[#005FCC]"
        >
          <Image
            src="/brand/logo.jpg"
            alt="Uday Dairy Equipments"
            width={44}
            height={44}
            className="rounded-md object-contain bg-white border border-[#DCE4E2]"
            priority
          />
          <span className="font-bold text-sm sm:text-lg text-[#153548] leading-tight whitespace-nowrap">
            Uday Dairy Equipments
          </span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[15px] font-medium px-2 py-2 rounded-md transition-colors ${
                  active
                    ? "text-[#16745B] font-semibold"
                    : "text-[#172B36] hover:text-[#16745B]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div
            className="inline-flex items-center gap-1.5 text-sm px-2.5 py-1.5 rounded-md border border-[#DCE4E2]"
            aria-label="Language switcher"
          >
            <Globe className="w-4 h-4 text-[#52646C]" aria-hidden="true" />
            <Link
              href={locale === "gu" ? switchHref : pathname}
              className={
                locale === "en"
                  ? "font-bold text-[#16745B]"
                  : "text-[#52646C] hover:text-[#153548]"
              }
            >
              EN
            </Link>
            <span className="text-[#DCE4E2]" aria-hidden="true">|</span>
            <Link
              href={locale === "gu" ? pathname : switchHref}
              className={
                locale === "gu"
                  ? "font-bold text-[#16745B]"
                  : "text-[#52646C] hover:text-[#153548]"
              }
            >
              ગુજ
            </Link>
          </div>
          <Link
            href={`${prefix}/contact#enquiry-form`}
            className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white text-[15px] font-semibold transition-colors"
          >
            {locale === "gu" ? "પૂછપરછ કરો" : "Enquire"}
          </Link>
        </nav>

        {/* Mobile language switcher & menu toggle */}
        <div className="lg:hidden flex items-center gap-2">
          <div
            className="inline-flex items-center gap-1 text-xs px-2 py-1.5 rounded-md border border-[#DCE4E2]"
            aria-label="Mobile language switcher"
          >
            <Globe className="w-3.5 h-3.5 text-[#52646C]" aria-hidden="true" />
            <Link
              href={locale === "gu" ? switchHref : pathname}
              className={locale === "en" ? "font-bold text-[#16745B]" : "text-[#52646C]"}
            >
              EN
            </Link>
            <span className="text-[#DCE4E2]" aria-hidden="true">|</span>
            <Link
              href={locale === "gu" ? pathname : switchHref}
              className={locale === "gu" ? "font-bold text-[#16745B]" : "text-[#52646C]"}
            >
              ગુજ
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex items-center justify-center w-11 h-10 rounded-lg border border-[#DCE4E2] text-[#153548]"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#DCE4E2] bg-white px-4 py-4 space-y-2"
        >
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block min-h-[44px] px-3 py-2.5 rounded-lg text-base font-medium ${
                  active
                    ? "bg-[#F6F7F4] text-[#16745B] font-semibold"
                    : "text-[#172B36] hover:bg-[#F6F7F4]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/contact#enquiry-form"
            onClick={() => setMobileOpen(false)}
            className="block text-center min-h-[48px] leading-[48px] rounded-lg bg-[#16745B] hover:bg-[#115E49] text-white font-semibold"
          >
            Enquire Now
          </Link>
        </nav>
      )}
    </header>
  );
}
