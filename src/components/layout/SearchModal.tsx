"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { SEED_PRODUCTS } from "@/lib/data/seed-catalog";
import { formatPrice } from "@/lib/utils";

export function SearchModal() {
  const { isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const router = useRouter();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEED_PRODUCTS.slice(0, 4);
    return SEED_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.short_description ?? "").toLowerCase().includes(q) ||
        (p.arabic_title ?? "").includes(query.trim()) ||
        (p.category?.name ?? "").toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchOpen(false);
    router.push(
      query.trim()
        ? `/shop?search=${encodeURIComponent(query.trim())}`
        : "/shop"
    );
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSearchOpen(false)}
            className="fixed inset-0 bg-[#000000]/65"
          />
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="relative bg-[#FFFFFF] border-b border-[#E5E5E5] z-10"
          >
            <div className="mx-auto max-w-[1100px] px-4 sm:px-8 py-8">
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-4 border-b border-[#000000] pb-4"
              >
                <Search className="h-5 w-5 text-[#000000] stroke-[1.5]" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Ayatul Kursi, Surah Al-Fatiha, Kufic, Customized..."
                  className="flex-1 bg-transparent text-base sm:text-lg text-[#000000] placeholder:text-[#888888] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Close search"
                  className="p-2 text-[#000000] hover:text-[#888888]"
                >
                  <X className="h-5 w-5 stroke-[1.5]" />
                </button>
              </form>

              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[10px] uppercase tracking-[0.26em] text-[#888888]">
                    {query.trim() ? "Matching Editions" : "Curated Suggestions"}
                  </p>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#000000] hover:text-[#888888]"
                  >
                    <span>View All Results</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {matches.map((product) => (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="group block border border-[#E5E5E5] bg-[#FFFFFF] hover:border-[#000000] transition-colors"
                    >
                      <div className="relative aspect-[4/5] bg-[#F8F8F8] overflow-hidden">
                        <Image
                          src={
                            product.images?.[0]?.image_url ||
                            "/images/hero-interior.jpg"
                          }
                          alt={product.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-3.5">
                        <p className="text-xs font-medium text-[#000000] line-clamp-1">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#888888] mt-1">
                          {formatPrice(product.price)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
