import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.product_id || !body.author_name || !body.comment) {
      return NextResponse.json(
        { error: "Product, author name, and comment are required." },
        { status: 400 }
      );
    }

    const serverClient = await createServerSupabaseClient();
    const userRes = serverClient
      ? await serverClient.auth.getUser()
      : { data: { user: null } };

    const adminClient = createAdminSupabaseClient();
    if (adminClient) {
      const { data, error } = await adminClient
        .from("reviews")
        .insert({
          product_id: body.product_id,
          user_id: userRes.data.user?.id ?? null,
          author_name: body.author_name,
          author_location: body.author_location || null,
          rating: Math.min(5, Math.max(1, Number(body.rating) || 5)),
          title: body.title || null,
          comment: body.comment,
          is_approved: true,
        })
        .select("*")
        .single();

      if (!error && data) {
        return NextResponse.json(data);
      }
    }

    return NextResponse.json({
      id: `rev-${Date.now()}`,
      product_id: body.product_id,
      author_name: body.author_name,
      author_location: body.author_location || null,
      rating: Math.min(5, Math.max(1, Number(body.rating) || 5)),
      title: body.title || null,
      comment: body.comment,
      image_url: null,
      is_verified_purchase: false,
      is_approved: true,
      created_at: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save review" },
      { status: 500 }
    );
  }
}
