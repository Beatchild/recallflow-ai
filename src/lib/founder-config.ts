import type { Industry, Locale, PilotLead } from "./types";

const FOUNDER_CONFIG_KEY = "recallflow_founder_cfg_v1";

export interface FounderDeliveryConfig {
  whatsapp: string;
  webhookUrl: string;
}

export function normalizeWhatsappDigits(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

export function getFounderConfig(): FounderDeliveryConfig {
  try {
    const raw = localStorage.getItem(FOUNDER_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FounderDeliveryConfig>;
      return {
        whatsapp: typeof parsed.whatsapp === "string" ? parsed.whatsapp : "",
        webhookUrl: typeof parsed.webhookUrl === "string" ? parsed.webhookUrl : "",
      };
    }
  } catch {
    // ignore
  }
  return { whatsapp: "", webhookUrl: "" };
}

export function saveFounderConfig(cfg: FounderDeliveryConfig) {
  try {
    localStorage.setItem(FOUNDER_CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function buildShareablePitchUrl(
  origin: string,
  basePath: string,
  industry: Industry,
  locale: Locale,
  cfg: FounderDeliveryConfig,
  orgName?: string
): string {
  const params = new URLSearchParams();
  params.set("industry", industry);
  params.set("lang", locale);
  const digits = normalizeWhatsappDigits(cfg.whatsapp);
  if (digits.length >= 7) {
    params.set("wa", digits);
  }
  if (cfg.webhookUrl.trim().startsWith("https://")) {
    params.set("hook", cfg.webhookUrl.trim());
  }
  if (orgName && orgName.trim()) {
    params.set("org", orgName.trim());
  }
  const cleanBase = basePath.endsWith("/") ? basePath.slice(0, -1) : basePath;
  return `${origin}${cleanBase}/pitch/?${params.toString()}`;
}

export function extractWebsiteUrl(contactText: string): string | null {
  if (!contactText) return null;
  // Ignore email addresses
  const tokens = contactText.split(/[\s—|,/]+/);
  for (const token of tokens) {
    if (token.includes("@")) continue;
    const cleaned = token.replace(/^https?:\/\//i, "").replace(/[),.;]+$/, "");
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(cleaned)) {
      return `https://${cleaned}`;
    }
  }
  return null;
}

export function extractPhoneDigits(contactText: string): string | null {
  if (!contactText || contactText.includes("@")) return null;
  const match = contactText.match(/\+?\d[\d\s\-()]{7,}/);
  if (!match) return null;
  const digits = normalizeWhatsappDigits(match[0]);
  return digits.length >= 9 ? digits : null;
}

export function buildPilotWhatsappText(params: {
  locale: Locale;
  industryLabel: string;
  clinicName: string;
  contactName: string;
  phoneOrEmail: string;
  currency: string;
  monthlyDormantValue: number;
  conservativeRecoveryMonthly: number;
}): string {
  if (params.locale === "ka") {
    return [
      `RecallFlow AI — 14-დღიანი პილოტის მოთხოვნა (${params.industryLabel})`,
      `კომპანია: ${params.clinicName}`,
      `საკონტაქტო პირი: ${params.contactName}`,
      `კონტაქტი: ${params.phoneOrEmail}`,
      `გაჩერებული ბაზა/თვე: ${params.currency}${params.monthlyDormantValue.toLocaleString()}`,
      `მოსალოდნელი დაბრუნება (20%): +${params.currency}${params.conservativeRecoveryMonthly.toLocaleString()}/თვე`,
    ].join("\n");
  }
  return [
    `RecallFlow AI — 14-Day Zero-Risk Pilot Request (${params.industryLabel})`,
    `Company: ${params.clinicName}`,
    `Contact: ${params.contactName}`,
    `Phone / Email: ${params.phoneOrEmail}`,
    `Est. Dormant Pipeline/mo: ${params.currency}${params.monthlyDormantValue.toLocaleString()}`,
    `Projected Recovery (20%): +${params.currency}${params.conservativeRecoveryMonthly.toLocaleString()}/mo`,
  ].join("\n");
}

export function buildWhatsAppDirectUrl(waDigits: string, text: string): string {
  const clean = normalizeWhatsappDigits(waDigits);
  const encoded = encodeURIComponent(text);
  return clean.length >= 7
    ? `https://wa.me/${clean}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export async function forwardLeadToWebhook(
  webhookUrl: string,
  payload: Record<string, unknown>
): Promise<boolean> {
  const trimmed = webhookUrl.trim();
  if (!trimmed.startsWith("https://")) return false;
  try {
    const res = await fetch(trimmed, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export const REAL_TBILISI_PROSPECTS: Omit<PilotLead, "id" | "createdAt">[] = [
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Dadvani Center (დადვანის კლინიკა)",
    contactName: "კლინიკის მენეჯერი",
    phoneOrEmail: "+995 598 30 03 11 — dadvaniclinic.ge",
    monthlyConsults: 65,
    estimatedDormantRevenue: 130000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "M Clinic (Tbilisi Gardens)",
    contactName: "ადმინისტრაცია",
    phoneOrEmail: "+995 593 66 86 81 — mclinic.ge",
    monthlyConsults: 60,
    estimatedDormantRevenue: 120000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Enamel Clinic",
    contactName: "კლინიკის მენეჯერი",
    phoneOrEmail: "+995 599 55 76 77 — enamelsmile.com",
    monthlyConsults: 55,
    estimatedDormantRevenue: 110000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Richter's Clinic",
    contactName: "კლინიკის მენეჯერი",
    phoneOrEmail: "+995 511 11 11 42 — richters.ge",
    monthlyConsults: 50,
    estimatedDormantRevenue: 100000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Dentor / Ia Osadze Dental Clinic",
    contactName: "კლინიკის მენეჯერი",
    phoneOrEmail: "+995 571 10 11 00 — dentor.ge",
    monthlyConsults: 50,
    estimatedDormantRevenue: 95000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Noémie Aesthetic Clinic",
    contactName: "ესთეტიკის მენეჯერი",
    phoneOrEmail: "+995 500 50 55 05 — noemie.ge",
    monthlyConsults: 70,
    estimatedDormantRevenue: 85000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Silk Medical",
    contactName: "ესთეტიკის დეპარტამენტი",
    phoneOrEmail: "+995 568 60 38 68 — silkmedical.ge",
    monthlyConsults: 75,
    estimatedDormantRevenue: 115000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "auto",
    locale: "ka",
    clinicName: "EVC — Electronic Vehicles Center",
    contactName: "სერვისის მენეჯერი",
    phoneOrEmail: "+995 595 10 56 56 — evc.ge",
    monthlyConsults: 70,
    estimatedDormantRevenue: 90000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "auto",
    locale: "ka",
    clinicName: "Autospace Service",
    contactName: "სერვისის მენეჯერი",
    phoneOrEmail: "+995 571 61 66 99 — autospace.ge",
    monthlyConsults: 60,
    estimatedDormantRevenue: 84000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "auto",
    locale: "ka",
    clinicName: "Diagnostic.ge (Hybrid Center)",
    contactName: "სერვისის ხელმძღვანელი",
    phoneOrEmail: "diagnostic.ge — თბილისი (Hybrid HV)",
    monthlyConsults: 80,
    estimatedDormantRevenue: 76000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "ka",
    clinicName: "BLOX Development",
    contactName: "გაყიდვების ხელმძღვანელი",
    phoneOrEmail: "+995 591 55 77 33 — blox.ge",
    monthlyConsults: 45,
    estimatedDormantRevenue: 450000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "ka",
    clinicName: "Tetri Kvadrati (თეთრი კვადრატი)",
    contactName: "გაყიდვების მენეჯერი",
    phoneOrEmail: "+995 32 222 21 11 — w2.ge",
    monthlyConsults: 55,
    estimatedDormantRevenue: 520000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Likedent (ბათუმი)",
    contactName: "კლინიკის მენეჯერი",
    phoneOrEmail: "+995 557 01 01 55 — likedent.ge",
    monthlyConsults: 55,
    estimatedDormantRevenue: 105000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "My Dent Clinic (ბათუმი)",
    contactName: "კლინიკის მენეჯერი",
    phoneOrEmail: "+995 514 11 70 70 — mydent-ge.com",
    monthlyConsults: 45,
    estimatedDormantRevenue: 88000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Abuladze Dental Center (ბათუმი)",
    contactName: "კლინიკის მენეჯერი",
    phoneOrEmail: "+995 577 09 05 05 — abuladze.dental",
    monthlyConsults: 50,
    estimatedDormantRevenue: 95000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Your Dentist (ბათუმი)",
    contactName: "ადმინისტრაცია",
    phoneOrEmail: "+995 558 53 11 66 — yourdentist.ge",
    monthlyConsults: 45,
    estimatedDormantRevenue: 85000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "ka",
    clinicName: "NEXT Group (ბათუმი)",
    contactName: "გაყიდვების ხელმძღვანელი",
    phoneOrEmail: "+995 514 11 11 11 — nextgroup.ge",
    monthlyConsults: 65,
    estimatedDormantRevenue: 640000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "ka",
    clinicName: "Alliance Group (ბათუმი)",
    contactName: "გაყიდვების დეპარტამენტი",
    phoneOrEmail: "+995 557 22 00 00 — alliance.ge",
    monthlyConsults: 70,
    estimatedDormantRevenue: 710000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "ka",
    clinicName: "FK Development (ბათუმი)",
    contactName: "გაყიდვების მენეჯერი",
    phoneOrEmail: "+995 593 51 01 01 — fkdevelopment.ge",
    monthlyConsults: 45,
    estimatedDormantRevenue: 480000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Dens Dental Clinic (თბილისი)",
    contactName: "კლინიკის მენეჯერი",
    phoneOrEmail: "+995 599 04 73 73 — dens.ge",
    monthlyConsults: 80,
    estimatedDormantRevenue: 155000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Blits Dental — K. Kharebava (თბილისი)",
    contactName: "ადმინისტრაცია",
    phoneOrEmail: "+995 32 222 15 16 — blitsdental.com",
    monthlyConsults: 65,
    estimatedDormantRevenue: 135000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "ka",
    clinicName: "Albius Dental Center (თბილისი)",
    contactName: "კლინიკის მენეჯერი",
    phoneOrEmail: "+995 32 240 07 07 — albius.ge",
    monthlyConsults: 70,
    estimatedDormantRevenue: 140000,
    stage: "new",
    source: "outbound",
  },
];

export const REAL_GLOBAL_PROSPECTS: Omit<PilotLead, "id" | "createdAt">[] = [
  {
    industry: "clinic",
    locale: "en",
    clinicName: "Harley Street Implant Centre",
    contactName: "Practice Manager",
    phoneOrEmail: "+44 20 4553 5441 — harleystreetimplantcentre.co.uk",
    monthlyConsults: 60,
    estimatedDormantRevenue: 180000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "en",
    clinicName: "Harley Street Dental Clinic (139 Harley St)",
    contactName: "Treatment Coordinator",
    phoneOrEmail: "+44 20 7486 1059 — harleystreetdentalclinic.co.uk",
    monthlyConsults: 75,
    estimatedDormantRevenue: 210000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "en",
    clinicName: "Harley Street Smile Clinic",
    contactName: "Practice Manager",
    phoneOrEmail: "+44 20 7971 1909 — harleystreetsmileclinic.co.uk",
    monthlyConsults: 65,
    estimatedDormantRevenue: 165000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "en",
    clinicName: "76 Harley Street Prosthodontics",
    contactName: "Clinic Director",
    phoneOrEmail: "+44 20 7631 3276 — 76harleystreet.com",
    monthlyConsults: 45,
    estimatedDormantRevenue: 155000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "en",
    clinicName: "The Oliver Cosmetic Dental Clinic (Mayfair)",
    contactName: "Treatment Coordinator",
    phoneOrEmail: "+44 7552 914976 — theoliverclinic.co.uk",
    monthlyConsults: 60,
    estimatedDormantRevenue: 190000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "en",
    clinicName: "LUME Natural Aesthetics (Dubai Jumeirah)",
    contactName: "Clinic Concierge",
    phoneOrEmail: "+971 54 255 9494 — lume.clinic",
    monthlyConsults: 65,
    estimatedDormantRevenue: 185000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "en",
    clinicName: "Infinity Aesthetic & Dental Center (Dubai JLT)",
    contactName: "Patient Coordinator",
    phoneOrEmail: "+971 58 182 7011 — infinitydentalclinic.com",
    monthlyConsults: 75,
    estimatedDormantRevenue: 205000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "en",
    clinicName: "Drs. Nicolas & Asp (Dubai Marina Walk)",
    contactName: "Clinic Operations",
    phoneOrEmail: "+971 4 388 3444 — nicolasandasp.com",
    monthlyConsults: 85,
    estimatedDormantRevenue: 225000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "en",
    clinicName: "Dr Joy Dental Clinic (Dubai Marina)",
    contactName: "Clinic Operations",
    phoneOrEmail: "+971 800 37569 — drjoydentalclinic.com",
    monthlyConsults: 90,
    estimatedDormantRevenue: 240000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "en",
    clinicName: "Marina Dental Center",
    contactName: "Treatment Coordinator",
    phoneOrEmail: "+971 55 466 7705 — marinadentalclinics.com",
    monthlyConsults: 55,
    estimatedDormantRevenue: 145000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "clinic",
    locale: "en",
    clinicName: "Marina Medical Center",
    contactName: "Patient Experience Lead",
    phoneOrEmail: "mmcdubai.ae — Dubai Marina, UAE",
    monthlyConsults: 60,
    estimatedDormantRevenue: 150000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "auto",
    locale: "en",
    clinicName: "Royal Motor Experts (Tesla Dubai)",
    contactName: "Service Advisor Lead",
    phoneOrEmail: "+971 52 133 6814 — royalmotorexperts.com",
    monthlyConsults: 80,
    estimatedDormantRevenue: 140000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "auto",
    locale: "en",
    clinicName: "Luxury Auto Care Dubai (Al Quoz)",
    contactName: "Service Manager",
    phoneOrEmail: "+971 56 526 6295 — luxuryautocaredubai.com",
    monthlyConsults: 70,
    estimatedDormantRevenue: 155000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "auto",
    locale: "en",
    clinicName: "EVS UAE (Electric Vehicle Service)",
    contactName: "Service Director",
    phoneOrEmail: "+971 800 3877 — evsuae.com",
    monthlyConsults: 85,
    estimatedDormantRevenue: 160000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "auto",
    locale: "en",
    clinicName: "Royal Tech Autos",
    contactName: "Workshop Manager",
    phoneOrEmail: "royaltechautos.com — Dubai, UAE",
    monthlyConsults: 70,
    estimatedDormantRevenue: 135000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "en",
    clinicName: "Elite Property DXB",
    contactName: "Sales Director",
    phoneOrEmail: "+971 58 599 8161 — elitepropertydxb.com",
    monthlyConsults: 50,
    estimatedDormantRevenue: 625000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "en",
    clinicName: "Luxury Located Real Estate (Dubai)",
    contactName: "Managing Director",
    phoneOrEmail: "+971 58 525 7777 — luxurylocated.com",
    monthlyConsults: 55,
    estimatedDormantRevenue: 690000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "en",
    clinicName: "Rosenheim Luxury Properties",
    contactName: "Managing Partner",
    phoneOrEmail: "rosenheimluxury.com — Dubai Marina, UAE",
    monthlyConsults: 45,
    estimatedDormantRevenue: 580000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "en",
    clinicName: "Allsopp & Allsopp (Dubai)",
    contactName: "Head of Private Office",
    phoneOrEmail: "+971 4 429 4444 — allsoppandallsopp.com",
    monthlyConsults: 95,
    estimatedDormantRevenue: 1100000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "en",
    clinicName: "haus & haus (Dubai)",
    contactName: "Sales Operations Lead",
    phoneOrEmail: "+971 4 302 5800 — hausandhaus.com",
    monthlyConsults: 85,
    estimatedDormantRevenue: 980000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "en",
    clinicName: "fäm Properties (Dubai)",
    contactName: "CRM & Sales Director",
    phoneOrEmail: "+971 4 369 1700 — famproperties.com",
    monthlyConsults: 90,
    estimatedDormantRevenue: 1050000,
    stage: "new",
    source: "outbound",
  },
  {
    industry: "realestate",
    locale: "en",
    clinicName: "Driven Properties (Dubai)",
    contactName: "Luxury Advisory Lead",
    phoneOrEmail: "+971 4 429 7040 — drivenproperties.com",
    monthlyConsults: 80,
    estimatedDormantRevenue: 940000,
    stage: "new",
    source: "outbound",
  },
];
