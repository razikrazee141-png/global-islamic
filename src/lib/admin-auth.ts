import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function verifyAdminAccess() {
  const serverClient = await createServerSupabaseClient();
  const adminClient = createAdminSupabaseClient();

  if (!serverClient || !adminClient) {
    return {
      ok: false as const,
      status: 503,
      error: "Supabase URL and Secret Key must be configured in .env.local.",
    };
  }

  const {
    data: { user },
  } = await serverClient.auth.getUser();

  if (!user) {
    return { ok: false as const, status: 401, error: "Authentication required." };
  }

  const { data: adminRecord } = await adminClient
    .from("admin_users")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!adminRecord) {
    return { ok: false as const, status: 403, error: "Admin access denied." };
  }

  return {
    ok: true as const,
    user,
    adminRecord,
    adminClient,
  };
}
