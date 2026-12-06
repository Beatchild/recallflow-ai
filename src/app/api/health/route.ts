import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "recallflow-ai",
    timestamp: new Date().toISOString(),
    guardrails: "deterministic-v2",
    liveGemini: Boolean(process.env.GEMINI_API_KEY),
    liveWhatsApp: Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID),
  });
}
