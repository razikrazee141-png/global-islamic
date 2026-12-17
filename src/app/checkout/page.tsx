"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Lock, ShieldCheck, Tag } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { cn, formatPrice } from "@/lib/utils";

export default function CheckoutPage() {
  const { cart, cartSubtotal, clearCart } = useStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("India");
  const [orderNotes, setOrderNotes] = useState("");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank_transfer">(
    "cod"
  );
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    order_number: string;
    total_amount: number;
    payment_method?: string;
  } | null>(null);

  const shippingFee = cartSubtotal >= 15000 || cartSubtotal === 0 ? 0 : 450;
  const discount = appliedCoupon?.discountAmount ?? 0;
  const totalAmount = Math.max(0, cartSubtotal - discount + shippingFee);

  const handleApplyCoupon = async () => {
    setCouponMessage(null);
    if (!couponInput.trim()) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotal: cartSubtotal,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponMessage(data.error || "Invalid coupon");
        return;
      }
      setAppliedCoupon({
        code: data.code,
        discountAmount: data.discountAmount,
      });
      setCouponMessage(
        `${data.code} applied (-${formatPrice(data.discountAmount)})`
      );
    } catch {
      setCouponMessage("Unable to validate coupon.");
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setProcessing(true);
    setError(null);

    try {
      const shippingAddress = {
        line1,
        line2,
        city,
        state: stateName,
        postal_code: postalCode,
        country,
      };

      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: fullName,
          customer_email: email,
          customer_phone: phone,
          shipping_address: shippingAddress,
          items: cart,
          coupon_code: appliedCoupon?.code ?? null,
          discount_amount: discount,
          payment_method: paymentMethod,
          notes: orderNotes || null,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Order creation failed");
      }

      clearCart();
      setConfirmedOrder(orderData.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setProcessing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-[820px] px-4 sm:px-8 py-20 sm:py-28">
        <div className="border border-[#000000] bg-[#F8F8F8] p-10 sm:p-14 text-center space-y-6">
          <div className="mx-auto h-12 w-12 bg-[#000000] text-[#FFFFFF] flex items-center justify-center">
            <Check className="h-6 w-6" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#888888]">
            Order Confirmed
          </p>
          <h1 className="font-editorial text-4xl">
            {confirmedOrder.order_number}
          </h1>
          <p className="text-sm text-[#111111]/80 max-w-md mx-auto leading-relaxed">
            Thank you for choosing GLOBAL ISLAMIC. Your order has been placed
            and our atelier concierge will coordinate museum crating and
            dispatch updates via WhatsApp &amp; email.
          </p>
          <p className="text-sm font-medium">
            Total: {formatPrice(confirmedOrder.total_amount)}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
            <Link
              href="/track-order"
              className="bg-[#000000] text-[#FFFFFF] px-8 py-4 text-[11px] uppercase tracking-[0.22em]"
            >
              Track Shipment
            </Link>
            <Link
              href="/shop"
              className="border border-[#000000] bg-[#FFFFFF] text-[#000000] px-8 py-4 text-[11px] uppercase tracking-[0.22em]"
            >
              Continue Exploring
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFFF] text-[#000000]">
      <div className="border-b border-[#E5E5E5] bg-[#F8F8F8]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-12">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
            Private Checkout
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl mt-2">
            Acquisition &amp; Dispatch
          </h1>
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="mx-auto max-w-[720px] px-4 py-24 text-center space-y-6">
          <h2 className="font-editorial text-3xl">Your Shopping Bag is Empty</h2>
          <p className="text-sm text-[#888888]">
            Select framed editions from our gallery before placing an order.
          </p>
          <Link
            href="/shop"
            className="inline-flex bg-[#000000] text-[#FFFFFF] px-8 py-4 text-[11px] uppercase tracking-[0.22em]"
          >
            Return to Gallery
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handlePlaceOrder}
          className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12"
        >
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-10">
            {error && (
              <div className="border border-[#000000] bg-[#F8F8F8] p-4 text-xs">
                {error}
              </div>
            )}

            <div className="space-y-5">
              <h2 className="font-editorial text-2xl border-b border-[#E5E5E5] pb-3">
                1. Collector Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name *"
                  className="border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="WhatsApp / Mobile Number *"
                  className="border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="sm:col-span-2 border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-5">
              <h2 className="font-editorial text-2xl border-b border-[#E5E5E5] pb-3">
                2. Shipping Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="Address Line 1 *"
                  className="sm:col-span-2 border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
                <input
                  type="text"
                  value={line2}
                  onChange={(e) => setLine2(e.target.value)}
                  placeholder="Apartment, Villa, Landmark (Optional)"
                  className="sm:col-span-2 border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City *"
                  className="border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State / Emirate / Province *"
                  className="border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Postal / PIN Code *"
                  className="border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Country *"
                  className="border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Delivery or framing instructions (Optional)"
                  className="sm:col-span-2 border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-5">
              <h2 className="font-editorial text-2xl border-b border-[#E5E5E5] pb-3">
                3. Order Settlement Option
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={cn(
                    "p-5 text-left border transition-colors",
                    paymentMethod === "cod"
                      ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                      : "border-[#E5E5E5] bg-[#FFFFFF] text-[#000000]"
                  )}
                >
                  <p className="text-xs uppercase tracking-[0.2em] font-semibold">
                    Pay on Delivery (COD)
                  </p>
                  <p className="text-[11px] opacity-75 mt-1">
                    Place your order immediately and pay upon insured delivery
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("bank_transfer")}
                  className={cn(
                    "p-5 text-left border transition-colors",
                    paymentMethod === "bank_transfer"
                      ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                      : "border-[#E5E5E5] bg-[#FFFFFF] text-[#000000]"
                  )}
                >
                  <p className="text-xs uppercase tracking-[0.2em] font-semibold">
                    Direct Atelier / WhatsApp Settlement
                  </p>
                  <p className="text-[11px] opacity-75 mt-1">
                    Reserve your edition now; concierge shares invoice &amp; UPI/bank details
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Right Summary */}
          <div className="lg:col-span-5">
            <div className="border border-[#E5E5E5] bg-[#F8F8F8] p-6 sm:p-8 space-y-6 sticky top-28">
              <h2 className="font-editorial text-2xl border-b border-[#E5E5E5] pb-4">
                Order Summary
              </h2>

              <ul className="divide-y divide-[#E5E5E5]">
                {cart.map((item) => (
                  <li key={item.id} className="py-4 flex gap-4">
                    <div className="relative h-20 w-16 bg-[#FFFFFF] border border-[#E5E5E5] shrink-0">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#888888] mt-1">
                        {item.frameSize} × {item.quantity}
                      </p>
                      {item.customizationText && (
                        <p className="text-[10px] text-[#111111] italic mt-0.5">
                          {item.customizationText}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-medium">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Coupon */}
              <div className="space-y-2 pt-2 border-t border-[#E5E5E5]">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="h-3.5 w-3.5 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Privilege Code (e.g. ATELIER10)"
                      className="w-full border border-[#E5E5E5] bg-[#FFFFFF] pl-9 pr-3 py-2.5 text-xs uppercase focus:border-[#000000] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="border border-[#000000] bg-[#FFFFFF] px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] hover:bg-[#000000] hover:text-[#FFFFFF] transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {couponMessage && (
                  <p className="text-[11px] text-[#111111]">{couponMessage}</p>
                )}
              </div>

              {/* Totals */}
              <div className="space-y-2.5 border-t border-[#E5E5E5] pt-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#888888]">Subtotal</span>
                  <span>{formatPrice(cartSubtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#888888]">
                      Coupon ({appliedCoupon?.code})
                    </span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#888888]">
                    Museum Crating &amp; Insured Courier
                  </span>
                  <span>
                    {shippingFee === 0 ? "Complimentary" : formatPrice(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-medium border-t border-[#E5E5E5] pt-3">
                  <span>Total</span>
                  <span>{formatPrice(totalAmount)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full flex items-center justify-center gap-2.5 bg-[#000000] text-[#FFFFFF] py-4 text-[11px] uppercase tracking-[0.24em] font-medium hover:bg-[#111111] disabled:opacity-50"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>
                  {processing
                    ? "Placing Order..."
                    : `Place Order · ${formatPrice(totalAmount)}`}
                </span>
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#888888]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Instant Order Confirmation · WhatsApp Dispatch Updates</span>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
