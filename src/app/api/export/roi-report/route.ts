import { NextResponse } from "next/server";
import { readDatabase } from "@/lib/store";
import { Locale } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const locale: Locale = searchParams.get("locale") === "en" ? "en" : "ka";
  const db = readDatabase();
  const clinic = db.clinics[locale];
  const plans = db.plans[locale];

  const escapeCsv = (val: string | number) => {
    const s = String(val ?? "");
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const headers =
    locale === "ka"
      ? ["პაციენტი", "ტელეფონი", "პროცედურა", "ექიმი", "თანხა", "სტატუსი", "დაჯავშნილი დრო", "კამპანიის ეტაპი"]
      : ["Patient", "Phone", "Procedure", "Doctor", "Plan Value", "Status", "Booked Slot", "Sequence Step"];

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
          `კლინიკა,${escapeCsv(clinic.name)}`,
          `სულ გაჩერებული ბაზა,${clinic.currency}${totalPipeline}`,
          `დაბრუნებული შემოსავალი,${clinic.currency}${totalRecovered}`,
        ]
      : [
          "",
          `Clinic,${escapeCsv(clinic.name)}`,
          `Total Dormant Pipeline,${clinic.currency}${totalPipeline}`,
          `Total Recovered Revenue,${clinic.currency}${totalRecovered}`,
        ];

  const csvContent = "\uFEFF" + [headers.join(","), ...rows, ...summaryRows].join("\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="recallflow_roi_report_${locale}.csv"`,
    },
  });
}
