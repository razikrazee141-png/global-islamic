import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/types/database";

interface BestSellersSectionProps {
  products: Product[];
}

export function BestSellersSection({ products }: BestSellersSectionProps) {
  const displayProducts = products.slice(0, 4);

  return (
    <section className="bg-[#F8F8F8] text-[#000000] py-20 lg:py-28 border-b border-[#E5E5E5]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
              Most Collected Editions
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-normal tracking-[0.02em]">
              Best Sellers
            </h2>
          </div>

          <Link
            href="/shop?sort=best_selling"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#000000] border-b border-[#000000] pb-1 w-fit hover:text-[#888888] hover:border-[#888888] transition-colors"
          >
            <span>Shop Best Sellers</span>
            <ArrowRight className="h-3.5 w-3.5 stroke-[1.5]" />
          </Link>
        </div>

        {/* 4 per row on desktop, 2 per row on mobile */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {displayProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
