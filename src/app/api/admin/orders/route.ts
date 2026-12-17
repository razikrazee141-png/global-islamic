import { NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/admin-auth";
import { sendWhatsAppNotification } from "@/lib/whatsapp";

export async function POST(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const {
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    order_source = "offline",
    payment_status = "paid",
    payment_method = "showroom_transfer",
    items = [],
    notes,
  } = body;

  if (!customer_name || !customer_phone || items.length === 0) {
    return NextResponse.json(
      { error: "Customer name, phone, and at least one item are required." },
      { status: 400 }
    );
  }

  const subtotal = items.reduce(
    (sum: number, item: { unit_price: number; quantity: number }) =>
      sum + Number(item.unit_price) * Number(item.quantity),
    0
  );

  const { data: order, error } = await auth.adminClient
    .from("orders")
    .insert({
      customer_name,
      customer_email: customer_email || null,
      customer_phone,
      shipping_address: shipping_address || {
        line1: "Atelier Showroom Pickup / Manual Entry",
        city: "Mumbai",
        state: "MH",
        postal_code: "400001",
        country: "India",
      },
      order_source,
      status: "confirmed",
      payment_status,
      payment_method,
      subtotal,
      total_amount: subtotal,
      notes: notes || null,
      created_by_admin_id: auth.user.id,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await auth.adminClient.from("order_items").insert(
    items.map(
      (item: {
        product_id?: string | null;
        product_name: string;
        frame_size?: string;
        quantity: number;
        unit_price: number;
      }) => ({
        order_id: order.id,
        product_id: item.product_id || null,
        product_name: item.product_name,
        frame_size: item.frame_size || "24 × 36 in",
        quantity: Number(item.quantity) || 1,
        unit_price: Number(item.unit_price),
        total_price: Number(item.unit_price) * (Number(item.quantity) || 1),
      })
    )
  );

  await sendWhatsAppNotification({
    orderId: order.id,
    recipientPhone: customer_phone,
    templateName: "offline_order_confirmed",
    messageType: "order_confirmation",
    bodyText: `GLOBAL ISLAMIC Atelier: Assalamu Alaikum ${customer_name}. Your bespoke order ${order.order_number} (Total ₹${subtotal.toLocaleString(
      "en-IN"
    )}) has been registered.`,
  });

  return NextResponse.json({ order });
}

export async function PATCH(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  if (!body.id) {
    return NextResponse.json({ error: "Order ID required." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (body.status) updates.status = body.status;
  if (body.payment_status) updates.payment_status = body.payment_status;
  if ("tracking_number" in body) updates.tracking_number = body.tracking_number;
  if ("tracking_carrier" in body)
    updates.tracking_carrier = body.tracking_carrier;

  const { data: order, error } = await auth.adminClient
    .from("orders")
    .update(updates)
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (body.notify_whatsapp && order.customer_phone) {
    await sendWhatsAppNotification({
      orderId: order.id,
      recipientPhone: order.customer_phone,
      templateName: "order_status_update",
      messageType: "status_update",
      bodyText: `GLOBAL ISLAMIC: Update on Order ${order.order_number} — Status is now "${order.status.replace(
        "_",
        " "
      )}"${
        order.tracking_number
          ? `. Tracking ID: ${order.tracking_number} (${
              order.tracking_carrier || "Atelier Courier"
            })`
          : "."
      }`,
    });
  }

  return NextResponse.json({ order });
}
