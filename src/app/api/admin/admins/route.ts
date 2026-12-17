import { NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.adminRecord.role !== "super_admin") {
    return NextResponse.json(
      { error: "Only super_admin can add admin accounts." },
      { status: 403 }
    );
  }

  const { email, full_name, role = "admin", password } = await request.json();
  if (!email || !full_name) {
    return NextResponse.json(
      { error: "Email and full name are required." },
      { status: 400 }
    );
  }

  // Create or look up auth user via Supabase Admin Auth API
  const { data: usersList } = await auth.adminClient.auth.admin.listUsers();
  let targetUserId =
    usersList?.users.find(
      (u) => u.email?.toLowerCase() === String(email).toLowerCase()
    )?.id || null;

  if (!targetUserId) {
    if (!password || password.length < 8) {
      return NextResponse.json(
        {
          error:
            "Provide an initial password (min 8 chars) for a brand-new admin user.",
        },
        { status: 400 }
      );
    }
    const { data: createdUser, error: createErr } =
      await auth.adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name },
        app_metadata: { role },
      });
    if (createErr) {
      return NextResponse.json({ error: createErr.message }, { status: 500 });
    }
    targetUserId = createdUser.user.id;
  }

  const { data: adminRow, error } = await auth.adminClient
    .from("admin_users")
    .upsert(
      {
        user_id: targetUserId,
        email,
        full_name,
        role,
        is_active: true,
      },
      { onConflict: "email" }
    )
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ admin: adminRow });
}

export async function PATCH(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (auth.adminRecord.role !== "super_admin") {
    return NextResponse.json(
      { error: "Only super_admin can modify admin roles." },
      { status: 403 }
    );
  }

  const { id, is_active, role } = await request.json();
  const updates: Record<string, unknown> = {};
  if (typeof is_active === "boolean") updates.is_active = is_active;
  if (role) updates.role = role;

  const { data, error } = await auth.adminClient
    .from("admin_users")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ admin: data });
}
