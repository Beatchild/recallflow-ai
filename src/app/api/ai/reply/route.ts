import { NextResponse } from "next/server";
import { generateGuardrailedReply } from "@/lib/guardrail-engine";
import type { ClinicProfile, Industry, Locale, TreatmentPlan } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      patientText: string;
      plan: TreatmentPlan;
      clinic: ClinicProfile;
      locale: Locale;
      industry?: Industry;
    };

    if (!body.patientText || !body.plan || !body.clinic) {
      return NextResponse.json({ error: "Missing required payload fields" }, { status: 400 });
    }

    const industry: Industry =
      body.industry === "auto" || body.industry === "realestate" ? body.industry : "clinic";

    const result = await generateGuardrailedReply(
      body.patientText,
      body.plan,
      body.clinic,
      body.locale || "ka",
      industry
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("AI reply error:", error);
    return NextResponse.json({ error: "Failed to generate reply" }, { status: 500 });
  }
}
