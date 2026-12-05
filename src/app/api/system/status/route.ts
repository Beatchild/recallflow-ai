import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    whatsappConfigured: Boolean(
      process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN
    ),
    storageMode: "persistent-json-db",
    webhookPath: "/api/whatsapp/webhook",
  });
}
