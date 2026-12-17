import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendWhatsAppNotification } from "@/lib/whatsapp";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      items,
      coupon_code,
      discount_amount = 0,
      payment_method = "cod",
      notes = null,
    } = body;

    if (!customer_name || !customer_phone || !shipping_address || !items?.length) {
      return NextResponse.json(
        { error: "Customer details, address, and cart items are required." },
        { status: 400 }
      );
    }

    const subtotal = items.reduce(
      (sum: number, item: { unitPrice: number; quantity: number }) =>
        sum + Number(item.unitPrice) * Number(item.quantity),
      0
    );

    const shippingAmount = subtotal >= 15000 ? 0 : 450;
    const safeDiscount = Math.min(Math.max(0, Number(discount_amount) || 0), subtotal);
    const totalAmount = Math.max(0, subtotal - safeDiscount + shippingAmount);

    const serverClient = await createServerSupabaseClient();
    const userRes = serverClient
      ? await serverClient.auth.getUser()
      : { data: { user: null } };
    const userId = userRes.data.user?.id ?? null;

    const generatedOrderNumber = `GI-${new Date().getFullYear()}-${Math.floor(
      10000 + Math.random() * 89999
    )}`;

    const mappedPaymentStatus =
      payment_method === "bank_transfer" ? "bank_transfer" : "cash_on_delivery";

    const adminClient = createAdminSupabaseClient();
    let createdOrder = {
      id: `local-${Date.now()}`,
      order_number: generatedOrderNumber,
      subtotal,
      discount_amount: safeDiscount,
      shipping_amount: shippingAmount,
      total_amount: totalAmount,
      status: "confirmed",
      payment_status: mappedPaymentStatus,
      payment_method,
    };

    if (adminClient) {
      const { data: orderData, error: orderErr } = await adminClient
        .from("orders")
        .insert({
          user_id: userId,
          customer_name,
          customer_email: customer_email || null,
          customer_phone,
          shipping_address,
          order_source: "online",
          status: "confirmed",
          payment_status: mappedPaymentStatus,
          payment_method,
          coupon_code: coupon_code || null,
          subtotal,
          discount_amount: safeDiscount,
          shipping_amount: shippingAmount,
          total_amount: totalAmount,
          currency: "INR",
          notes,
        })
        .select("*")
        .single();

      if (orderErr) {
        return NextResponse.json({ error: orderErr.message }, { status: 500 });
      }

      createdOrder = orderData;

      const orderItemsRows = items.map(
        (item: {
          productId?: string;
          name: string;
          slug?: string;
          image?: string;
          frameSize?: string;
          frameColor?: string;
          quantity: number;
          unitPrice: number;
          customizationText?: string;
        }) => ({
          order_id: orderData.id,
          product_id:
            item.productId && item.productId.length === 36
              ? item.productId
              : null,
          product_name: item.name,
          product_slug: item.slug || null,
          product_image: item.image || null,
          frame_size: item.frameSize || null,
          frame_color: item.frameColor || null,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          total_price: item.unitPrice * item.quantity,
          customization_details: item.customizationText
            ? { note: item.customizationText }
            : null,
        })
      );

      await adminClient.from("order_items").insert(orderItemsRows);

      if (coupon_code) {
        const { data: couponRow } = await adminClient
          .from("coupons")
          .select("id, used_count")
          .eq("code", coupon_code)
          .maybeSingle();
        if (couponRow) {
          await adminClient
            .from("coupons")
            .update({ used_count: (couponRow.used_count || 0) + 1 })
            .eq("id", couponRow.id);
        }
      }
    }

    await sendWhatsAppNotification({
      orderId: createdOrder.id.length === 36 ? createdOrder.id : null,
      recipientPhone: customer_phone,
      templateName: "order_confirmation",
      messageType: "order_confirmation",
      bodyText: `GLOBAL ISLAMIC: Assalamu Alaikum ${customer_name}. Your order ${createdOrder.order_number} (Total ₹${totalAmount.toLocaleString(
        "en-IN"
      )}) is confirmed. We will notify you upon museum crating & dispatch.`,
    });

    return NextResponse.json({ order: createdOrder });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Order creation failed" },
      { status: 500 }
    );
  }
}
