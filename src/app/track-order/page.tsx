"use client";

import { useState } from "react";
import { Search, Package, Truck, CheckCircle2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/types/database";

const STATUS_STEPS = [
  "pending",
  "confirmed",
  "in_production",
  "shipped",
  "delivered",
];

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(
          orderNumber.trim()
        )}&contact=${encodeURIComponent(phoneOrEmail.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Order not found");
      }
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order lookup failed");
    } finally {
      setLoading(false);
    }
  };

  const activeIdx = order ? STATUS_STEPS.indexOf(order.status) : -1;

  return (
    <div className="bg-[#FFFFFF] text-[#000000] min-h-[75vh]">
      <div className="border-b border-[#E5E5E5] bg-[#F8F8F8]">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-8 py-16">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#888888]">
            Concierge Dispatch
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl mt-3">
            Track Your Artwork Order
          </h1>
          <p className="text-sm text-[#888888] mt-3">
            Enter your Global Islamic Order ID (e.g. GI-2026-01001) and email or
            phone number.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1000px] px-4 sm:px-8 py-14 space-y-12">
        <form
          onSubmit={handleTrack}
          className="grid grid-cols-1 sm:grid-cols-12 gap-4 border border-[#E5E5E5] p-6 bg-[#FFFFFF]"
        >
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order ID (e.g. GI-2026-01001)"
            className="sm:col-span-5 border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
          />
          <input
            type="text"
            required
            value={phoneOrEmail}
            onChange={(e) => setPhoneOrEmail(e.target.value)}
            placeholder="Email or Phone Number"
            className="sm:col-span-5 border border-[#E5E5E5] px-4 py-3 text-sm focus:border-[#000000] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-2 flex items-center justify-center gap-2 bg-[#000000] text-[#FFFFFF] px-6 py-3 text-[11px] uppercase tracking-[0.22em]"
          >
            <Search className="h-3.5 w-3.5" />
            <span>{loading ? "..." : "Track"}</span>
          </button>
        </form>

        {error && (
          <div className="border border-[#000000] bg-[#F8F8F8] p-5 text-xs">
            {error}
          </div>
        )}

        {order && (
          <div className="border border-[#E5E5E5] p-6 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E5] pb-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#888888]">
                  Order Reference
                </p>
                <h2 className="font-editorial text-3xl mt-1">
                  {order.order_number}
                </h2>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#888888]">
                  Total Amount
                </p>
                <p className="text-lg font-medium mt-1">
                  {formatPrice(order.total_amount)}
                </p>
              </div>
            </div>

            {/* Progress Timeline */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {STATUS_STEPS.map((step, idx) => {
                const completed = activeIdx >= idx;
                return (
                  <div
                    key={step}
                    className={`border p-4 ${
                      completed
                        ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                        : "border-[#E5E5E5] bg-[#FFFFFF] text-[#888888]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase tracking-[0.2em]">
                        0{idx + 1}
                      </span>
                      {idx === 3 ? (
                        <Truck className="h-3.5 w-3.5" />
                      ) : idx === 4 ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Package className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <p className="text-xs uppercase tracking-[0.16em] font-medium">
                      {step.replace("_", " ")}
                    </p>
                  </div>
                );
              })}
            </div>

            {order.tracking_number && (
              <div className="bg-[#F8F8F8] border border-[#E5E5E5] p-4 flex items-center justify-between text-xs">
                <span>
                  Courier: <strong>{order.tracking_carrier || "Atelier Express"}</strong>
                </span>
                <span>
                  Tracking ID: <strong>{order.tracking_number}</strong>
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
