"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
  } = useStore();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-[#000000]/55"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-[#FFFFFF] text-[#000000] flex flex-col border-l border-[#E5E5E5]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 h-20 border-b border-[#E5E5E5]">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
                <span className="text-xs uppercase tracking-[0.22em] font-semibold">
                  Shopping Bag ({cart.reduce((a, b) => a + b.quantity, 0)})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close bag"
                className="p-2 -mr-2 text-[#000000] hover:text-[#888888]"
              >
                <X className="h-5 w-5 stroke-[1.5]" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <p className="font-editorial text-2xl mb-3">
                    Your Bag is Empty
                  </p>
                  <p className="text-sm text-[#888888] max-w-xs mb-8">
                    Explore timeless Islamic calligraphy and architectural wall
                    art curated for serene interiors.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="inline-flex items-center justify-center bg-[#000000] text-[#FFFFFF] px-8 py-3.5 text-[11px] uppercase tracking-[0.22em] hover:bg-[#111111] transition-colors"
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#E5E5E5]">
                  {cart.map((item) => (
                    <li key={item.id} className="py-6 first:pt-0 flex gap-4">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="relative h-28 w-24 shrink-0 bg-[#F8F8F8] border border-[#E5E5E5] overflow-hidden"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/products/${item.slug}`}
                              onClick={() => setIsCartOpen(false)}
                              className="text-sm font-medium text-[#000000] leading-snug hover:underline"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              aria-label="Remove item"
                              className="text-[#888888] hover:text-[#000000] p-1"
                            >
                              <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
                            </button>
                          </div>
                          <p className="text-[11px] uppercase tracking-[0.14em] text-[#888888] mt-1">
                            {item.frameSize}
                            {item.frameColor ? ` · ${item.frameColor}` : ""}
                          </p>
                          {item.customizationText && (
                            <p className="text-[11px] text-[#111111] mt-1 italic">
                              Custom: {item.customizationText}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-4">
                          <div className="inline-flex items-center border border-[#E5E5E5]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="p-2 text-[#000000] hover:bg-[#F8F8F8]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 text-xs font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.id, item.quantity + 1)
                              }
                              aria-label="Increase quantity"
                              className="p-2 text-[#000000] hover:bg-[#F8F8F8]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-sm font-medium text-[#000000]">
                            {formatPrice(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-[#E5E5E5] bg-[#F8F8F8] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.2em] text-[#888888]">
                    Subtotal
                  </span>
                  <span className="text-base font-medium text-[#000000]">
                    {formatPrice(cartSubtotal)}
                  </span>
                </div>
                <p className="text-[11px] text-[#888888]">
                  Complimentary museum-grade crating &amp; worldwide insured
                  courier options calculated at checkout.
                </p>
                <div className="grid grid-cols-1 gap-2.5">
                  <Link
                    href="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="w-full flex items-center justify-center bg-[#000000] text-[#FFFFFF] py-4 text-[11px] uppercase tracking-[0.24em] font-medium hover:bg-[#111111] transition-colors"
                  >
                    Proceed to Checkout
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(false)}
                    className="w-full flex items-center justify-center border border-[#000000] bg-[#FFFFFF] text-[#000000] py-3.5 text-[11px] uppercase tracking-[0.22em] hover:bg-[#F8F8F8] transition-colors"
                  >
                    Continue Exploring
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
