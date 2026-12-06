import type { Industry, Locale, ObjectionType, TreatmentPlan } from "./types";

function detectCategory(procedure: string, industry: Industry): string {
  const p = procedure.toLowerCase();
  if (industry === "auto") {
    if (p.includes("ev") || p.includes("battery") || p.includes("ბატარ") || p.includes("tesla") || p.includes("hybrid"))
      return "ev_battery";
    if (p.includes("dsg") || p.includes("trans") || p.includes("კოლოფ") || p.includes("clutch"))
      return "transmission";
    if (p.includes("engine") || p.includes("timing") || p.includes("ძრავ") || p.includes("ცეპ"))
      return "engine";
    if (p.includes("brake") || p.includes("susp") || p.includes("მუხრუჭ") || p.includes("სავალ"))
      return "brakes";
    return "diagnostics";
  }

  if (industry === "realestate") {
    if (p.includes("off-plan") || p.includes("მშენებ")) return "offplan";
    if (p.includes("commercial") || p.includes("retail") || p.includes("კომერც")) return "commercial";
    if (p.includes("villa") || p.includes("house") || p.includes("ვილ") || p.includes("სახლ")) return "villa";
    if (p.includes("invest") || p.includes("საინვესტ")) return "investment";
    return "apartment";
  }

  // clinic
  if (p.includes("implant") || p.includes("იმპლანტ")) return "implant";
  if (p.includes("veneer") || p.includes("ვინირ")) return "veneers";
  if (p.includes("invisalign") || p.includes("aligner") || p.includes("ortho") || p.includes("ორთო") || p.includes("ელაინ") || p.includes("ბრეკეტ"))
    return "ortho";
  if (p.includes("crown") || p.includes("bridge") || p.includes("გვირგვინ") || p.includes("ცირკონ")) return "crown";
  return "aesthetic";
}

function predictObjection(amount: number, days: number, category: string): ObjectionType {
  if (amount >= 3500) return "price";
  if ((category === "implant" || category === "ev_battery" || category === "brakes") && days >= 10)
    return "fear";
  if (days >= 30) return "insurance";
  return "timing";
}

export function parseCsvTreatmentPlans(
  csvText: string,
  locale: Locale,
  defaultDoctor: string,
  industry: Industry = "clinic"
): TreatmentPlan[] {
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

  const nameIdx = findCol(["name", "patient", "client", "lead", "სახელი", "პაციენტ", "მძღოლ", "კლიენტ"], 0);
  const phoneIdx = findCol(["phone", "tel", "mobile", "ტელეფონ", "ნომერ"], 1);
  const procIdx = findCol(["procedure", "treatment", "plan", "repair", "unit", "property", "პროცედურ", "რემონტ", "ბინა", "ობიექტ"], 2);
  const amountIdx = findCol(["amount", "price", "value", "cost", "თანხა", "ფასი", "შენატან"], 3);
  const daysIdx = findCol(["days", "elapsed", "დღე"], 4);
  const doctorIdx = findCol(["doctor", "provider", "tech", "broker", "advisor", "ექიმი", "ოსტატ", "ბროკერ"], 5);

  const plans: TreatmentPlan[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = splitRow(lines[i]);
    const patientName = cols[nameIdx];
    const phone = cols[phoneIdx] || (locale === "ka" ? "+995 599 00 00 00" : "+44 7700 900000");
    const procedure = cols[procIdx] || (locale === "ka" ? "შეთავაზებული გეგმა" : "Unscheduled Plan");
    const rawAmount = (cols[amountIdx] || "1500").replace(/[^\d.]/g, "");
    const planValue = Math.max(100, Math.round(Number(rawAmount) || 1500));
    const daysSinceConsult = Math.max(1, parseInt((cols[daysIdx] || "18").replace(/[^\d]/g, ""), 10) || 18);
    const doctorName = cols[doctorIdx] || defaultDoctor;

    if (!patientName) continue;

    const category = detectCategory(procedure, industry);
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

export function getSampleCsvContent(locale: Locale, industry: Industry = "clinic"): string {
  if (industry === "auto") {
    if (locale === "ka") {
      return [
        "სახელი,ტელეფონი,რემონტი,თანხა,დღეები,ოსტატი",
        "კახა წერეთელი,+995 599 33 10 21,Tesla Model S — HV ბატარეის დიაგნოსტიკა და ბალანსი,4400,12,გიორგი მაისურაძე (EV ოსტატი)",
        "გიორგი ლომიძე,+995 577 51 82 09,Audi Q5 DSG გადაცემათა კოლოფის შეკეთება,3600,15,დავით ჩხეიძე (ტრანსმისია)",
        "სალომე ბაქრაძე,+995 591 77 40 12,BMW X5 სამუხრუჭე დისკები და სავალი ნაწილი,1850,9,ლევან ბერიძე (დიაგნოსტიკა)",
        "ბესო ხუციშვილი,+995 595 29 64 11,Toyota Prius ჰიბრიდის ელემენტების შეცვლა,2900,18,გიორგი მაისურაძე (EV ოსტატი)",
      ].join("\n");
    }
    return [
      "Name,Phone,Repair,Amount,Days,Tech",
      "Owen Carter,+44 7700 900118,Tesla Model 3 EV Battery Module Balance,4600,14,Marcus Bell (EV Specialist)",
      "Zaid Al-Mansoor,+971 50 611 4020,Porsche Cayenne Transmission Service,3900,17,Tariq Hassan (Lead Tech)",
      "Rachel Green,+44 7700 900492,Brake Rotors & Suspension Overhaul,1950,8,Alex Novak (Service Advisor)",
      "Liam O'Connor,+44 7700 900831,ADAS Camera & Radar Calibration,1350,12,Marcus Bell (EV Specialist)",
    ].join("\n");
  }

  if (industry === "realestate") {
    if (locale === "ka") {
      return [
        "სახელი,ტელეფონი,ობიექტი,თანხა,დღეები,ბროკერი",
        "მიხეილ ჯანაშვილი,+995 599 48 12 77,ვაკე პარკი — 92 კვ.მ ბინა (შენატანი),29000,19,ანა გიორგაძე (უფროსი ბროკერი)",
        "მარიკა სულაკაური,+995 577 90 31 55,ბათუმი — საინვესტიციო აპარტამენტი ზღვაზე,17500,24,ნიკა ჭანტურია (გაყიდვები)",
        "ვანო კაპანაძე,+995 591 65 20 84,საბურთალო — კომერციული ფართი 110 კვ.მ,32000,16,სოფო კვარაცხელია (VIP)",
        "ელენე ქორიძე,+995 595 81 44 03,ლისი — მშენებარე 2-ოთახიანი ბინა,21000,28,ანა გიორგაძე (უფროსი ბროკერი)",
      ].join("\n");
    }
    return [
      "Name,Phone,Property,Amount,Days,Advisor",
      "Sebastian Wells,+44 7700 900554,Canary Wharf 2BR Apartment Deposit,27000,21,Elena Rostova (Senior Broker)",
      "Noor Al-Nahyan,+971 55 402 9918,Dubai Creek Off-Plan 2BR Payment Plan,34000,18,Omar Al-Fayed (Off-Plan Lead)",
      "David Sterling,+44 7700 900709,Soho Commercial Retail Lease,29500,15,James Cole (Commercial)",
      "Isabella Rossi,+971 50 881 2340,Palm Jumeirah Serviced Residence,24500,26,Elena Rostova (Senior Broker)",
    ].join("\n");
  }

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
