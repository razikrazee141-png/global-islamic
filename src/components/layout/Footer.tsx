"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

const SHOP_CATEGORIES = [
  { label: "Islamic Wall Arts", href: "/shop?category=islamic-wall-arts" },
  {
    label: "Ayatul Kursi Collection",
    href: "/shop?category=ayatul-kursi-collection",
  },
  {
    label: "Surah Al-Fatiha Collection",
    href: "/shop?category=surah-al-fatiha-collection",
  },
  {
    label: "Allah & Muhammad Calligraphy",
    href: "/shop?category=allah-muhammad-calligraphy",
  },
  { label: "Quranic Verses", href: "/shop?category=quranic-verses" },
  { label: "Arabic Calligraphy", href: "/shop?category=arabic-calligraphy" },
  { label: "Islamic Home Décor", href: "/shop?category=islamic-home-decor" },
  { label: "Customized Islamic Frames", href: "/customize" },
];

const SUPPORT_LINKS = [
  { label: "Track Your Order", href: "/track-order" },
  { label: "Customer Account", href: "/account" },
  { label: "Contact Atelier", href: "/contact" },
  { label: "Shipping Policy", href: "/policies/shipping" },
  { label: "Return Policy", href: "/policies/returns" },
  { label: "Privacy Policy", href: "/policies/privacy" },
  { label: "Terms & Conditions", href: "/policies/terms" },
];

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="bg-[#000000] text-[#FFFFFF] border-t border-white/15">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-16 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <Link
                href="/"
                className="inline-block bg-[#FFFFFF] px-4 py-2 border border-white/20"
              >
                <Image
                  src="/images/logo-trimmed.png"
                  alt="GLOBAL ISLAMIC — Global Islamic Gallery"
                  width={220}
                  height={124}
                  className="h-14 sm:h-16 w-auto object-contain"
                />
              </Link>
              <p className="font-arabic text-xl text-[#888888] mt-3">
                الفن الإسلامي العالمي
              </p>
            </div>
            <p className="text-sm text-[#888888] leading-relaxed max-w-sm">
              An international luxury Islamic art and interior design atelier.
              We translate sacred Quranic verses and classical Arabic
              calligraphy into museum-grade monochrome works for contemporary
              residences worldwide.
            </p>
            <div className="flex items-center gap-6 pt-2">
              <a
                href="https://instagram.com/globalislamic.atelier"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#FFFFFF] hover:text-[#888888] transition-colors"
              >
                <span>Instagram</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://wa.me/919999999999?text=Assalamu%20Alaikum%20Global%20Islamic%20Atelier"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#FFFFFF] hover:text-[#888888] transition-colors"
              >
                <span>WhatsApp Concierge</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Shop Categories */}
          <div className="lg:col-span-4">
            <h3 className="text-[11px] uppercase tracking-[0.26em] text-[#888888] mb-6">
              Collections
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {SHOP_CATEGORIES.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-xs text-[#FFFFFF]/80 hover:text-[#FFFFFF] transition-colors tracking-wide"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Policies */}
          <div className="lg:col-span-4">
            <h3 className="text-[11px] uppercase tracking-[0.26em] text-[#888888] mb-6">
              Client Care &amp; Policies
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {SUPPORT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-xs text-[#FFFFFF]/80 hover:text-[#FFFFFF] transition-colors tracking-wide"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 pt-6 border-t border-white/10">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                Atelier Desk
              </p>
              <p className="text-xs text-[#FFFFFF]/80 mt-1.5">
                concierge@globalislamic.com · Worldwide Museum Crating
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[11px] text-[#888888] tracking-[0.14em] uppercase">
            © {new Date().getFullYear()} GLOBAL ISLAMIC. ALL RIGHTS RESERVED.
          </p>
          <p className="text-[11px] text-[#888888] tracking-[0.16em] uppercase">
            MONOCHROME EDITION · ARCHIVAL COTTON &amp; MUSEUM GLASS
          </p>
        </div>
      </div>
    </footer>
  );
}
