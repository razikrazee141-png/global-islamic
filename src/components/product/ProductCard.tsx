"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { calculateDiscountPercent, cn, formatPrice } from "@/lib/utils";
import type { Product } from "@/types/database";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct } =
    useStore();

  const primaryImage =
    product.images?.[0]?.image_url || "/images/hero-interior.jpg";
  const secondaryImage = product.images?.[1]?.image_url;
  const discount = calculateDiscountPercent(
    product.price,
    product.compare_at_price
  );
  const wishlisted = isInWishlist(product.id);
  const defaultSize =
    product.frame_sizes?.[0]?.label || product.dimensions_summary || "Standard";
  const defaultColor = product.frame_colors?.[0]?.name;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: `${product.id}::${defaultSize}::${defaultColor || "default"}`,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      arabicTitle: product.arabic_title,
      image: primaryImage,
      unitPrice: product.price,
      compareAtPrice: product.compare_at_price,
      frameSize: defaultSize,
      frameColor: defaultColor,
      quantity: 1,
      isCustomizable: product.is_customizable,
    });
  };

  return (
    <article className="group flex flex-col">
      {/* Image Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F8F8F8] border border-[#E5E5E5]">
        <Link
          href={`/products/${product.slug}`}
          className="block h-full w-full relative"
        >
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className={cn(
              "object-cover transition-all duration-700",
              secondaryImage
                ? "group-hover:opacity-0"
                : "group-hover:scale-105"
            )}
          />
          {secondaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.name} interior view`}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
            />
          )}
        </Link>

        {/* Discount badge */}
        {discount !== null && (
          <span className="absolute top-3 left-3 bg-[#000000] text-[#FFFFFF] px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] font-medium">
            -{discount}%
          </span>
        )}

        {/* Top-right Wishlist + Quick View */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(product);
            }}
            aria-label={
              wishlisted ? "Remove from wishlist" : "Add to wishlist"
            }
            className={cn(
              "flex h-9 w-9 items-center justify-center border transition-colors",
              wishlisted
                ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                : "bg-[#FFFFFF]/90 text-[#000000] border-[#E5E5E5] hover:border-[#000000]"
            )}
          >
            <Heart
              className={cn("h-4 w-4 stroke-[1.5]", wishlisted && "fill-white")}
            />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setQuickViewProduct(product);
            }}
            aria-label="Quick view product"
            className="flex h-9 w-9 items-center justify-center bg-[#FFFFFF]/90 text-[#000000] border border-[#E5E5E5] hover:border-[#000000] transition-colors"
          >
            <Eye className="h-4 w-4 stroke-[1.5]" />
          </button>
        </div>

        {/* Bottom hover Add to Cart */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 hidden sm:block">
          <button
            type="button"
            onClick={handleQuickAdd}
            className="w-full flex items-center justify-center gap-2 bg-[#000000] text-[#FFFFFF] py-3 text-[10px] uppercase tracking-[0.22em] font-medium hover:bg-[#111111] transition-colors"
          >
            <ShoppingBag className="h-3.5 w-3.5 stroke-[1.5]" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          {product.arabic_title && (
            <p className="font-arabic text-sm text-[#888888] mb-0.5 truncate">
              {product.arabic_title}
            </p>
          )}
          <Link
            href={`/products/${product.slug}`}
            className="block text-xs sm:text-sm font-medium text-[#000000] leading-snug hover:underline underline-offset-4"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-xs sm:text-sm font-medium text-[#000000]">
              {formatPrice(product.price)}
            </span>
            {product.compare_at_price &&
              product.compare_at_price > product.price && (
                <span className="text-[11px] text-[#888888] line-through">
                  {formatPrice(product.compare_at_price)}
                </span>
              )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label="Add to Cart"
            className="sm:hidden text-[10px] uppercase tracking-[0.16em] border border-[#000000] px-2.5 py-1.5 text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] transition-colors"
          >
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
