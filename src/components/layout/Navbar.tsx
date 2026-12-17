"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  ArrowRight,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "@/context/StoreContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Wall Arts", href: "/shop?category=islamic-wall-arts" },
  {
    label: "Quranic Calligraphy",
    href: "/shop?category=quranic-verses",
  },
  { label: "Customized Art", href: "/customize" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, wishlist, setIsCartOpen, setIsSearchOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-colors duration-300 border-b",
          scrolled
            ? "bg-[#FFFFFF]/95 backdrop-blur-md border-[#E5E5E5]"
            : "bg-[#FFFFFF] border-[#E5E5E5]"
        )}
      >
        <div className="mx-auto flex h-24 max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
          {/* Mobile menu trigger */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-2 text-[#000000] hover:text-[#888888] transition-colors"
            >
              <Menu className="h-5 w-5 stroke-[1.5]" />
            </button>
          </div>

          {/* Brand Logo */}
          <Link
            href="/"
            aria-label="GLOBAL ISLAMIC — Global Islamic Gallery"
            className="flex items-center group"
          >
            <Image
              src="/images/logo-trimmed.png"
              alt="GLOBAL ISLAMIC — Global Islamic Gallery"
              width={260}
              height={146}
              priority
              className="h-14 sm:h-16 w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-8"
          >
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href.split("?")[0];
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "text-[11px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors relative py-1",
                    active
                      ? "text-[#000000] font-semibold"
                      : "text-[#111111]/75 hover:text-[#000000]"
                  )}
                >
                  {item.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#000000]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Icons */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search artworks"
              className="p-1.5 text-[#000000] hover:text-[#888888] transition-colors"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.5]" />
            </button>

            <Link
              href="/account"
              aria-label="Customer account"
              className="p-1.5 text-[#000000] hover:text-[#888888] transition-colors hidden sm:inline-flex"
            >
              <User className="h-[18px] w-[18px] stroke-[1.5]" />
            </Link>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-1.5 text-[#000000] hover:text-[#888888] transition-colors"
            >
              <Heart className="h-[18px] w-[18px] stroke-[1.5]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center bg-[#000000] text-[#FFFFFF] text-[9px] font-medium">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Shopping Bag"
              className="relative p-1.5 -mr-1.5 text-[#000000] hover:text-[#888888] transition-colors"
            >
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.5]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center bg-[#000000] text-[#FFFFFF] text-[9px] font-medium">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#000000]/60"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed inset-y-0 left-0 w-[86%] max-w-sm bg-[#FFFFFF] text-[#000000] flex flex-col justify-between border-r border-[#E5E5E5]"
            >
              <div>
                <div className="flex items-center justify-between px-6 h-20 border-b border-[#E5E5E5]">
                  <Image
                    src="/images/logo-trimmed.png"
                    alt="GLOBAL ISLAMIC"
                    width={200}
                    height={112}
                    className="h-12 w-auto object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="p-2 -mr-2 text-[#000000]"
                  >
                    <X className="h-5 w-5 stroke-[1.5]" />
                  </button>
                </div>

                <nav className="px-6 py-8 flex flex-col divide-y divide-[#E5E5E5]">
                  {NAV_LINKS.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="py-4 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-[#111111] hover:text-[#888888] transition-colors"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 stroke-[1.5] text-[#888888]" />
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="p-6 border-t border-[#E5E5E5] bg-[#F8F8F8] space-y-3">
                <Link
                  href="/account"
                  className="flex items-center justify-between text-xs uppercase tracking-[0.18em] py-2"
                >
                  <span>My Account &amp; Orders</span>
                  <User className="h-4 w-4 stroke-[1.5]" />
                </Link>
                <Link
                  href="/track-order"
                  className="flex items-center justify-between text-xs uppercase tracking-[0.18em] py-2 text-[#888888]"
                >
                  <span>Track Shipment</span>
                  <ArrowRight className="h-4 w-4 stroke-[1.5]" />
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
