"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { Category } from "@/types/database";

interface CollectionsGridProps {
  categories: Category[];
}

export function CollectionsGrid({ categories }: CollectionsGridProps) {
  return (
    <section className="bg-[#FFFFFF] text-[#000000] py-20 lg:py-28 border-b border-[#E5E5E5]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
              Curated Exhibitions
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-normal tracking-[0.02em]">
              Featured Collections
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#000000] border-b border-[#000000] pb-1 w-fit hover:text-[#888888] hover:border-[#888888] transition-colors"
          >
            <span>View All Works</span>
            <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {categories.map((category, idx) => {
            const targetHref =
              category.slug === "customized-islamic-frames"
                ? "/customize"
                : `/shop?category=${category.slug}`;

            return (
              <motion.article
                key={category.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: Math.min(idx * 0.05, 0.3) }}
                className="group flex flex-col border border-[#E5E5E5] bg-[#FFFFFF]"
              >
                <Link
                  href={targetHref}
                  className="relative aspect-[4/5] w-full overflow-hidden bg-[#F8F8F8]"
                >
                  <Image
                    src={category.image_url || "/images/hero-interior.jpg"}
                    alt={category.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute top-3 left-3 bg-[#FFFFFF] text-[#000000] px-2.5 py-1 text-[9px] uppercase tracking-[0.24em] border border-[#E5E5E5]">
                    0{idx + 1}
                  </span>
                </Link>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.24em] text-[#888888] mb-1.5">
                      {category.editorial_tagline || "GALLERY EDITION"}
                    </p>
                    <h3 className="font-editorial text-xl sm:text-2xl text-[#000000] leading-snug">
                      {category.name}
                    </h3>
                  </div>

                  <Link
                    href={targetHref}
                    className="inline-flex items-center justify-between pt-3 border-t border-[#E5E5E5] text-[10px] uppercase tracking-[0.24em] font-medium text-[#000000] group-hover:text-[#888888] transition-colors"
                  >
                    <span>SHOP NOW</span>
                    <ArrowRight className="h-3.5 w-3.5 stroke-[1.5] group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
