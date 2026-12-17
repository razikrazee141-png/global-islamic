import { NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const formData = await request.formData();
  const files = formData.getAll("files") as File[];

  if (!files || files.length === 0) {
    return NextResponse.json({ error: "No files uploaded." }, { status: 400 });
  }

  const uploadedUrls: string[] = [];

  for (const file of files) {
    const ext = file.name.split(".").pop() || "jpg";
    const filePath = `products/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();

    const { error } = await auth.adminClient.storage
      .from("product-images")
      .upload(filePath, Buffer.from(arrayBuffer), {
        contentType: file.type || "image/jpeg",
        upsert: true,
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: publicData } = auth.adminClient.storage
      .from("product-images")
      .getPublicUrl(filePath);

    uploadedUrls.push(publicData.publicUrl);
  }

  return NextResponse.json({ urls: uploadedUrls });
}
