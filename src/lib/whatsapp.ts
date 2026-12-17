import { createAdminSupabaseClient } from "@/lib/supabase/admin";

interface WhatsAppSendParams {
  orderId?: string | null;
  recipientPhone: string;
  templateName: string;
  messageType: string;
  bodyText: string;
  parameters?: string[];
}

function normalizePhone(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export async function sendWhatsAppNotification({
  orderId = null,
  recipientPhone,
  templateName,
  messageType,
  bodyText,
  parameters = [],
}: WhatsAppSendParams): Promise<{
  status: "sent" | "simulated" | "failed";
  providerMessageId?: string;
  error?: string;
}> {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const apiVersion = process.env.WHATSAPP_API_VERSION || "v22.0";
  const normalizedPhone = normalizePhone(recipientPhone);

  const adminClient = createAdminSupabaseClient();
  const payload = {
    messaging_product: "whatsapp",
    to: normalizedPhone,
    type: "text",
    text: { body: bodyText },
    template_hint: templateName,
    parameters,
  };

  if (!accessToken || !phoneNumberId) {
    if (adminClient) {
      await adminClient.from("whatsapp_logs").insert({
        order_id: orderId,
        recipient_phone: normalizedPhone,
        template_name: templateName,
        message_type: messageType,
        payload,
        status: "simulated",
      });
    }
    return { status: "simulated" };
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: normalizedPhone,
          type: "text",
          text: { preview_url: false, body: bodyText },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const errorMsg = data?.error?.message || "Meta WhatsApp API error";
      if (adminClient) {
        await adminClient.from("whatsapp_logs").insert({
          order_id: orderId,
          recipient_phone: normalizedPhone,
          template_name: templateName,
          message_type: messageType,
          payload,
          status: "failed",
          error_message: errorMsg,
        });
      }
      return { status: "failed", error: errorMsg };
    }

    const providerMessageId = data?.messages?.[0]?.id ?? null;

    if (adminClient) {
      await adminClient.from("whatsapp_logs").insert({
        order_id: orderId,
        recipient_phone: normalizedPhone,
        template_name: templateName,
        message_type: messageType,
        payload,
        status: "sent",
        provider_message_id: providerMessageId,
      });
    }

    return { status: "sent", providerMessageId: providerMessageId ?? undefined };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Network error";
    if (adminClient) {
      await adminClient.from("whatsapp_logs").insert({
        order_id: orderId,
        recipient_phone: normalizedPhone,
        template_name: templateName,
        message_type: messageType,
        payload,
        status: "failed",
        error_message: errorMsg,
      });
    }
    return { status: "failed", error: errorMsg };
  }
}
