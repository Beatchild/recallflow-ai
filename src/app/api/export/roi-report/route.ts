import { NextResponse } from "next/server";
import { makeWorkspaceKey } from "@/lib/industries";
import { readDatabase } from "@/lib/store";
import type { Industry, Locale } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const locale: Locale = searchParams.get("locale") === "en" ? "en" : "ka";
  const rawInd = searchParams.get("industry");
  const industry: Industry =
    rawInd === "auto" || rawInd === "realestate" ? rawInd : "clinic";

  const db = readDatabase();
  const slice = db.workspaces[makeWorkspaceKey(industry, locale)];
  const clinic = slice.clinic;
  const plans = slice.plans;

  const escapeCsv = (val: string | number) => {
    const s = String(val ?? "");
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const headers =
    locale === "ka"
      ? ["კლიენტი", "ტელეფონი", "გეგმა/ობიექტი", "სპეციალისტი", "თანხა", "სტატუსი", "დაჯავშნილი დრო", "კამპანიის ეტაპი"]
      : ["Client", "Phone", "Plan/Item", "Specialist", "Value", "Status", "Booked Slot", "Sequence Step"];

  const rows = plans.map((p) =>
    [
      p.patientName,
      p.phone,
      p.procedure,
      p.doctorName,
      `${clinic.currency}${p.planValue}`,
      p.status,
      p.bookedSlot || "-",
      `Step ${p.sequenceStep}/3`,
    ]
      .map(escapeCsv)
      .join(",")
  );

  const totalPipeline = plans.reduce((s, p) => s + p.planValue, 0);
  const totalRecovered = plans
    .filter((p) => p.status === "booked")
    .reduce((s, p) => s + p.planValue, 0);

  const summaryRows =
    locale === "ka"
      ? [
          "",
          `ბიზნესი,${escapeCsv(clinic.name)}`,
          `სულ გაჩერებული ბაზა,${clinic.currency}${totalPipeline}`,
          `დაბრუნებული შემოსავალი,${clinic.currency}${totalRecovered}`,
        ]
      : [
          "",
          `Organization,${escapeCsv(clinic.name)}`,
          `Total Dormant Pipeline,${clinic.currency}${totalPipeline}`,
          `Total Recovered Revenue,${clinic.currency}${totalRecovered}`,
        ];

  const csvContent = "\uFEFF" + [headers.join(","), ...rows, ...summaryRows].join("\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="recallflow_roi_${industry}_${locale}.csv"`,
    },
  });
}
