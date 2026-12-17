"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { calculateDiscountPercent, cn, formatPrice } from "@/lib/utils";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product, Review } from "@/types/database";

interface ProductDetailClientProps {
  product: Product;
  reviews: Review[];
  related: Product[];
}

export function ProductDetailClient({
  product,
  reviews,
  related,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isInWishlist } = useStore();

  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
          {
            id: "fallback",
            product_id: product.id,
            image_url: "/images/hero-interior.jpg",
            alt_text: product.name,
            sort_order: 0,
            is_primary: true,
          },
        ];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [isHoverZoom, setIsHoverZoom] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [sizeIdx, setSizeIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState("");
  const [localReviews, setLocalReviews] = useState<Review[]>(reviews);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewLocation, setReviewLocation] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);

  const sizes = product.frame_sizes ?? [];
  const colors = product.frame_colors ?? [];
  const selectedSize = sizes[sizeIdx];
  const selectedColor = colors[colorIdx];

  const unitPrice = product.price + (selectedSize?.priceDelta ?? 0);
  const compareAt = product.compare_at_price
    ? product.compare_at_price + (selectedSize?.priceDelta ?? 0)
    : null;
  const discount = calculateDiscountPercent(unitPrice, compareAt);
  const wishlisted = isInWishlist(product.id);
  const activeImage = images[activeImageIdx] || images[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const buildCartPayload = () => ({
    id: `${product.id}::${selectedSize?.label || "Standard"}::${
      selectedColor?.name || "default"
    }::${customNote.trim()}`,
    productId: product.id,
    slug: product.slug,
    name: product.name,
    arabicTitle: product.arabic_title,
    image: images[0].image_url,
    unitPrice,
    compareAtPrice: compareAt,
    frameSize: selectedSize?.label || product.dimensions_summary || "Standard",
    frameColor: selectedColor?.name,
    quantity,
    isCustomizable: product.is_customizable,
    customizationText: customNote.trim() || undefined,
  });

  const handleAddToCart = () => {
    addToCart(buildCartPayload(), true);
  };

  const handleBuyNow = () => {
    addToCart(buildCartPayload(), false);
    router.push("/checkout");
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          author_name: reviewAuthor.trim(),
          author_location: reviewLocation.trim() || null,
          rating: reviewRating,
          title: reviewTitle.trim() || null,
          comment: reviewComment.trim(),
        }),
      });

      const created: Review = res.ok
        ? await res.json()
        : {
            id: `local-${Date.now()}`,
            product_id: product.id,
            author_name: reviewAuthor.trim(),
            author_location: reviewLocation.trim() || null,
            rating: reviewRating,
            title: reviewTitle.trim() || null,
            comment: reviewComment.trim(),
            image_url: null,
            is_verified_purchase: false,
            is_approved: true,
            created_at: new Date().toISOString(),
          };

      setLocalReviews((prev) => [created, ...prev]);
      setReviewAuthor("");
      setReviewLocation("");
      setReviewTitle("");
      setReviewComment("");
      setReviewFormOpen(false);
      setReviewMessage("Thank you. Your reflection has been added.");
    } catch {
      setReviewMessage("Unable to submit review right now.");
    }
  };

  const specEntries = Object.entries(product.specifications ?? {});

  return (
    <div className="bg-[#FFFFFF] text-[#000000]">
      {/* Breadcrumb */}
      <div className="border-b border-[#E5E5E5]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#888888]">
          <Link href="/" className="hover:text-[#000000]">
            Home
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[#000000]">
            Shop
          </Link>
          {product.category && (
            <>
              <span>/</span>
              <Link
                href={`/shop?category=${product.category.slug}`}
                className="hover:text-[#000000]"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#000000] truncate">{product.name}</span>
        </div>
      </div>

      {/* Main Product Section — Imagery Focus */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-10 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Gallery Column (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div
              onMouseEnter={() => setIsHoverZoom(true)}
              onMouseLeave={() => setIsHoverZoom(false)}
              onMouseMove={handleMouseMove}
              onClick={() => setLightboxOpen(true)}
              className="relative aspect-[4/5] w-full bg-[#F8F8F8] border border-[#E5E5E5] overflow-hidden cursor-zoom-in"
            >
              <Image
                src={activeImage.image_url}
                alt={activeImage.alt_text || product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-200"
                style={{
                  transform: isHoverZoom ? "scale(1.65)" : "scale(1)",
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                }}
              />
              {discount !== null && (
                <span className="absolute top-4 left-4 bg-[#000000] text-[#FFFFFF] px-3 py-1.5 text-[10px] uppercase tracking-[0.22em]">
                  -{discount}% Edition
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                aria-label="Open full-screen zoom"
                className="absolute bottom-4 right-4 bg-[#FFFFFF]/90 border border-[#E5E5E5] p-2.5 text-[#000000] hover:border-[#000000]"
              >
                <ZoomIn className="h-4 w-4 stroke-[1.5]" />
              </button>
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={cn(
                      "relative aspect-square bg-[#F8F8F8] border overflow-hidden transition-colors",
                      activeImageIdx === idx
                        ? "border-[#000000]"
                        : "border-[#E5E5E5] opacity-70 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={img.image_url}
                      alt={img.alt_text || product.name}
                      fill
                      sizes="140px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details Column (5 cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-7">
            <div className="space-y-3 border-b border-[#E5E5E5] pb-6">
              {product.category && (
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#888888]">
                  {product.category.name}
                </p>
              )}
              {product.arabic_title && (
                <p className="font-arabic text-3xl text-[#111111]">
                  {product.arabic_title}
                </p>
              )}
              <h1 className="font-editorial text-3xl sm:text-4xl font-normal leading-tight">
                {product.name}
              </h1>

              <div className="flex items-baseline gap-3 pt-2">
                <span className="text-2xl font-medium text-[#000000]">
                  {formatPrice(unitPrice)}
                </span>
                {compareAt && compareAt > unitPrice && (
                  <span className="text-base text-[#888888] line-through">
                    {formatPrice(compareAt)}
                  </span>
                )}
              </div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#888888]">
                {product.stock_quantity > 0
                  ? `In Studio Stock (${product.stock_quantity} available)`
                  : "Made to Order"}
              </p>
            </div>

            <p className="text-sm text-[#111111]/85 leading-relaxed">
              {product.description}
            </p>

            {/* Frame Size Selection */}
            {sizes.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.24em] text-[#888888]">
                    Select Frame Size
                  </span>
                  <span className="text-[11px] text-[#888888]">
                    {selectedSize?.dimensions}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {sizes.map((size, idx) => (
                    <button
                      key={size.label}
                      type="button"
                      onClick={() => setSizeIdx(idx)}
                      className={cn(
                        "flex items-center justify-between px-4 py-3 text-xs border transition-colors",
                        sizeIdx === idx
                          ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                          : "border-[#E5E5E5] bg-[#FFFFFF] text-[#000000] hover:border-[#000000]"
                      )}
                    >
                      <span>{size.label}</span>
                      {size.priceDelta > 0 && (
                        <span className="text-[10px] opacity-80">
                          +{formatPrice(size.priceDelta)}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Frame Color Selection (only if offered) */}
            {colors.length > 0 && (
              <div className="space-y-3">
                <span className="block text-[10px] uppercase tracking-[0.24em] text-[#888888]">
                  Frame Finish:{" "}
                  <strong className="text-[#000000] font-medium">
                    {selectedColor?.name}
                  </strong>
                </span>
                <div className="flex items-center gap-3">
                  {colors.map((color, idx) => (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setColorIdx(idx)}
                      aria-label={color.name}
                      className={cn(
                        "h-9 w-9 border p-1 transition-all",
                        colorIdx === idx
                          ? "border-[#000000]"
                          : "border-[#E5E5E5] hover:border-[#888888]"
                      )}
                    >
                      <span
                        className="block h-full w-full border border-black/15"
                        style={{ backgroundColor: color.hex }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Optional Customization Note */}
            {product.is_customizable && (
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-[0.24em] text-[#888888]">
                  Optional Personalization / Calligraphy Note
                </label>
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Optional family name, Nikah date, or bespoke dimensions..."
                  className="w-full border border-[#E5E5E5] px-4 py-3 text-xs text-[#000000] placeholder:text-[#888888] focus:border-[#000000] focus:outline-none"
                />
              </div>
            )}

            {/* Quantity + Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-stretch gap-3">
                <div className="inline-flex items-center border border-[#E5E5E5]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3.5 py-3 hover:bg-[#F8F8F8]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-4 text-xs font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="px-3.5 py-3 hover:bg-[#F8F8F8]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-2.5 bg-[#000000] text-[#FFFFFF] py-3.5 text-[11px] uppercase tracking-[0.24em] font-medium hover:bg-[#111111] transition-colors"
                >
                  <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-label="Save to wishlist"
                  className={cn(
                    "px-4 border flex items-center justify-center transition-colors",
                    wishlisted
                      ? "bg-[#000000] text-[#FFFFFF] border-[#000000]"
                      : "border-[#E5E5E5] text-[#000000] hover:border-[#000000]"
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

              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full border border-[#000000] bg-[#FFFFFF] text-[#000000] py-3.5 text-[11px] uppercase tracking-[0.24em] font-medium hover:bg-[#F8F8F8] transition-colors"
              >
                Buy Now
              </button>
            </div>

            {/* Delivery & Authenticity Info */}
            <div className="border-t border-[#E5E5E5] pt-6 space-y-3.5">
              <div className="flex items-start gap-3">
                <Truck className="h-4 w-4 mt-0.5 stroke-[1.5]" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em]">
                    Worldwide Insured Dispatch
                  </p>
                  <p className="text-xs text-[#888888] mt-0.5">
                    Estimated delivery: {product.delivery_estimate}. Shipped in
                    shock-proof museum crating.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-4 w-4 mt-0.5 stroke-[1.5]" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em]">
                    Archival Museum Standard
                  </p>
                  <p className="text-xs text-[#888888] mt-0.5">
                    {product.materials ||
                      "310gsm cotton rag, pigment ink, UV gallery glazing."}
                  </p>
                </div>
              </div>
            </div>

            {/* Specifications Table */}
            {specEntries.length > 0 && (
              <div className="border-t border-[#E5E5E5] pt-6">
                <h2 className="text-[11px] uppercase tracking-[0.24em] text-[#888888] mb-4">
                  Artwork Specifications
                </h2>
                <dl className="divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
                  {product.sku && (
                    <div className="py-3 flex justify-between gap-4 text-xs">
                      <dt className="text-[#888888]">Edition SKU</dt>
                      <dd className="text-[#000000] font-medium">
                        {product.sku}
                      </dd>
                    </div>
                  )}
                  {specEntries.map(([key, val]) => (
                    <div
                      key={key}
                      className="py-3 flex justify-between gap-4 text-xs"
                    >
                      <dt className="text-[#888888]">{key}</dt>
                      <dd className="text-[#000000] text-right">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="border-t border-[#E5E5E5] bg-[#F8F8F8] py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
                Collector Impressions
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl mt-2">
                Customer Reviews ({localReviews.length})
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setReviewFormOpen(!reviewFormOpen)}
              className="border border-[#000000] bg-[#FFFFFF] px-6 py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-[#000000] hover:text-[#FFFFFF] transition-colors w-fit"
            >
              {reviewFormOpen ? "Cancel" : "Write a Review"}
            </button>
          </div>

          {reviewMessage && (
            <div className="mb-6 border border-[#000000] bg-[#FFFFFF] px-4 py-3 text-xs flex items-center gap-2">
              <Check className="h-4 w-4" />
              <span>{reviewMessage}</span>
            </div>
          )}

          {reviewFormOpen && (
            <form
              onSubmit={handleSubmitReview}
              className="mb-10 bg-[#FFFFFF] border border-[#E5E5E5] p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                type="text"
                required
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                placeholder="Your Full Name"
                className="border border-[#E5E5E5] px-4 py-3 text-xs focus:border-[#000000] focus:outline-none"
              />
              <input
                type="text"
                value={reviewLocation}
                onChange={(e) => setReviewLocation(e.target.value)}
                placeholder="City, Country (e.g. Dubai, UAE)"
                className="border border-[#E5E5E5] px-4 py-3 text-xs focus:border-[#000000] focus:outline-none"
              />
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Headline"
                className="border border-[#E5E5E5] px-4 py-3 text-xs focus:border-[#000000] focus:outline-none"
              />
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="border border-[#E5E5E5] px-4 py-3 text-xs focus:border-[#000000] focus:outline-none"
              >
                <option value={5}>5 Stars — Museum Standard</option>
                <option value={4}>4 Stars — Very Refined</option>
                <option value={3}>3 Stars — Good</option>
              </select>
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share how this piece elevates your interior..."
                className="sm:col-span-2 border border-[#E5E5E5] px-4 py-3 text-xs focus:border-[#000000] focus:outline-none"
              />
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="bg-[#000000] text-[#FFFFFF] px-8 py-3 text-[11px] uppercase tracking-[0.22em]"
                >
                  Publish Review
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {localReviews.map((review) => (
              <article
                key={review.id}
                className="border border-[#E5E5E5] bg-[#FFFFFF] p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-3.5 w-3.5 fill-[#000000] text-[#000000]"
                      />
                    ))}
                  </div>
                  {review.is_verified_purchase && (
                    <span className="text-[9px] uppercase tracking-[0.2em] text-[#888888]">
                      Verified Collector
                    </span>
                  )}
                </div>
                {review.title && (
                  <h3 className="font-editorial text-xl">{review.title}</h3>
                )}
                <p className="text-xs sm:text-sm text-[#111111]/80 leading-relaxed">
                  {review.comment}
                </p>
                <p className="text-xs font-medium pt-2 border-t border-[#E5E5E5]">
                  {review.author_name}
                  {review.author_location
                    ? ` · ${review.author_location}`
                    : ""}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="border-t border-[#E5E5E5] bg-[#FFFFFF] py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="mb-10">
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
              Curated Pairings
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl mt-2">
              Related Gallery Editions
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {related.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      </section>

      {/* Fullscreen Lightbox Zoom Modal */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-[#000000]/95 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close zoom view"
            className="absolute top-6 right-6 p-3 border border-white/25 text-[#FFFFFF] hover:border-[#FFFFFF]"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="relative w-full max-w-4xl aspect-[4/5] max-h-[88vh]">
            <Image
              src={activeImage.image_url}
              alt={activeImage.alt_text || product.name}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
