import { NextResponse } from "next/server";
import { readDatabase, resetDatabase, saveLocaleWorkspace } from "@/lib/store";
import { AuditLogEntry, ClinicProfile, Locale, TreatmentPlan } from "@/lib/types";

export async function GET() {
  const db = readDatabase();
  return NextResponse.json(db);
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      locale: Locale;
      clinic?: ClinicProfile;
      plans?: TreatmentPlan[];
      auditLog?: AuditLogEntry;
    };

    if (body.locale !== "ka" && body.locale !== "en") {
      return NextResponse.json({ error: "Invalid locale" }, { status: 400 });
    }

    const updated = saveLocaleWorkspace(body.locale, {
      clinic: body.clinic,
      plans: body.plans,
      auditLog: body.auditLog,
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Workspace PATCH error:", error);
    return NextResponse.json({ error: "Failed to save workspace" }, { status: 500 });
  }
}

export async function DELETE() {
  const fresh = resetDatabase();
  return NextResponse.json(fresh);
}
