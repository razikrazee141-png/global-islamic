"use client";

import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/product/ProductCard";

export default function WishlistPage() {
  const { wishlist } = useStore();

  return (
    <div className="bg-[#FFFFFF] text-[#000000] min-h-[70vh]">
      <div className="border-b border-[#E5E5E5] bg-[#F8F8F8]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-14 sm:py-20">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
            Saved Curations
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl mt-3">
            Your Wishlist ({wishlist.length})
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-14">
        {wishlist.length === 0 ? (
          <div className="border border-[#E5E5E5] bg-[#F8F8F8] py-20 px-6 text-center">
            <h2 className="font-editorial text-2xl mb-3">
              No Saved Editions Yet
            </h2>
            <p className="text-sm text-[#888888] max-w-md mx-auto mb-8">
              Select the heart icon on any artwork to curate your personal
              interior shortlist.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center bg-[#000000] text-[#FFFFFF] px-8 py-4 text-[11px] uppercase tracking-[0.22em]"
            >
              Explore Gallery
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {wishlist.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
