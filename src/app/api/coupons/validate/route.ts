import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const FALLBACK_COUPONS = [
  {
    code: "ATELIER10",
    description: "10% courtesy privilege on gallery editions",
    discount_type: "percentage" as const,
    discount_value: 10,
    min_order_amount: 5000,
    max_discount_amount: 5000,
  },
  {
    code: "WELCOME1000",
    description: "₹1,000 off first residence collection order",
    discount_type: "fixed" as const,
    discount_value: 1000,
    min_order_amount: 10000,
    max_discount_amount: null,
  },
];

export async function POST(request: Request) {
  try {
    const { code, subtotal } = await request.json();
    const cleanCode = String(code || "").trim().toUpperCase();
    const orderSubtotal = Number(subtotal) || 0;

    if (!cleanCode) {
      return NextResponse.json(
        { error: "Please enter a coupon code." },
        { status: 400 }
      );
    }

    let coupon = FALLBACK_COUPONS.find((c) => c.code === cleanCode) || null;

    const adminClient = createAdminSupabaseClient();
    if (adminClient) {
      const { data } = await adminClient
        .from("coupons")
        .select("*")
        .eq("code", cleanCode)
        .eq("is_active", true)
        .maybeSingle();

      if (data) {
        if (data.expires_at && new Date(data.expires_at) < new Date()) {
          return NextResponse.json(
            { error: "This coupon code has expired." },
            { status: 400 }
          );
        }
        if (data.usage_limit && data.used_count >= data.usage_limit) {
          return NextResponse.json(
            { error: "This coupon usage limit has been reached." },
            { status: 400 }
          );
        }
        coupon = data;
      } else {
        coupon = null;
      }
    }

    if (!coupon) {
      return NextResponse.json(
        { error: "Invalid or inactive coupon code." },
        { status: 404 }
      );
    }

    if (orderSubtotal < Number(coupon.min_order_amount || 0)) {
      return NextResponse.json(
        {
          error: `Minimum order of ₹${Number(
            coupon.min_order_amount
          ).toLocaleString("en-IN")} required.`,
        },
        { status: 400 }
      );
    }

    let discountAmount =
      coupon.discount_type === "percentage"
        ? Math.round((orderSubtotal * Number(coupon.discount_value)) / 100)
        : Number(coupon.discount_value);

    if (coupon.max_discount_amount) {
      discountAmount = Math.min(
        discountAmount,
        Number(coupon.max_discount_amount)
      );
    }

    discountAmount = Math.min(discountAmount, orderSubtotal);

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discountAmount,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Coupon check failed" },
      { status: 500 }
    );
  }
}
