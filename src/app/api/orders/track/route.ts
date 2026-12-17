import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("orderNumber")?.trim();
  const contact = searchParams.get("contact")?.trim().toLowerCase();

  if (!orderNumber || !contact) {
    return NextResponse.json(
      { error: "Order number and email/phone are required." },
      { status: 400 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Connect Supabase in .env.local to look up live orders." },
      { status: 503 }
    );
  }

  const { data: order, error } = await adminClient
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("order_number", orderNumber.toUpperCase())
    .maybeSingle();

  if (error || !order) {
    return NextResponse.json(
      { error: "No matching order found." },
      { status: 404 }
    );
  }

  const emailMatch = (order.customer_email || "").toLowerCase() === contact;
  const phoneDigits = (order.customer_phone || "").replace(/[^\d]/g, "");
  const contactDigits = contact.replace(/[^\d]/g, "");
  const phoneMatch =
    Boolean(contactDigits) &&
    (phoneDigits === contactDigits || phoneDigits.endsWith(contactDigits));

  if (!emailMatch && !phoneMatch) {
    return NextResponse.json(
      { error: "Contact details do not match this order." },
      { status: 403 }
    );
  }

  return NextResponse.json({ order });
}
