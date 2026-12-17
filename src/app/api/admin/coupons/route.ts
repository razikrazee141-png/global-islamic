import { NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const { data, error } = await auth.adminClient
    .from("coupons")
    .insert({
      code: String(body.code || "").trim().toUpperCase(),
      description: body.description || null,
      discount_type: body.discount_type || "percentage",
      discount_value: Number(body.discount_value) || 10,
      min_order_amount: Number(body.min_order_amount) || 0,
      max_discount_amount: body.max_discount_amount
        ? Number(body.max_discount_amount)
        : null,
      usage_limit: body.usage_limit ? Number(body.usage_limit) : null,
      is_active: true,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ coupon: data });
}

export async function PATCH(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const { data, error } = await auth.adminClient
    .from("coupons")
    .update({ is_active: Boolean(body.is_active) })
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ coupon: data });
}

export async function DELETE(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Coupon ID required." }, { status: 400 });
  }

  const { error } = await auth.adminClient.from("coupons").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ deleted: true });
}
