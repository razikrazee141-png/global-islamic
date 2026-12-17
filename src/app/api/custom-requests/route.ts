import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendWhatsAppNotification } from "@/lib/whatsapp";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (
      !body.customer_name ||
      !body.customer_email ||
      !body.customer_phone ||
      !body.frame_size ||
      !body.design_notes
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }

    const fallbackNumber = `GIA-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const serverClient = await createServerSupabaseClient();
    const userRes = serverClient
      ? await serverClient.auth.getUser()
      : { data: { user: null } };
    const userId = userRes.data.user?.id ?? null;

    const adminClient = createAdminSupabaseClient();
    let requestNumber = fallbackNumber;

    if (adminClient) {
      const { data, error } = await adminClient
        .from("custom_art_requests")
        .insert({
          user_id: userId,
          customer_name: body.customer_name,
          customer_email: body.customer_email,
          customer_phone: body.customer_phone,
          arabic_calligraphy_text: body.arabic_calligraphy_text || null,
          personalized_names: body.personalized_names || null,
          frame_size: body.frame_size,
          frame_finish: body.frame_finish || "Matte Black Museum Frame",
          design_notes: body.design_notes,
          budget_range: body.budget_range || null,
        })
        .select("request_number")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      requestNumber = data.request_number;
    }

    await sendWhatsAppNotification({
      recipientPhone: body.customer_phone,
      templateName: "custom_commission_received",
      messageType: "custom_commission",
      bodyText: `GLOBAL ISLAMIC Atelier: Assalamu Alaikum ${body.customer_name}. Your bespoke commission brief (${requestNumber}) for ${body.frame_size} has been received. Our calligraphy team will share proofs within 24 hours.`,
    });

    return NextResponse.json({
      success: true,
      request_number: requestNumber,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Unable to submit request",
      },
      { status: 500 }
    );
  }
}
