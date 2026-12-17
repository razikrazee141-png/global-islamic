"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/types/database";

interface ShopCatalogClientProps {
  categories: Category[];
  products: Product[];
}

const PRICE_RANGES = [
  { id: "all", label: "All Prices", min: 0, max: Infinity },
  { id: "under-13k", label: "Under ₹13,000", min: 0, max: 12999 },
  { id: "13k-20k", label: "₹13,000 – ₹20,000", min: 13000, max: 20000 },
  { id: "above-20k", label: "Above ₹20,000", min: 20001, max: Infinity },
];

export function ShopCatalogClient({
  categories,
  products,
}: ShopCatalogClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCat = searchParams.get("category") || "all";
  const initialSort = searchParams.get("sort") || "featured";
  const initialQuery = searchParams.get("search") || "";

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [priceRangeId, setPriceRangeId] = useState("all");
  const [sort, setSort] = useState(initialSort);
  const [search, setSearch] = useState(initialQuery);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeCategoryObj = categories.find(
    (c) => c.slug === selectedCategory
  );

  const filteredProducts = useMemo(() => {
    const range =
      PRICE_RANGES.find((r) => r.id === priceRangeId) ?? PRICE_RANGES[0];
    const q = search.trim().toLowerCase();

    const list = products.filter((p) => {
      if (
        selectedCategory !== "all" &&
        p.category?.slug !== selectedCategory
      ) {
        return false;
      }
      if (p.price < range.min || p.price > range.max) {
        return false;
      }
      if (q) {
        const matches =
          p.name.toLowerCase().includes(q) ||
          (p.short_description ?? "").toLowerCase().includes(q) ||
          (p.arabic_title ?? "").includes(search.trim()) ||
          (p.category?.name ?? "").toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });

    if (sort === "price_asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sort === "price_desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sort === "best_selling") {
      return [...list].sort(
        (a, b) => Number(b.is_best_seller) - Number(a.is_best_seller)
      );
    }
    return list;
  }, [products, selectedCategory, priceRangeId, search, sort]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    const params = new URLSearchParams(searchParams.toString());
    if (slug === "all") {
      params.delete("category");
    } else {
      params.set("category", slug);
    }
    router.replace(`/shop${params.toString() ? `?${params.toString()}` : ""}`, {
      scroll: false,
    });
  };

  return (
    <div className="bg-[#FFFFFF] text-[#000000]">
      {/* Editorial Header */}
      <div className="border-b border-[#E5E5E5] bg-[#F8F8F8]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-14 sm:py-20">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
            {activeCategoryObj?.editorial_tagline || "GALLERY ARCHIVE"}
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl font-normal mt-3">
            {activeCategoryObj?.name || "All Gallery Editions"}
          </h1>
          <p className="text-sm sm:text-base text-[#888888] max-w-2xl mt-4 leading-relaxed">
            {activeCategoryObj?.description ||
              "Museum-grade monochrome Islamic wall art, Quranic calligraphy frames, and sculptural home décor crafted on archival cotton stock."}
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="border-b border-[#E5E5E5] sticky top-20 z-30 bg-[#FFFFFF]/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search + Mobile Filter Toggle */}
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by title, verse, or script..."
                className="w-full border border-[#E5E5E5] bg-[#FFFFFF] pl-9 pr-8 py-2.5 text-xs text-[#000000] placeholder:text-[#888888] focus:border-[#000000] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#888888] hover:text-[#000000]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="inline-flex items-center gap-2 border border-[#E5E5E5] px-4 py-2.5 text-[11px] uppercase tracking-[0.18em] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>
          </div>

          {/* Desktop Price & Sort */}
          <div
            className={cn(
              "flex-col sm:flex-row sm:items-center gap-3",
              filtersOpen ? "flex" : "hidden lg:flex"
            )}
          >
            <select
              aria-label="Filter by price"
              value={priceRangeId}
              onChange={(e) => setPriceRangeId(e.target.value)}
              className="border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000] focus:outline-none"
            >
              {PRICE_RANGES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort artworks"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border border-[#E5E5E5] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#000000] focus:border-[#000000] focus:outline-none"
            >
              <option value="featured">Sort: Curated</option>
              <option value="best_selling">Sort: Best Sellers</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            <span className="text-[11px] uppercase tracking-[0.2em] text-[#888888] pl-2">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "Edition" : "Editions"}
            </span>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 pb-4 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            <button
              type="button"
              onClick={() => handleCategoryChange("all")}
              className={cn(
                "px-4 py-2 text-[10px] uppercase tracking-[0.2em] border transition-colors",
                selectedCategory === "all"
                  ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                  : "bg-[#FFFFFF] text-[#111111] border-[#E5E5E5] hover:border-[#000000]"
              )}
            >
              All Collections
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.slug)}
                className={cn(
                  "px-4 py-2 text-[10px] uppercase tracking-[0.2em] border transition-colors",
                  selectedCategory === cat.slug
                    ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                    : "bg-[#FFFFFF] text-[#111111] border-[#E5E5E5] hover:border-[#000000]"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
        {filteredProducts.length === 0 ? (
          <div className="py-24 text-center border border-[#E5E5E5] bg-[#F8F8F8]">
            <p className="font-editorial text-2xl mb-2">
              No Matching Editions Found
            </p>
            <p className="text-sm text-[#888888] mb-6">
              Try clearing your filters or commission a custom piece tailored to
              your vision.
            </p>
            <button
              type="button"
              onClick={() => {
                handleCategoryChange("all");
                setPriceRangeId("all");
                setSearch("");
              }}
              className="bg-[#000000] text-[#FFFFFF] px-7 py-3 text-[11px] uppercase tracking-[0.22em]"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
