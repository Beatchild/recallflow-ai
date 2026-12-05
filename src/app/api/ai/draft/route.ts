import { NextResponse } from "next/server";
import { generateDraftForStep } from "@/lib/guardrail-engine";
import { ClinicProfile, Locale, TreatmentPlan } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      plan: TreatmentPlan;
      clinic: ClinicProfile;
      locale: Locale;
      stepNumber?: 1 | 2 | 3;
    };

    if (!body.plan || !body.clinic) {
      return NextResponse.json({ error: "Missing plan or clinic" }, { status: 400 });
    }

    const step = body.stepNumber === 2 || body.stepNumber === 3 ? body.stepNumber : 1;
    const draft = generateDraftForStep(body.plan, body.clinic, body.locale || "ka", step);
    return NextResponse.json({ draft });
  } catch (error) {
    console.error("AI draft error:", error);
    return NextResponse.json({ error: "Failed to generate draft" }, { status: 500 });
  }
}
