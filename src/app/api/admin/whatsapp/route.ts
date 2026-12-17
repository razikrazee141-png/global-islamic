import { NextResponse } from "next/server";
import { verifyAdminAccess } from "@/lib/admin-auth";
import { sendWhatsAppNotification } from "@/lib/whatsapp";

export async function POST(request: Request) {
  const auth = await verifyAdminAccess();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { order_id, recipient_phone, message } = await request.json();
  if (!recipient_phone || !message) {
    return NextResponse.json(
      { error: "Recipient phone and message text are required." },
      { status: 400 }
    );
  }

  const result = await sendWhatsAppNotification({
    orderId: order_id || null,
    recipientPhone: recipient_phone,
    templateName: "admin_concierge_dispatch",
    messageType: "manual_concierge",
    bodyText: message,
  });

  return NextResponse.json(result);
}
