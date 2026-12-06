import { NextResponse } from "next/server";
import { addPilotLead, deletePilotLead, readDatabase, updatePilotLeadStage } from "@/lib/store";
import type { Industry, LeadStage, Locale } from "@/lib/types";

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
      monthlyConsults?: number;
      estimatedDormantRevenue?: number;
      stage?: LeadStage;
      source?: "pitch_page" | "outbound";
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
      stage: body.stage || "new",
      source: body.source || "pitch_page",
    });

    return NextResponse.json({ ok: true, lead }, { status: 201 });
  } catch (error) {
    console.error("Pilot lead error:", error);
    return NextResponse.json({ error: "Failed to save pilot request" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as { id: string; stage: LeadStage };
    if (!body.id || !body.stage) {
      return NextResponse.json({ error: "Missing id or stage" }, { status: 400 });
    }
    const leads = updatePilotLeadStage(body.id, body.stage);
    return NextResponse.json({ ok: true, leads });
  } catch (error) {
    console.error("Pilot lead PATCH error:", error);
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  const leads = deletePilotLead(id);
  return NextResponse.json({ ok: true, leads });
}
