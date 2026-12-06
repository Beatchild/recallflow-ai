import { NextResponse } from "next/server";
import { addPilotLead, readDatabase } from "@/lib/store";
import type { Industry, Locale } from "@/lib/types";

export async function GET() {
  const db = readDatabase();
  return NextResponse.json({ leads: db.pilotLeads });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      industry?: Industry;
      locale: Locale;
      clinicName: string;
      contactName: string;
      phoneOrEmail: string;
      monthlyConsults: number;
      estimatedDormantRevenue: number;
    };

    if (!body.clinicName || !body.contactName || !body.phoneOrEmail) {
      return NextResponse.json({ error: "Missing required lead fields" }, { status: 400 });
    }

    const industry: Industry =
      body.industry === "auto" || body.industry === "realestate" ? body.industry : "clinic";

    const lead = addPilotLead({
      industry,
      locale: body.locale === "en" ? "en" : "ka",
      clinicName: body.clinicName.trim(),
      contactName: body.contactName.trim(),
      phoneOrEmail: body.phoneOrEmail.trim(),
      monthlyConsults: Number(body.monthlyConsults) || 40,
      estimatedDormantRevenue: Number(body.estimatedDormantRevenue) || 0,
    });

    return NextResponse.json({ ok: true, lead }, { status: 201 });
  } catch (error) {
    console.error("Pilot lead error:", error);
    return NextResponse.json({ error: "Failed to save pilot request" }, { status: 500 });
  }
}
