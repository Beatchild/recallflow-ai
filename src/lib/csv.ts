import type { Locale, ObjectionType, TreatmentPlan } from "./types";

function detectCategory(procedure: string): TreatmentPlan["category"] {
  const p = procedure.toLowerCase();
  if (p.includes("implant") || p.includes("იმპლანტ")) return "implant";
  if (p.includes("veneer") || p.includes("ვინირ")) return "veneers";
  if (p.includes("invisalign") || p.includes("aligner") || p.includes("ortho") || p.includes("ორთო") || p.includes("ელაინ") || p.includes("ბრეკეტ"))
    return "ortho";
  if (p.includes("crown") || p.includes("bridge") || p.includes("გვირგვინ") || p.includes("ცირკონ")) return "crown";
  return "aesthetic";
}

function predictObjection(amount: number, days: number, category: TreatmentPlan["category"]): ObjectionType {
  if (amount >= 3500) return "price";
  if (category === "implant" && days >= 14) return "fear";
  if (days >= 30) return "insurance";
  return "timing";
}

export function parseCsvTreatmentPlans(csvText: string, locale: Locale, defaultDoctor: string): TreatmentPlan[] {
  const lines = csvText
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const splitRow = (line: string) => {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if ((ch === "," || ch === ";") && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = splitRow(lines[0]).map((h) => h.toLowerCase());

  const findCol = (keywords: string[], fallbackIndex: number) => {
    const idx = headers.findIndex((h) => keywords.some((k) => h.includes(k)));
    return idx >= 0 ? idx : fallbackIndex;
  };

  const nameIdx = findCol(["name", "patient", "სახელი", "პაციენტ"], 0);
  const phoneIdx = findCol(["phone", "tel", "mobile", "ტელეფონ", "ნომერ"], 1);
  const procIdx = findCol(["procedure", "treatment", "plan", "პროცედურ", "მკურნალ"], 2);
  const amountIdx = findCol(["amount", "price", "value", "cost", "თანხა", "ფასი"], 3);
  const daysIdx = findCol(["days", "elapsed", "დღე"], 4);
  const doctorIdx = findCol(["doctor", "provider", "ექიმი"], 5);

  const plans: TreatmentPlan[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = splitRow(lines[i]);
    const patientName = cols[nameIdx];
    const phone = cols[phoneIdx] || (locale === "ka" ? "+995 599 00 00 00" : "+44 7700 900000");
    const procedure = cols[procIdx] || (locale === "ka" ? "სტომატოლოგიური გეგმა" : "Dental Treatment Plan");
    const rawAmount = (cols[amountIdx] || "1500").replace(/[^\d.]/g, "");
    const planValue = Math.max(100, Math.round(Number(rawAmount) || 1500));
    const daysSinceConsult = Math.max(1, parseInt((cols[daysIdx] || "18").replace(/[^\d]/g, ""), 10) || 18);
    const doctorName = cols[doctorIdx] || defaultDoctor;

    if (!patientName) continue;

    const category = detectCategory(procedure);
    const predictedObjection = predictObjection(planValue, daysSinceConsult, category);

    plans.push({
      id: `csv-${Date.now()}-${i}`,
      patientName,
      phone,
      procedure,
      category,
      planValue,
      daysSinceConsult,
      doctorName,
      status: "pending",
      predictedObjection,
      sequenceStep: 0,
      messages: [],
    });
  }

  return plans;
}

export function getSampleCsvContent(locale: Locale): string {
  if (locale === "ka") {
    return [
      "სახელი,ტელეფონი,პროცედურა,თანხა,დღეები,ექიმი",
      "თამარ მაისურაძე,+995 599 41 22 18,დენტალური იმპლანტაცია (2 ერთეული),6400,21,დრ. გიორგი ბერიძე",
      "ლევან კვარაცხელია,+995 577 83 19 04,კერამიკული ვინირები (4 კბილი),5200,34,დრ. ნინო კაპანაძე",
      "ანა ჯავახიშვილი,+995 591 20 65 33,ელაინერებით გასწორება,4800,15,დრ. ნინო კაპანაძე",
      "დავით ხარაიშვილი,+995 595 11 90 42,ცირკონის გვირგვინები,2400,29,დრ. გიორგი ბერიძე",
    ].join("\n");
  }
  return [
    "Name,Phone,Procedure,Amount,Days,Doctor",
    "Oliver Bennett,+44 7700 900412,Single Dental Implant,3800,22,Dr. Daniel Vance",
    "Sophia Al-Mansoor,+971 50 482 1190,Porcelain Veneers (6 units),8200,31,Dr. Sarah Jenkins",
    "Marcus Reid,+44 7700 900778,Invisalign Comprehensive,5400,16,Dr. Sarah Jenkins",
    "Claire Thornton,+44 7700 900219,Zirconia Crown Restoration,2100,27,Dr. Daniel Vance",
  ].join("\n");
}
