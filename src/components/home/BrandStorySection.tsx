"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function BrandStorySection() {
  return (
    <section className="bg-[#FFFFFF] text-[#000000] py-20 lg:py-32 border-b border-[#E5E5E5]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 relative aspect-[4/3] lg:aspect-[5/4] bg-[#F8F8F8] border border-[#E5E5E5] overflow-hidden"
          >
            <Image
              src="/images/brand-story-interior.jpg"
              alt="Serene contemporary sanctuary featuring panoramic monochrome Quranic calligraphy"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6 space-y-8"
          >
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
                The Philosophy · Global Islamic
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal tracking-[0.02em] leading-[1.06]">
                WHERE FAITH MEETS ART.
              </h2>
            </div>

            <p className="text-base sm:text-lg text-[#111111] leading-relaxed font-light">
              At Global Islamic, we transform timeless Islamic expressions into
              meaningful works of art, bringing elegance, inspiration and
              spirituality into your living spaces.
            </p>

            <div className="grid grid-cols-2 gap-6 py-6 border-y border-[#E5E5E5]">
              <div>
                <p className="font-editorial text-2xl sm:text-3xl text-[#000000]">
                  310gsm
                </p>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#888888] mt-1">
                  Archival Cotton Rag
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl sm:text-3xl text-[#000000]">
                  99% UV
                </p>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#888888] mt-1">
                  Museum Gallery Glazing
                </p>
              </div>
            </div>

            <Link
              href="/about"
              className="inline-flex items-center gap-3 bg-[#000000] text-[#FFFFFF] px-8 py-4 text-[11px] uppercase tracking-[0.22em] hover:bg-[#111111] transition-colors"
            >
              <span>Discover Our Atelier</span>
              <ArrowRight className="h-4 w-4 stroke-[1.5]" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
