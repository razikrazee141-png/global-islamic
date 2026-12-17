import { NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/admin-auth";

export async function GET() {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { adminClient, adminRecord } = auth;

  const [
    productsRes,
    categoriesRes,
    ordersRes,
    couponsRes,
    adminsRes,
    customRes,
    whatsappRes,
    profilesRes,
  ] = await Promise.all([
    adminClient
      .from("products")
      .select("*, category:categories(*), images:product_images(*)")
      .order("created_at", { ascending: false }),
    adminClient
      .from("categories")
      .select("*")
      .order("display_order", { ascending: true }),
    adminClient
      .from("orders")
      .select("*, items:order_items(*)")
      .order("created_at", { ascending: false }),
    adminClient
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false }),
    adminClient
      .from("admin_users")
      .select("*")
      .order("created_at", { ascending: false }),
    adminClient
      .from("custom_art_requests")
      .select("*")
      .order("created_at", { ascending: false }),
    adminClient
      .from("whatsapp_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
    adminClient
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  return NextResponse.json({
    currentAdmin: adminRecord,
    products: productsRes.data ?? [],
    categories: categoriesRes.data ?? [],
    orders: ordersRes.data ?? [],
    coupons: couponsRes.data ?? [],
    admins: adminsRes.data ?? [],
    customRequests: customRes.data ?? [],
    whatsappLogs: whatsappRes.data ?? [],
    customers: profilesRes.data ?? [],
  });
}
