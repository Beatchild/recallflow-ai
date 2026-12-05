import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      to: string;
      text: string;
    };

    if (!body.to || !body.text) {
      return NextResponse.json({ error: "Missing recipient or text" }, { status: 400 });
    }

    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

    if (phoneNumberId && accessToken) {
      const cleanedPhone = body.to.replace(/[^\d]/g, "");
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: cleanedPhone,
            type: "text",
            text: { body: body.text },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({
          ok: true,
          deliveryStatus: "sent_via_meta",
          messageId: data?.messages?.[0]?.id || null,
        });
      }

      const errText = await res.text();
      return NextResponse.json(
        { ok: false, deliveryStatus: "simulated", error: errText },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      deliveryStatus: "simulated",
      messageId: `sim-${Date.now()}`,
    });
  } catch (error) {
    console.error("WhatsApp send error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
