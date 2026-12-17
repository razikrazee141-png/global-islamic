import crypto from "crypto";
import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { sendWhatsAppNotification } from "@/lib/whatsapp";

export async function POST(request: Request) {
  try {
    const {
      order_id,
      order_number,
      customer_name,
      customer_phone,
      total_amount,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await request.json();

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json(
        { error: "Razorpay secret not configured on server." },
        { status: 500 }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const adminClient = createAdminSupabaseClient();
    if (adminClient && order_id && order_id.length === 36) {
      await adminClient
        .from("orders")
        .update({
          status: "confirmed",
          payment_status: "paid",
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
        })
        .eq("id", order_id);
    }

    if (customer_phone) {
      await sendWhatsAppNotification({
        orderId: order_id?.length === 36 ? order_id : null,
        recipientPhone: customer_phone,
        templateName: "payment_confirmed",
        messageType: "order_confirmation",
        bodyText: `GLOBAL ISLAMIC: Assalamu Alaikum ${customer_name || "Collector"}. Payment confirmed for Order ${order_number} (₹${Number(
          total_amount || 0
        ).toLocaleString("en-IN")}). Thank you for inviting timeless Islamic art into your space.`,
      });
    }

    return NextResponse.json({ verified: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification error" },
      { status: 500 }
    );
  }
}
