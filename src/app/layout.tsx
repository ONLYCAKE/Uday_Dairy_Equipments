import type { Metadata } from "next";
import { Manrope, Inter, Noto_Sans_Gujarati } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const notoGujarati = Noto_Sans_Gujarati({
  subsets: ["gujarati"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-gujarati",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Uday Dairy Equipments | Dairy Equipment Showroom, Ahmedabad",
    template: "%s | Uday Dairy Equipments",
  },
  description:
    "Explore cream separators, valonas, milk analysers, milk cans, and dairy processing equipment from Uday Dairy Equipments, Ahmedabad, Gujarat.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  icons: {
    icon: "/brand/logo.png",
    apple: "/brand/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${inter.variable} ${notoGujarati.variable}`}
    >
      <body className="min-h-screen antialiased flex flex-col">
        {children}
      </body>
    </html>
  );
}
