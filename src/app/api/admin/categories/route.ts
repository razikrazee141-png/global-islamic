import { NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const slug = body.slug?.trim() || slugify(body.name || `collection-${Date.now()}`);

  const { data, error } = await auth.adminClient
    .from("categories")
    .insert({
      name: body.name,
      slug,
      description: body.description || null,
      editorial_tagline: body.editorial_tagline || "GALLERY COLLECTION",
      image_url: body.image_url || "/images/hero-interior.jpg",
      display_order: Number(body.display_order) || 10,
      is_active: true,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ category: data });
}

export async function DELETE(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Category ID required." }, { status: 400 });
  }

  const { error } = await auth.adminClient
    .from("categories")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ deleted: true });
}
