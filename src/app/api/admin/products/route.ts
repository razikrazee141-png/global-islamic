import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { verifyAdminAccess } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const slug = body.slug?.trim() || slugify(body.name || `edition-${Date.now()}`);

  const { data: product, error } = await auth.adminClient
    .from("products")
    .insert({
      category_id: body.category_id || null,
      name: body.name,
      slug,
      arabic_title: body.arabic_title || null,
      short_description: body.short_description || null,
      description: body.description || body.short_description || "",
      price: Number(body.price) || 0,
      compare_at_price: body.compare_at_price
        ? Number(body.compare_at_price)
        : null,
      sku: body.sku || null,
      stock_quantity: Number(body.stock_quantity) || 0,
      is_customizable: Boolean(body.is_customizable),
      is_best_seller: Boolean(body.is_best_seller),
      is_featured: Boolean(body.is_featured ?? true),
      is_active: Boolean(body.is_active ?? true),
      frame_sizes:
        Array.isArray(body.frame_sizes) && body.frame_sizes.length > 0
          ? body.frame_sizes
          : [{ label: "24 × 36 in", dimensions: "60 × 90 cm", priceDelta: 0 }],
      frame_colors:
        Array.isArray(body.frame_colors) && body.frame_colors.length > 0
          ? body.frame_colors
          : [{ name: "Matte Obsidian Black", hex: "#000000" }],
      materials:
        body.materials || "310gsm Archival Cotton Rag, Matte Black Museum Frame",
      dimensions_summary: body.dimensions_summary || "24 × 36 in",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const imageUrls: string[] = Array.isArray(body.image_urls)
    ? body.image_urls.filter(Boolean)
    : [];

  if (imageUrls.length > 0) {
    await auth.adminClient.from("product_images").insert(
      imageUrls.map((url, idx) => ({
        product_id: product.id,
        image_url: url,
        alt_text: product.name,
        sort_order: idx,
        is_primary: idx === 0,
      }))
    );
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/products/${product.slug}`);

  return NextResponse.json({ product });
}

export async function PATCH(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  if (!body.id) {
    return NextResponse.json({ error: "Product ID required." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  const allowed = [
    "name",
    "category_id",
    "arabic_title",
    "short_description",
    "description",
    "price",
    "compare_at_price",
    "sku",
    "stock_quantity",
    "is_best_seller",
    "is_featured",
    "is_active",
    "is_customizable",
    "frame_sizes",
    "frame_colors",
    "materials",
    "dimensions_summary",
  ];
  for (const key of allowed) {
    if (key in body) updates[key] = body[key];
  }

  const { data, error } = await auth.adminClient
    .from("products")
    .update(updates)
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (Array.isArray(body.image_urls) && body.image_urls.length > 0) {
    await auth.adminClient
      .from("product_images")
      .delete()
      .eq("product_id", body.id);

    const urls = body.image_urls.filter(Boolean);
    if (urls.length > 0) {
      await auth.adminClient.from("product_images").insert(
        urls.map((url: string, idx: number) => ({
          product_id: body.id,
          image_url: url,
          alt_text: data.name,
          sort_order: idx,
          is_primary: idx === 0,
        }))
      );
    }
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/products/${data.slug}`);

  return NextResponse.json({ product: data });
}

export async function DELETE(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Product ID required." }, { status: 400 });
  }

  const { error } = await auth.adminClient
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath("/");
  revalidatePath("/shop");

  return NextResponse.json({ deleted: true });
}
