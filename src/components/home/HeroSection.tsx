"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="w-full bg-[#000000] text-[#FFFFFF] border-b border-white/15">
      <div className="mx-auto max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 items-center px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 gap-10 lg:gap-12">
        {/* Editorial Copy Column */}
        <div className="lg:col-span-6 flex items-center order-2 lg:order-1">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="max-w-xl space-y-6"
          >
            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-[#888888]">
              GLOBAL ISLAMIC · GALLERY &amp; ATELIER
            </p>

            <h1 className="font-editorial text-4xl sm:text-6xl xl:text-7xl font-normal tracking-[0.03em] leading-[1.03] uppercase">
              ART THAT INSPIRES FAITH.
            </h1>

            <p className="text-sm sm:text-lg text-[#FFFFFF]/80 max-w-lg leading-relaxed font-light">
              Timeless Islamic Calligraphy. Thoughtfully Designed for Your
              Space.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-4">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center gap-3 bg-[#FFFFFF] text-[#000000] px-8 py-4 text-[11px] uppercase tracking-[0.24em] font-semibold hover:bg-[#F8F8F8] transition-colors whitespace-nowrap"
              >
                <span>EXPLORE COLLECTION</span>
                <ArrowRight className="h-4 w-4 stroke-[1.5]" />
              </Link>
              <Link
                href="/customize"
                className="inline-flex items-center justify-center gap-3 border border-[#FFFFFF] bg-transparent text-[#FFFFFF] px-8 py-4 text-[11px] uppercase tracking-[0.24em] font-medium hover:bg-[#FFFFFF] hover:text-[#000000] transition-colors whitespace-nowrap"
              >
                <span>CUSTOMIZE YOUR ART</span>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Full-Color 4:5 Showcase Frame (Exact 736x920 proportion, zero crop) */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end order-1 lg:order-2">
          <div className="relative w-full max-w-[540px] aspect-[4/5] bg-[#111111] border border-white/15 overflow-hidden">
            <Image
              src="/images/hero-tawakkul-shukr-sabr.jpg"
              alt="Tawakkul, Shukr, and Sabr framed Islamic calligraphy triptych displayed in a warm modern living space"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 540px"
              className="object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
