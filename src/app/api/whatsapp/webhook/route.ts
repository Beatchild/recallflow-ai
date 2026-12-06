import { NextResponse } from "next/server";
import { generateGuardrailedReply } from "@/lib/guardrail-engine";
import { readDatabase, saveWorkspaceSlice } from "@/lib/store";
import type { Industry, Locale, WorkspaceKey } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || "recallflow_verify_token";

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const message = payload?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!message || message.type !== "text") {
      return NextResponse.json({ received: true, ignored: true });
    }

    const fromDigits = String(message.from || "").replace(/[^\d]/g, "");
    const text = String(message.text?.body || "").trim();
    if (!fromDigits || !text) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const db = readDatabase();
    let matchedKey: WorkspaceKey | null = null;
    let matchedPlan = null;

    for (const key of Object.keys(db.workspaces) as WorkspaceKey[]) {
      const found = db.workspaces[key].plans.find((p) =>
        p.phone.replace(/[^\d]/g, "").endsWith(fromDigits.slice(-9))
      );
      if (found) {
        matchedKey = key;
        matchedPlan = found;
        break;
      }
    }

    if (!matchedKey || !matchedPlan) {
      return NextResponse.json({ received: true, matched: false });
    }

    const [matchedIndustry, matchedLocale] = matchedKey.split("_") as [Industry, Locale];
    const slice = db.workspaces[matchedKey];
    const clinic = slice.clinic;
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const updatedPlan = {
      ...matchedPlan,
      messages: [
        ...matchedPlan.messages,
        {
          id: `wa-in-${Date.now()}`,
          sender: "patient" as const,
          text,
          timestamp: nowTime,
          channel: "whatsapp" as const,
          deliveryStatus: "received" as const,
        },
      ],
    };

    if (matchedPlan.aiPaused) {
      saveWorkspaceSlice(matchedIndustry, matchedLocale, {
        plans: slice.plans.map((p) => (p.id === matchedPlan!.id ? updatedPlan : p)),
      });
      return NextResponse.json({ received: true, aiPaused: true });
    }

    const aiResult = await generateGuardrailedReply(
      text,
      updatedPlan,
      clinic,
      matchedLocale,
      matchedIndustry
    );

    const finalPlan = {
      ...updatedPlan,
      status: aiResult.newStatus,
      bookedSlot: aiResult.bookedSlot || updatedPlan.bookedSlot,
      escalationSummary: aiResult.escalationSummary || updatedPlan.escalationSummary,
      aiPaused: aiResult.newStatus === "escalated" ? true : updatedPlan.aiPaused,
      messages: [
        ...updatedPlan.messages,
        {
          id: `wa-out-${Date.now() + 1}`,
          sender: "ai" as const,
          text: aiResult.replyText,
          timestamp: nowTime,
          channel: "whatsapp" as const,
          deliveryStatus: "simulated" as const,
          guardrails: aiResult.guardrails,
          escalationReason: aiResult.escalationSummary,
        },
      ],
    };

    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    if (phoneNumberId && accessToken) {
      const sendRes = await fetch(
        `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: fromDigits,
            type: "text",
            text: { body: aiResult.replyText },
          }),
        }
      );
      if (sendRes.ok) {
        finalPlan.messages[finalPlan.messages.length - 1].deliveryStatus = "sent_via_meta";
      }
    }

    saveWorkspaceSlice(matchedIndustry, matchedLocale, {
      plans: slice.plans.map((p) => (p.id === finalPlan.id ? finalPlan : p)),
    });

    return NextResponse.json({ received: true, matched: true, status: finalPlan.status });
  } catch (error) {
    console.error("WhatsApp webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
