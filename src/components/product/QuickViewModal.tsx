"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { calculateDiscountPercent, cn, formatPrice } from "@/lib/utils";

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
  } = useStore();

  const [sizeIdx, setSizeIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState("");

  useEffect(() => {
    setSizeIdx(0);
    setColorIdx(0);
    setQuantity(1);
    setCustomNote("");
  }, [quickViewProduct?.id]);

  if (!quickViewProduct) return null;

  const sizes = quickViewProduct.frame_sizes ?? [];
  const colors = quickViewProduct.frame_colors ?? [];
  const selectedSize = sizes[sizeIdx];
  const selectedColor = colors[colorIdx];
  const unitPrice =
    quickViewProduct.price + (selectedSize?.priceDelta ?? 0);
  const compareAt = quickViewProduct.compare_at_price
    ? quickViewProduct.compare_at_price + (selectedSize?.priceDelta ?? 0)
    : null;
  const discount = calculateDiscountPercent(unitPrice, compareAt);
  const image =
    quickViewProduct.images?.[0]?.image_url || "/images/hero-interior.jpg";
  const wishlisted = isInWishlist(quickViewProduct.id);

  const handleAdd = () => {
    addToCart({
      id: `${quickViewProduct.id}::${
        selectedSize?.label || "Standard"
      }::${selectedColor?.name || "default"}::${customNote.trim()}`,
      productId: quickViewProduct.id,
      slug: quickViewProduct.slug,
      name: quickViewProduct.name,
      arabicTitle: quickViewProduct.arabic_title,
      image,
      unitPrice,
      compareAtPrice: compareAt,
      frameSize:
        selectedSize?.label ||
        quickViewProduct.dimensions_summary ||
        "Standard",
      frameColor: selectedColor?.name,
      quantity,
      isCustomizable: quickViewProduct.is_customizable,
      customizationText: customNote.trim() || undefined,
    });
    setQuickViewProduct(null);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setQuickViewProduct(null)}
          className="fixed inset-0 bg-[#000000]/65"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.97 }}
          transition={{ duration: 0.2 }}
          className="relative z-10 w-full max-w-4xl bg-[#FFFFFF] border border-[#E5E5E5] grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => setQuickViewProduct(null)}
            aria-label="Close option selector"
            className="absolute top-4 right-4 z-20 p-2 bg-[#FFFFFF] border border-[#E5E5E5] text-[#000000] hover:border-[#000000]"
          >
            <X className="h-4 w-4 stroke-[1.5]" />
          </button>

          <div className="relative aspect-[4/5] bg-[#F8F8F8]">
            <Image
              src={image}
              alt={quickViewProduct.name}
              fill
              sizes="(max-width: 768px) 100vw, 450px"
              className="object-cover"
            />
            {discount !== null && (
              <span className="absolute top-4 left-4 bg-[#000000] text-[#FFFFFF] px-2.5 py-1 text-[10px] uppercase tracking-[0.18em]">
                -{discount}%
              </span>
            )}
          </div>

          <div className="p-6 sm:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              {quickViewProduct.arabic_title && (
                <p className="font-arabic text-2xl text-[#111111]">
                  {quickViewProduct.arabic_title}
                </p>
              )}
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#000000] leading-tight">
                {quickViewProduct.name}
              </h2>

              <div className="flex items-baseline gap-3">
                <span className="text-lg font-medium text-[#000000]">
                  {formatPrice(unitPrice * quantity)}
                </span>
                {compareAt && compareAt > unitPrice && (
                  <span className="text-sm text-[#888888] line-through">
                    {formatPrice(compareAt * quantity)}
                  </span>
                )}
              </div>

              <p className="text-sm text-[#888888] leading-relaxed">
                {quickViewProduct.short_description ||
                  quickViewProduct.description}
              </p>

              {/* Size Selection */}
              {sizes.length > 0 && (
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888]">
                      Select Frame Size *
                    </p>
                    <span className="text-[10px] text-[#888888]">
                      {selectedSize?.dimensions}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((size, idx) => (
                      <button
                        key={size.label}
                        type="button"
                        onClick={() => setSizeIdx(idx)}
                        className={cn(
                          "px-3.5 py-2 text-xs border transition-colors",
                          sizeIdx === idx
                            ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                            : "border-[#E5E5E5] bg-[#FFFFFF] text-[#000000] hover:border-[#000000]"
                        )}
                      >
                        {size.label}
                        {size.priceDelta > 0
                          ? ` (+${formatPrice(size.priceDelta)})`
                          : ""}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selection */}
              {colors.length > 0 && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#888888] mb-2.5">
                    Select Frame Color:{" "}
                    <strong className="text-[#000000] font-medium">
                      {selectedColor?.name}
                    </strong>
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {colors.map((color, idx) => (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setColorIdx(idx)}
                        title={color.name}
                        className={cn(
                          "inline-flex items-center gap-2 border px-3 py-1.5 text-xs transition-all",
                          colorIdx === idx
                            ? "border-[#000000] bg-[#F8F8F8] font-medium"
                            : "border-[#E5E5E5] hover:border-[#888888]"
                        )}
                      >
                        <span
                          className="inline-block h-4 w-4 border border-black/20 shrink-0"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span>{color.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {quickViewProduct.is_customizable && (
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#888888] mb-1.5">
                    Optional Customization Note
                  </label>
                  <input
                    type="text"
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="Family name, date, or custom text..."
                    className="w-full border border-[#E5E5E5] px-3.5 py-2.5 text-xs focus:border-[#000000] focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-[#E5E5E5]">
              <div className="flex gap-2.5">
                <div className="inline-flex items-center border border-[#E5E5E5]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3 py-3 hover:bg-[#F8F8F8]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-3.5 text-xs font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="px-3 py-3 hover:bg-[#F8F8F8]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#000000] text-[#FFFFFF] py-3.5 text-[11px] uppercase tracking-[0.22em] hover:bg-[#111111] transition-colors"
                >
                  <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
                  <span>Confirm &amp; Add to Cart</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewProduct)}
                  aria-label="Toggle wishlist"
                  className={cn(
                    "px-4 border flex items-center justify-center transition-colors",
                    wishlisted
                      ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                      : "border-[#000000] text-[#000000] hover:bg-[#F8F8F8]"
                  )}
                >
                  <Heart
                    className={cn(
                      "h-4 w-4 stroke-[1.5]",
                      wishlisted && "fill-white"
                    )}
                  />
                </button>
              </div>
              <Link
                href={`/products/${quickViewProduct.slug}`}
                onClick={() => setQuickViewProduct(null)}
                className="block text-center text-[11px] uppercase tracking-[0.22em] text-[#000000] underline underline-offset-4 py-2 hover:text-[#888888]"
              >
                View Full Artwork Details
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
