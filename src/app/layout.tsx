import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Amiri,
} from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { SearchModal } from "@/components/layout/SearchModal";
import { QuickViewModal } from "@/components/product/QuickViewModal";
import { Footer } from "@/components/layout/Footer";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const arabic = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-arabic",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://globalislamic.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
  },
  title: {
    default: "GLOBAL ISLAMIC | Luxury Islamic Wall Art & Arabic Calligraphy",
    template: "%s | GLOBAL ISLAMIC",
  },
  description:
    "Discover museum-grade monochrome Islamic wall art, Ayatul Kursi & Quranic calligraphy frames, architectural Islamic home décor, and bespoke commissions with worldwide delivery.",
  openGraph: {
    type: "website",
    siteName: "GLOBAL ISLAMIC",
    title: "GLOBAL ISLAMIC | Luxury Islamic Wall Art & Arabic Calligraphy",
    description:
      "Timeless Islamic Calligraphy. Thoughtfully Designed for Your Space.",
    images: ["/images/hero-interior.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "GLOBAL ISLAMIC | Luxury Islamic Wall Art",
    description:
      "Timeless Islamic Calligraphy. Thoughtfully Designed for Your Space.",
    images: ["/images/hero-interior.jpg"],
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
      className={`${serif.variable} ${sans.variable} ${arabic.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#000000]">
        <StoreProvider>
          <AnnouncementBar />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <SearchModal />
          <QuickViewModal />
        </StoreProvider>
      </body>
    </html>
  );
}
