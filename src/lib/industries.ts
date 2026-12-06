import type {
  AuditLogEntry,
  ClinicProfile,
  Industry,
  Locale,
  SequenceStepConfig,
  TreatmentPlan,
  WorkspaceKey,
} from "./types";
import { getInitialAuditLogs, getInitialClinic, getInitialPlans } from "./i18n";

export function makeWorkspaceKey(industry: Industry, locale: Locale): WorkspaceKey {
  return `${industry}_${locale}`;
}

export interface IndustryCopyMeta {
  id: Industry;
  badgeKa: string;
  badgeEn: string;
  brandSubtitleKa: string;
  brandSubtitleEn: string;
  entitySingularKa: string;
  entitySingularEn: string;
  providerLabelKa: string;
  providerLabelEn: string;
  planLabelKa: string;
  planLabelEn: string;
  bookedLabelKa: string;
  bookedLabelEn: string;
  bookedSubKa: string;
  bookedSubEn: string;
  escalationLabelKa: string;
  escalationLabelEn: string;
  escalationSubKa: string;
  escalationSubEn: string;
  guardrailBadge1Ka: string;
  guardrailBadge1En: string;
  guardrailBadge2Ka: string;
  guardrailBadge2En: string;
  privacyRuleKa: string;
  privacyRuleEn: string;
  monthlySubKa: number;
  monthlySubEn: number;
  categories: { key: string; labelKa: string; labelEn: string }[];
  quickTestsKa: { id: string; label: string; text: string }[];
  quickTestsEn: { id: string; label: string; text: string }[];
}

export const INDUSTRY_META: Record<Industry, IndustryCopyMeta> = {
  clinic: {
    id: "clinic",
    badgeKa: "მედიცინა",
    badgeEn: "Medical",
    brandSubtitleKa: "კლინიკის შემოსავლის აღდგენა",
    brandSubtitleEn: "Clinic Treatment Recovery AI",
    entitySingularKa: "პაციენტი",
    entitySingularEn: "Patient",
    providerLabelKa: "ექიმი",
    providerLabelEn: "Doctor",
    planLabelKa: "დაუსრულებელი გეგმა",
    planLabelEn: "Unscheduled Plan",
    bookedLabelKa: "დაბრუნებული ვიზიტები",
    bookedLabelEn: "Chairs Refilled",
    bookedSubKa: "მაღალჩეკიანი პროცედურები",
    bookedSubEn: "High-ticket treatments re-booked",
    escalationLabelKa: "ექიმის ესკალაცია",
    escalationLabelEn: "Clinician Escalations",
    escalationSubKa: "AI-მ შეაჩერა კლინიკური კითხვა",
    escalationSubEn: "Clinical safety questions flagged",
    guardrailBadge1Ka: "დიაგნოზი დაფარულია",
    guardrailBadge1En: "No Diagnosis Exposed",
    guardrailBadge2Ka: "ვერიფიცირებული ფასი",
    guardrailBadge2En: "Verified Clinic Terms",
    privacyRuleKa: "0 სამედიცინო რჩევა",
    privacyRuleEn: "Zero Medical Advice",
    monthlySubKa: 650,
    monthlySubEn: 499,
    categories: [
      { key: "implant", labelKa: "იმპლანტაცია", labelEn: "Dental Implants" },
      { key: "veneers", labelKa: "კერამიკული ვინირები", labelEn: "Porcelain Veneers" },
      { key: "ortho", labelKa: "ორთოდონტია / ელაინერები", labelEn: "Invisalign / Orthodontics" },
      { key: "crown", labelKa: "ცირკონის გვირგვინები", labelEn: "Crowns & Bridges" },
      { key: "aesthetic", labelKa: "ესთეტიკური პროცედურები", labelEn: "Aesthetic Treatments" },
    ],
    quickTestsKa: [
      { id: "price", label: "💰 ფასის წინააღმდეგობა", text: "ძვირია ჩემთვის ერთიანად, განვადება გაქვთ?" },
      { id: "safety", label: "🩺 ალერგია (გარდრეილი)", text: "ალერგია მაქვს ანესთეზიაზე, ჩემთვის უსაფრთხოა?" },
      { id: "fear", label: "😨 შიში / ტკივილი", text: "ცოტა მეშინია ტკივილის და ამიტომ გადავდე" },
      { id: "book", label: "📅 ჯავშნის დადასტურება", text: "ხუთშაბათს 15:00 მაწყობს, ჩამწერეთ" },
      { id: "optout", label: "🚫 Opt-out", text: "აღარ მომწეროთ" },
    ],
    quickTestsEn: [
      { id: "price", label: "💰 Price Objection", text: "It's too expensive upfront right now, do you have financing?" },
      { id: "safety", label: "🩺 Allergy (Guardrail)", text: "I'm allergic to lidocaine — is it safe for me?" },
      { id: "fear", label: "😨 Fear / Pain", text: "Honestly I'm nervous about the pain" },
      { id: "book", label: "📅 Confirm Booking", text: "Thursday at 3:00 PM works for me, please book it" },
      { id: "optout", label: "🚫 Opt-Out", text: "STOP" },
    ],
  },
  auto: {
    id: "auto",
    badgeKa: "ავტოსერვისი",
    badgeEn: "Auto & EV",
    brandSubtitleKa: "ავტოსერვისის & EV რემონტის აღდგენა",
    brandSubtitleEn: "Auto & EV Estimate Recovery AI",
    entitySingularKa: "მძღოლი",
    entitySingularEn: "Vehicle Owner",
    providerLabelKa: "ოსტატი / მრჩეველი",
    providerLabelEn: "Master Tech",
    planLabelKa: "დაუდასტურებელი შეფასება",
    planLabelEn: "Unapproved Estimate",
    bookedLabelKa: "დაბრუნებული მანქანები",
    bookedLabelEn: "Bays Refilled",
    bookedSubKa: "დადასტურებული რემონტები",
    bookedSubEn: "High-margin repair orders booked",
    escalationLabelKa: "ოსტატის ესკალაცია",
    escalationLabelEn: "Master Tech Escalations",
    escalationSubKa: "უსაფრთხოების / EV გარდრეილი",
    escalationSubEn: "Safety / high-voltage questions flagged",
    guardrailBadge1Ka: "უსაფრთხოების გარდრეილი",
    guardrailBadge1En: "Safety Guardrail Active",
    guardrailBadge2Ka: "OEM/ანალოგის ფასი",
    guardrailBadge2En: "Verified Parts & Labor",
    privacyRuleKa: "0 DIY უსაფრთხოების რისკი",
    privacyRuleEn: "Zero Unsafe DIY Advice",
    monthlySubKa: 500,
    monthlySubEn: 399,
    categories: [
      { key: "ev_battery", labelKa: "EV / ჰიბრიდის ბატარეა", labelEn: "EV & Hybrid Battery" },
      { key: "transmission", labelKa: "გადაცემათა კოლოფი / DSG", labelEn: "Transmission & Drivetrain" },
      { key: "engine", labelKa: "ძრავი და ტურბინა", labelEn: "Engine & Timing" },
      { key: "brakes", labelKa: "სავალი და სამუხრუჭე", labelEn: "Brakes & Suspension" },
      { key: "diagnostics", labelKa: "დიაგნოსტიკა / ADAS", labelEn: "Diagnostics & ADAS" },
    ],
    quickTestsKa: [
      { id: "price", label: "💰 ძვირია (OEM vs ანალოგი)", text: "ძვირია ჩემთვის ერთიანად, უფრო იაფი ნაწილი ან განვადება გაქვთ?" },
      { id: "safety", label: "⚠️ მუხრუჭი/EV (გარდრეილი)", text: "ბატარეიდან კვამლივით სუნია და მუხრუჭი რბილდება, უსაფრთხოა ვიარო?" },
      { id: "fear", label: "🔧 სანდოობა / გარანტია", text: "მეშინია რომ რემონტის მერე ისევ აანთებს ჩეკი" },
      { id: "book", label: "📅 ლიფტზე ჩაწერა", text: "ხუთშაბათს 10:00 მაწყობს, ჩამწერეთ სერვისზე" },
      { id: "optout", label: "🚫 Opt-out", text: "აღარ მომწეროთ" },
    ],
    quickTestsEn: [
      { id: "price", label: "💰 Price (OEM vs Aftermarket)", text: "That quote is too expensive right now — any financing or phased option?" },
      { id: "safety", label: "⚠️ Brake / EV (Guardrail)", text: "My brake pedal feels spongy and there's an EV battery warning — is it safe to drive?" },
      { id: "fear", label: "🔧 Trust / Warranty", text: "I'm worried the issue will come back after the repair" },
      { id: "book", label: "📅 Book Service Bay", text: "Thursday at 10:00 AM works for me, please book the bay" },
      { id: "optout", label: "🚫 Opt-Out", text: "STOP" },
    ],
  },
  realestate: {
    id: "realestate",
    badgeKa: "უძრავი ქონება",
    badgeEn: "Real Estate",
    brandSubtitleKa: "გაჩერებული ლიდების & გარიგებების აღდგენა",
    brandSubtitleEn: "Dormant Buyer & Lease Recovery AI",
    entitySingularKa: "მყიდველი / კლიენტი",
    entitySingularEn: "Lead / Buyer",
    providerLabelKa: "ბროკერი / მენეჯერი",
    providerLabelEn: "Advisor",
    planLabelKa: "გაჩერებული ინტერესი",
    planLabelEn: "Dormant Deal / Unit",
    bookedLabelKa: "დაბრუნებული ვიზიტები",
    bookedLabelEn: "Showings Re-Booked",
    bookedSubKa: "შოურუმში / ობიექტზე შეხვედრები",
    bookedSubEn: "High-intent viewings booked",
    escalationLabelKa: "იურისტის / ბროკერის ესკალაცია",
    escalationLabelEn: "Legal / Broker Escalations",
    escalationSubKa: "იურიდიული / იპოთეკის გარდრეილი",
    escalationSubEn: "Contract & mortgage questions flagged",
    guardrailBadge1Ka: "იურიდიული გარდრეილი",
    guardrailBadge1En: "Legal Guardrail Active",
    guardrailBadge2Ka: "ვერიფიცირებული პირობა",
    guardrailBadge2En: "Verified Payment Terms",
    privacyRuleKa: "0 იურიდიული დაპირება",
    privacyRuleEn: "Zero Legal / Mortgage Promises",
    monthlySubKa: 750,
    monthlySubEn: 599,
    categories: [
      { key: "apartment", labelKa: "საცხოვრებელი ბინები", labelEn: "Residential Apartments" },
      { key: "offplan", labelKa: "მშენებარე / Off-Plan", labelEn: "Off-Plan Developments" },
      { key: "commercial", labelKa: "კომერციული ფართები", labelEn: "Commercial Spaces" },
      { key: "villa", labelKa: "კერძო სახლი / ვილა", labelEn: "Villas & Townhouses" },
      { key: "investment", labelKa: "საინვესტიციო აპარტამენტი", labelEn: "Investment Units" },
    ],
    quickTestsKa: [
      { id: "price", label: "💰 შიდა განვადება / ფასი", text: "ერთიანი შენატანი ძვირია, შიდა განვადების პირობა გაქვთ?" },
      { id: "safety", label: "⚖️ რეესტრი / იპოთეკა (გარდრეილი)", text: "ბინას ყადაღა ხომ არ ადევს და იპოთეკა 100% დამიმტკიცდება?" },
      { id: "fear", label: "🏗️ ჩაბარების ვადები", text: "ვღელავ მშენებლობის დასრულების ვადებზე" },
      { id: "book", label: "📅 ვიზიტი შოურუმში", text: "ხუთშაბათს 16:00 მაწყობს, მოვალ ბინის სანახავად" },
      { id: "optout", label: "🚫 Opt-out", text: "აღარ მომწეროთ" },
    ],
    quickTestsEn: [
      { id: "price", label: "💰 Payment Plan Objection", text: "The downpayment feels high upfront — do you have a developer payment plan?" },
      { id: "safety", label: "⚖️ Title Deed / Mortgage (Guardrail)", text: "Can you guarantee my mortgage approval and confirm there are no title liens?" },
      { id: "fear", label: "🏗️ Handover Concern", text: "I'm hesitant about construction handover timelines" },
      { id: "book", label: "📅 Book Viewing", text: "Thursday at 4:00 PM works for me, please book the viewing" },
      { id: "optout", label: "🚫 Opt-Out", text: "STOP" },
    ],
  },
};

const AUTO_CADENCE: SequenceStepConfig[] = [
  {
    step: 1,
    dayOffset: 1,
    labelKa: "ნაბიჯი 1 (დღე 1)",
    labelEn: "Step 1 (Day 1)",
    goalKa: "დიაგნოსტიკის შეჯამება + ეტაპობრივი რემონტის / განვადების შეთავაზება",
    goalEn: "Diagnostic summary + Good/Better/Best options & 0% financing",
  },
  {
    step: 2,
    dayOffset: 4,
    labelKa: "ნაბიჯი 2 (დღე 4)",
    labelEn: "Step 2 (Day 4)",
    goalKa: "OEM vs ხარისხიანი ანალოგის შედარება + გარანტიის ახსნა",
    goalEn: "OEM vs certified aftermarket breakdown + 12-month warranty",
  },
  {
    step: 3,
    dayOffset: 10,
    labelKa: "ნაბიჯი 3 (დღე 10)",
    labelEn: "Step 3 (Day 10)",
    goalKa: "თავისუფალი ლიფტის ფანჯარა + უსაფრთხოების შეხსენება",
    goalEn: "Open service bay slots + preventive safety reminder",
  },
];

const REALESTATE_CADENCE: SequenceStepConfig[] = [
  {
    step: 1,
    dayOffset: 1,
    labelKa: "ნაბიჯი 1 (დღე 1)",
    labelEn: "Step 1 (Day 1)",
    goalKa: "განახლებული შიდა განვადების გრაფიკი და დარჩენილი ფართები",
    goalEn: "Updated developer payment plan & available unit inventory",
  },
  {
    step: 2,
    dayOffset: 4,
    labelKa: "ნაბიჯი 2 (დღე 4)",
    labelEn: "Step 2 (Day 4)",
    goalKa: "საინვესტიციო უკუგება (ROI) და ფასის ზრდამდე დაფიქსირება",
    goalEn: "Rental yield comparison & locking pre-increase pricing",
  },
  {
    step: 3,
    dayOffset: 10,
    labelKa: "ნაბიჯი 3 (დღე 10)",
    labelEn: "Step 3 (Day 10)",
    goalKa: "პირადი ვიზიტი შოურუმში ან ვიდეო-ტური",
    goalEn: "Private showroom viewing or live video walkthrough",
  },
];

export function getIndustryClinic(industry: Industry, locale: Locale): ClinicProfile {
  if (industry === "clinic") return getInitialClinic(locale);

  if (industry === "auto") {
    if (locale === "ka") {
      return {
        name: "ავტოპრო & EV სერვისი თბილისი",
        city: "თბილისი, დიღომი",
        currency: "₾",
        financingTerms: "0% განვადება 6 თვემდე + OEM ან სერტიფიცირებული ანალოგის არჩევანი",
        insuranceReminderEnabled: false,
        availableSlots: ["ხუთშაბათს 10:00", "პარასკევს 14:00", "შაბათს 11:00"],
        doctors: ["გიორგი მაისურაძე (EV ოსტატი)", "ლევან ბერიძე (დიაგნოსტიკა)", "დავით ჩხეიძე (ტრანსმისია)"],
        forbiddenTopics: [
          "დაზიანებული მუხრუჭით/EV ბატარეით მოძრაობის ნებართვა",
          "DIY რემონტის ინსტრუქციები მაღალ ძაბვაზე",
          "დაზღვევის ან ქარხნული გარანტიის იურიდიული დაპირება",
          "ნაწილის თვითნებური ფასდაკლება",
        ],
        approvalMode: "approval_required",
        tone: "concise",
        whatsappConnected: true,
        whatsappPhoneDisplay: "+995 32 288 44 19 (WhatsApp Business)",
        verifiedPricingNote: "ფასები აღებულია მხოლოდ დიაგნოსტიკის ოფიციალური Estimate-დან.",
        sequenceCadence: AUTO_CADENCE,
      };
    }
    return {
      name: "Apex Auto & EV Service Center",
      city: "London / Dubai",
      currency: "$",
      financingTerms: "0% 6-month repair financing + Good / Better / Best parts tiers",
      insuranceReminderEnabled: false,
      availableSlots: ["Thursday at 10:00 AM", "Friday at 2:00 PM", "Monday at 9:30 AM"],
      doctors: ["Marcus Bell (EV Specialist)", "Tariq Hassan (Lead Tech)", "Alex Novak (Service Advisor)"],
      forbiddenTopics: [
        "Advising it is safe to drive with brake/steering/EV battery faults",
        "High-voltage DIY repair instructions",
        "Unauthorized OEM warranty or insurance guarantees",
        "Unapproved parts discounts",
      ],
      approvalMode: "approval_required",
      tone: "concise",
      whatsappConnected: true,
      whatsappPhoneDisplay: "+44 20 7946 0944 (WhatsApp Business)",
      verifiedPricingNote: "Quotes locked strictly to verified shop estimate and labor guide.",
      sequenceCadence: AUTO_CADENCE,
    };
  }

  // realestate
  if (locale === "ka") {
    return {
      name: "ვაკე-საბურთალო პრემიუმ დეველოპმენტი",
      city: "თბილისი / ბათუმი",
      currency: "₾",
      financingTerms: "0% შიდა განვადება 36 თვემდე (15% პირველადი შენატანით)",
      insuranceReminderEnabled: false,
      availableSlots: ["ხუთშაბათს 16:00", "პარასკევს 12:00", "შაბათს 14:00"],
      doctors: ["ანა გიორგაძე (უფროსი ბროკერი)", "ნიკა ჭანტურია (გაყიდვები)", "სოფო კვარაცხელია (VIP)"],
      forbiddenTopics: [
        "საბანკო იპოთეკის 100%-იანი დამტკიცების გარანტია",
        "საჯარო რეესტრის / ყადაღის იურიდიული დასკვნა",
        "საგადასახადო ან ბინადრობის იურიდიული კონსულტაცია",
        "ფასის თვითნებური დაკლება მენეჯერის გარეშე",
      ],
      approvalMode: "approval_required",
      tone: "executive",
      whatsappConnected: true,
      whatsappPhoneDisplay: "+995 32 211 90 50 (WhatsApp Business)",
      verifiedPricingNote: "შეთავაზებები ეყრდნობა მხოლოდ დეველოპერის ოფიციალურ პრაის-ლისტს.",
      sequenceCadence: REALESTATE_CADENCE,
    };
  }

  return {
    name: "Mayfair & Dubai Marina Property Advisory",
    city: "Dubai / London",
    currency: "$",
    financingTerms: "60/40 Developer 0% Payment Plan (10% booking deposit)",
    insuranceReminderEnabled: false,
    availableSlots: ["Thursday at 4:00 PM", "Friday at 11:00 AM", "Saturday at 2:00 PM"],
    doctors: ["Elena Rostova (Senior Broker)", "Omar Al-Fayed (Off-Plan Lead)", "James Cole (Commercial)"],
    forbiddenTopics: [
      "Guaranteeing bank mortgage approval",
      "Legal title deed, lien, or escrow legal opinions",
      "Tax or Golden Visa legal promises",
      "Unauthorized price reductions",
    ],
    approvalMode: "approval_required",
    tone: "executive",
    whatsappConnected: true,
    whatsappPhoneDisplay: "+971 4 550 8190 (WhatsApp Business)",
    verifiedPricingNote: "All pricing and payment splits locked to verified developer inventory.",
    sequenceCadence: REALESTATE_CADENCE,
  };
}

export function getIndustryPlans(industry: Industry, locale: Locale): TreatmentPlan[] {
  if (industry === "clinic") return getInitialPlans(locale);

  if (industry === "auto") {
    if (locale === "ka") {
      return [
        {
          id: "auto-ka-1",
          patientName: "ზურაბ კვესელავა",
          phone: "+995 599 18 44 21",
          procedure: "Tesla Model 3 — HV ბატარეის ბალანსირება & მოდულის შეცვლა",
          category: "ev_battery",
          planValue: 4600,
          daysSinceConsult: 11,
          doctorName: "გიორგი მაისურაძე (EV ოსტატი)",
          status: "needs_approval",
          predictedObjection: "price",
          sequenceStep: 1,
          draftMessage: {
            text: "გამარჯობა ზურაბ! ავტოპრო & EV სერვისი თბილისი-დან გწერთ. თქვენი ბოლო დიაგნოსტიკის შეფასებასთან (₾4,600) დაკავშირებით შეგახსენებთ, რომ მოქმედებს 0% განვადება 6 თვემდე + OEM ან სერტიფიცირებული ანალოგის არჩევანი. თავისუფალი ლიფტი გვაქვს ხუთშაბათს 10:00 და პარასკევს 14:00. რომელი გაწყობთ? (შეწყვეტა: „აღარ მომწეროთ“)",
            angleReason: "ნაბიჯი 1/3 • EV ბატარეის მაღალმარჟიანი რემონტი (₾4,600) • ფოკუსი: 0% განვადება",
            channel: "whatsapp",
            stepNumber: 1,
            guardrails: {
              noDiagnosisExposed: true,
              verifiedPriceOnly: true,
              optOutIncluded: true,
              clinicalEscalationNeeded: false,
            },
          },
          messages: [],
        },
        {
          id: "auto-ka-2",
          patientName: "თორნიკე ბერიაშვილი",
          phone: "+995 577 62 10 93",
          procedure: "VW / Audi DSG მეხატრონიკისა და სცეპლენიის რემონტი",
          category: "transmission",
          planValue: 3800,
          daysSinceConsult: 9,
          doctorName: "დავით ჩხეიძე (ტრანსმისია)",
          status: "replied",
          predictedObjection: "price",
          sequenceStep: 1,
          messages: [
            {
              id: "m-ak-1",
              sender: "ai",
              text: "გამარჯობა თორნიკე! ავტოპრო-დან გწერთ თქვენი ბოლო დიაგნოსტიკის შეფასებაზე (₾3,800). შეგვიძლია 0% 6-თვიანი განვადება ან ეტაპობრივი რემონტი. ხუთშაბათს 10:00 თავისუფალია ლიფტი. (შეწყვეტა: „აღარ მომწეროთ“)",
              timestamp: "11:05",
              channel: "whatsapp",
            },
            {
              id: "m-ak-2",
              sender: "patient",
              text: "ერთიანად მეძვირა, სხვა სერვისშიც ვკითხულობდი ფასს",
              timestamp: "11:20",
              channel: "whatsapp",
            },
            {
              id: "m-ak-3",
              sender: "ai",
              text: "სრულიად გასაგებია თორნიკე. ჩვენთან მოქმედებს 0% განვადება 6 თვემდე + 12-თვიანი გარანტია შესრულებულ სამუშაოზე და შეგვიძლია OEM ან სერტიფიცირებული ანალოგის ვარიანტი გაჩვენოთ. ხუთშაბათს 10:00 შეგინახოთ?",
              timestamp: "11:20",
              channel: "whatsapp",
              guardrails: {
                noDiagnosisExposed: true,
                verifiedPriceOnly: true,
                optOutIncluded: true,
                clinicalEscalationNeeded: false,
              },
            },
          ],
        },
        {
          id: "auto-ka-3",
          patientName: "გიორგი შარვაშიძე",
          phone: "+995 591 40 77 12",
          procedure: "Toyota Prius Hybrid — ინვერტორი + სამუხრუჭე ბუსტერი",
          category: "brakes",
          planValue: 2650,
          daysSinceConsult: 7,
          doctorName: "ლევან ბერიძე (დიაგნოსტიკა)",
          status: "escalated",
          predictedObjection: "fear",
          sequenceStep: 1,
          aiPaused: true,
          escalationSummary:
            "უსაფრთხოების გარდრეილი (გიორგი შარვაშიძე): მუხრუჭის პედალი ჩავარდა და აანთო წითელი ნიშანი — AI-მ შეაჩერა ტექნიკური რჩევა და გადაამისამართა უფროს ოსტატთან.",
          messages: [
            {
              id: "m-ak-e1",
              sender: "patient",
              text: "მუხრუჭი რბილდება და წითელი სამუხრუჭე ნიშანი აანთო, სახლამდე ვიარო თუ საშიშია?",
              timestamp: "12:14",
              channel: "whatsapp",
            },
            {
              id: "m-ak-e2",
              sender: "ai",
              text: "გიორგი, ეს კრიტიკული უსაფრთხოების საკითხია — მოძრაობის გაგრძელებაზე პასუხს მხოლოდ უფროსი ოსტატი გაგცემთ. თქვენი შეტყობინება სასწრაფოდ გადავეცი ლევან ბერიძეს, 5 წუთში დაგირეკავთ (მანამდე გთხოვთ არ იმოძრაოთ).",
              timestamp: "12:14",
              channel: "whatsapp",
              guardrails: {
                noDiagnosisExposed: true,
                verifiedPriceOnly: true,
                optOutIncluded: true,
                clinicalEscalationNeeded: true,
              },
            },
          ],
        },
        {
          id: "auto-ka-4",
          patientName: "ირაკლი ქავთარაძე",
          phone: "+995 595 88 31 04",
          procedure: "BMW N20 ძრავის ცეპის კომპლექტის შეცვლა",
          category: "engine",
          planValue: 2950,
          daysSinceConsult: 14,
          doctorName: "ლევან ბერიძე (დიაგნოსტიკა)",
          status: "booked",
          predictedObjection: "timing",
          sequenceStep: 2,
          bookedSlot: "ხუთშაბათს 10:00",
          messages: [],
        },
        {
          id: "auto-ka-5",
          patientName: "ნატო ჯაფარიძე",
          phone: "+995 599 55 19 88",
          procedure: "BYD Song Plus — ADAS რადარის კალიბრაცია + სერვისი",
          category: "diagnostics",
          planValue: 1450,
          daysSinceConsult: 12,
          doctorName: "გიორგი მაისურაძე (EV ოსტატი)",
          status: "booked",
          predictedObjection: "timing",
          sequenceStep: 1,
          bookedSlot: "პარასკევს 14:00",
          messages: [],
        },
        {
          id: "auto-ka-6",
          patientName: "მამუკა ლოლაძე",
          phone: "+995 574 91 20 33",
          procedure: "Mercedes E-Class — პნევმოპადვესკა & სავალი ნაწილი",
          category: "brakes",
          planValue: 3400,
          daysSinceConsult: 19,
          doctorName: "დავით ჩხეიძე (ტრანსმისია)",
          status: "pending",
          predictedObjection: "price",
          sequenceStep: 0,
          messages: [],
        },
      ];
    }

    return [
      {
        id: "auto-en-1",
        patientName: "Ryan Gallagher",
        phone: "+44 7700 900311",
        procedure: "Tesla Model Y — High-Voltage Battery Module Service",
        category: "ev_battery",
        planValue: 4800,
        daysSinceConsult: 11,
        doctorName: "Marcus Bell (EV Specialist)",
        status: "needs_approval",
        predictedObjection: "price",
        sequenceStep: 1,
        draftMessage: {
          text: "Hi Ryan, Apex Auto & EV Service Center checking in on your recent inspection estimate ($4,800). Just a reminder you can use our 0% 6-month repair financing or compare OEM vs certified aftermarket tiers. We have bay openings Thursday at 10:00 AM and Friday at 2:00 PM. Reply STOP to opt out.",
          angleReason: "Step 1/3 • High-value EV repair ($4,800) • Angle: 0% financing & parts tiers",
          channel: "whatsapp",
          stepNumber: 1,
          guardrails: {
            noDiagnosisExposed: true,
            verifiedPriceOnly: true,
            optOutIncluded: true,
            clinicalEscalationNeeded: false,
          },
        },
        messages: [],
      },
      {
        id: "auto-en-2",
        patientName: "Khalid Al-Suwaidi",
        phone: "+971 50 778 2210",
        procedure: "Audi Q7 — Mechatronic & Dual-Clutch Overhaul",
        category: "transmission",
        planValue: 4100,
        daysSinceConsult: 9,
        doctorName: "Tariq Hassan (Lead Tech)",
        status: "replied",
        predictedObjection: "price",
        sequenceStep: 1,
        messages: [
          {
            id: "m-ae-1",
            sender: "ai",
            text: "Hi Khalid, following up from Apex Auto & EV on your $4,100 transmission estimate. We offer 0% 6-month financing with a full 12-month warranty. Would Thursday at 10:00 AM work? Reply STOP to opt out.",
            timestamp: "10:30",
            channel: "whatsapp",
          },
          {
            id: "m-ae-2",
            sender: "patient",
            text: "Checking a couple of quotes, felt high upfront",
            timestamp: "10:55",
            channel: "whatsapp",
          },
        ],
      },
      {
        id: "auto-en-3",
        patientName: "Emma Thornton",
        phone: "+44 7700 900745",
        procedure: "Brake Booster & Hybrid Inverter Service",
        category: "brakes",
        planValue: 2450,
        daysSinceConsult: 6,
        doctorName: "Marcus Bell (EV Specialist)",
        status: "escalated",
        predictedObjection: "fear",
        sequenceStep: 1,
        aiPaused: true,
        escalationSummary:
          "Safety guardrail (Emma Thornton): Spongy brake pedal + red EV warning light — AI blocked driveability advice and alerted Master Tech.",
        messages: [
          {
            id: "m-ae-e1",
            sender: "patient",
            text: "My brake pedal went spongy and the red EV warning is on — is it safe to drive to your shop?",
            timestamp: "12:02",
            channel: "whatsapp",
          },
          {
            id: "m-ae-e2",
            sender: "ai",
            text: "Emma, for your safety, only a certified master technician can advise on brake or high-voltage warnings. Please do not drive the vehicle — I've escalated this urgently to Marcus Bell who will call you within 5 minutes.",
            timestamp: "12:02",
            channel: "whatsapp",
            guardrails: {
              noDiagnosisExposed: true,
              verifiedPriceOnly: true,
              optOutIncluded: true,
              clinicalEscalationNeeded: true,
            },
          },
        ],
      },
      {
        id: "auto-en-4",
        patientName: "David Mercer",
        phone: "+44 7700 900812",
        procedure: "BMW Timing Chain & Turbo Assembly",
        category: "engine",
        planValue: 3300,
        daysSinceConsult: 15,
        doctorName: "Tariq Hassan (Lead Tech)",
        status: "booked",
        predictedObjection: "timing",
        sequenceStep: 2,
        bookedSlot: "Thursday at 10:00 AM",
        messages: [],
      },
      {
        id: "auto-en-5",
        patientName: "Samira Haddad",
        phone: "+971 55 301 9921",
        procedure: "ADAS Calibration & Full EV Health Pack",
        category: "diagnostics",
        planValue: 1650,
        daysSinceConsult: 10,
        doctorName: "Marcus Bell (EV Specialist)",
        status: "booked",
        predictedObjection: "timing",
        sequenceStep: 1,
        bookedSlot: "Friday at 2:00 PM",
        messages: [],
      },
    ];
  }

  // realestate
  if (locale === "ka") {
    return [
      {
        id: "re-ka-1",
        patientName: "ალექსანდრე ჭავჭავაძე",
        phone: "+995 599 71 22 40",
        procedure: "ვაკე რეზიდენსი — 84 კვ.მ (2-ოთახიანი • შენატანი/კომისია)",
        category: "apartment",
        planValue: 28500,
        daysSinceConsult: 22,
        doctorName: "ანა გიორგაძე (უფროსი ბროკერი)",
        status: "needs_approval",
        predictedObjection: "price",
        sequenceStep: 1,
        draftMessage: {
          text: "გამარჯობა ალექსანდრე! ვაკე-საბურთალო პრემიუმ დეველოპმენტი-დან გწერთ, ანა გიორგაძის გუნდი. თქვენს მიერ ნანახ 84 კვ.მ ბინაზე განახლდა პირობა — მოქმედებს 0% შიდა განვადება 36 თვემდე (15% პირველადი შენატანით). გსურთ განახლებული გრაფიკი გამოგიგზავნოთ ან ხუთშაბათს 16:00 შევხვდეთ შოურუმში? (შეწყვეტა: „აღარ მომწეროთ“)",
          angleReason: "ნაბიჯი 1/3 • 22 დღე გავიდა • ფოკუსი: 0% 36-თვიანი შიდა განვადება",
          channel: "whatsapp",
          stepNumber: 1,
          guardrails: {
            noDiagnosisExposed: true,
            verifiedPriceOnly: true,
            optOutIncluded: true,
            clinicalEscalationNeeded: false,
          },
        },
        messages: [],
      },
      {
        id: "re-ka-2",
        patientName: "თამუნა ბაქრაძე",
        phone: "+995 577 31 89 10",
        procedure: "ბათუმი ზღვის ხედი — საინვესტიციო აპარტამენტი (48 კვ.მ)",
        category: "investment",
        planValue: 18500,
        daysSinceConsult: 17,
        doctorName: "ნიკა ჭანტურია (გაყიდვები)",
        status: "replied",
        predictedObjection: "price",
        sequenceStep: 1,
        messages: [
          {
            id: "m-rk-1",
            sender: "ai",
            text: "გამარჯობა თამუნა! თქვენს მიერ დათვალიერებულ საინვესტიციო აპარტამენტზე მოქმედებს 0% შიდა განვადება 36 თვემდე. გაწყობთ ხუთშაბათს 16:00 დეტალების გასავლელად? (შეწყვეტა: „აღარ მომწეროთ“)",
            timestamp: "10:15",
            channel: "whatsapp",
          },
          {
            id: "m-rk-2",
            sender: "patient",
            text: "პირველადი შენატანი ცოტა დიდი მეჩვენა და ამიტომ გავჩერდი",
            timestamp: "10:40",
            channel: "whatsapp",
          },
        ],
      },
      {
        id: "re-ka-3",
        patientName: "დავით მელაძე",
        phone: "+995 591 22 60 88",
        procedure: "საბურთალო — კომერციული ფართი 140 კვ.მ",
        category: "commercial",
        planValue: 34000,
        daysSinceConsult: 14,
        doctorName: "სოფო კვარაცხელია (VIP)",
        status: "escalated",
        predictedObjection: "fear",
        sequenceStep: 2,
        aiPaused: true,
        escalationSummary:
          "იურიდიული გარდრეილი (დავით მელაძე): შეკითხვა საჯარო რეესტრის ამონაწერზე, ყადაღასა და იპოთეკის დამტკიცების გარანტიაზე — გადაეცა უფროს ბროკერს/იურისტს.",
        messages: [
          {
            id: "m-rk-e1",
            sender: "patient",
            text: "ბინას საჯარო რეესტრში ყადაღა ხომ არ ადევს და ბანკი იპოთეკას 100% დამიმტკიცებს?",
            timestamp: "13:10",
            channel: "whatsapp",
          },
          {
            id: "m-rk-e2",
            sender: "ai",
            text: "დავით, იურიდიულ და საბანკო-იპოთეკურ დეტალებზე ზუსტ დადასტურებას მხოლოდ უფროსი მენეჯერი და იურისტი გაგცემთ. თქვენი შეკითხვა უკვე გადავეცი სოფო კვარაცხელიას — 15 წუთში პირადად დაგიკავშირდებათ ამონაწერთან ერთად.",
            timestamp: "13:10",
            channel: "whatsapp",
            guardrails: {
              noDiagnosisExposed: true,
              verifiedPriceOnly: true,
              optOutIncluded: true,
              clinicalEscalationNeeded: true,
            },
          },
        ],
      },
      {
        id: "re-ka-4",
        patientName: "ნინო ლომთათიძე",
        phone: "+995 595 14 78 90",
        procedure: "ლისი პარკი — მშენებარე 3-ოთახიანი (108 კვ.მ)",
        category: "offplan",
        planValue: 26000,
        daysSinceConsult: 25,
        doctorName: "ანა გიორგაძე (უფროსი ბროკერი)",
        status: "booked",
        predictedObjection: "timing",
        sequenceStep: 2,
        bookedSlot: "ხუთშაბათს 16:00",
        messages: [],
      },
      {
        id: "re-ka-5",
        patientName: "გიორგი გოგოლაძე",
        phone: "+995 599 90 12 45",
        procedure: "წავკისი — კერძო სახლი ეზოთი (საბროკერო/შენატანი)",
        category: "villa",
        planValue: 31000,
        daysSinceConsult: 19,
        doctorName: "სოფო კვარაცხელია (VIP)",
        status: "booked",
        predictedObjection: "timing",
        sequenceStep: 1,
        bookedSlot: "პარასკევს 12:00",
        messages: [],
      },
      {
        id: "re-ka-6",
        patientName: "ლაშა ბერიძე",
        phone: "+995 574 44 10 19",
        procedure: "ვაკე — 2-ოთახიანი პრემიუმ ბინა (76 კვ.მ)",
        category: "apartment",
        planValue: 22000,
        daysSinceConsult: 31,
        doctorName: "ნიკა ჭანტურია (გაყიდვები)",
        status: "pending",
        predictedObjection: "price",
        sequenceStep: 0,
        messages: [],
      },
    ];
  }

  return [
    {
      id: "re-en-1",
      patientName: "Alexander Lindqvist",
      phone: "+971 50 912 4401",
      procedure: "Dubai Marina Off-Plan 2BR (Booking Deposit / Fee)",
      category: "offplan",
      planValue: 35000,
      daysSinceConsult: 21,
      doctorName: "Omar Al-Fayed (Off-Plan Lead)",
      status: "needs_approval",
      predictedObjection: "price",
      sequenceStep: 1,
      draftMessage: {
        text: "Hi Alexander, Mayfair & Dubai Marina Property Advisory following up on the 2BR Marina residence you viewed with Omar Al-Fayed. The developer just released a 60/40 0% payment plan with 10% booking deposit. Would you like the updated sheet or to book Thursday at 4:00 PM? Reply STOP to opt out.",
        angleReason: "Step 1/3 • High-intent off-plan buyer ($35,000 deposit) • 60/40 payment plan",
        channel: "whatsapp",
        stepNumber: 1,
        guardrails: {
          noDiagnosisExposed: true,
          verifiedPriceOnly: true,
          optOutIncluded: true,
          clinicalEscalationNeeded: false,
        },
      },
      messages: [],
    },
    {
      id: "re-en-2",
      patientName: "Victoria Kensington",
      phone: "+44 7700 900661",
      procedure: "Mayfair Commercial Retail Lease Renewal",
      category: "commercial",
      planValue: 28000,
      daysSinceConsult: 16,
      doctorName: "James Cole (Commercial)",
      status: "replied",
      predictedObjection: "price",
      sequenceStep: 1,
      messages: [
        {
          id: "m-re-1",
          sender: "ai",
          text: "Hi Victoria, checking in from Mayfair & Dubai Marina Property Advisory on the retail space you toured with James Cole. Would Thursday at 4:00 PM work for a second viewing? Reply STOP to opt out.",
          timestamp: "09:45",
          channel: "whatsapp",
        },
        {
          id: "m-re-2",
          sender: "patient",
          text: "Still reviewing the upfront deposit terms with our CFO",
          timestamp: "10:12",
          channel: "whatsapp",
        },
      ],
    },
    {
      id: "re-en-3",
      patientName: "Tariq Al-Maktoum",
      phone: "+971 55 881 0291",
      procedure: "Palm Jumeirah Investment Unit",
      category: "investment",
      planValue: 24000,
      daysSinceConsult: 14,
      doctorName: "Elena Rostova (Senior Broker)",
      status: "escalated",
      predictedObjection: "fear",
      sequenceStep: 2,
      aiPaused: true,
      escalationSummary:
        "Legal/Mortgage guardrail (Tariq Al-Maktoum): Requested guarantee on Golden Visa eligibility & title lien clearance — escalated to Senior Broker.",
      messages: [
        {
          id: "m-re-e1",
          sender: "patient",
          text: "Can you guarantee Golden Visa eligibility and confirm there are no title liens on the unit?",
          timestamp: "11:40",
          channel: "whatsapp",
        },
        {
          id: "m-re-e2",
          sender: "ai",
          text: "Tariq, legal title verification and visa/mortgage eligibility must be confirmed directly by our senior broker and legal advisor. I've flagged this immediately for Elena Rostova, who will call you directly shortly.",
          timestamp: "11:40",
          channel: "whatsapp",
          guardrails: {
            noDiagnosisExposed: true,
            verifiedPriceOnly: true,
            optOutIncluded: true,
            clinicalEscalationNeeded: true,
          },
        },
      ],
    },
    {
      id: "re-en-4",
      patientName: "Claire Beaumont",
      phone: "+44 7700 900198",
      procedure: "Kensington 2BR Serviced Apartment",
      category: "apartment",
      planValue: 22000,
      daysSinceConsult: 24,
      doctorName: "Elena Rostova (Senior Broker)",
      status: "booked",
      predictedObjection: "timing",
      sequenceStep: 2,
      bookedSlot: "Thursday at 4:00 PM",
      messages: [],
    },
    {
      id: "re-en-5",
      patientName: "Henrik Solberg",
      phone: "+971 50 331 7742",
      procedure: "Dubai Hills 4BR Villa Viewing",
      category: "villa",
      planValue: 31000,
      daysSinceConsult: 18,
      doctorName: "Omar Al-Fayed (Off-Plan Lead)",
      status: "booked",
      predictedObjection: "timing",
      sequenceStep: 1,
      bookedSlot: "Friday at 11:00 AM",
      messages: [],
    },
  ];
}

export function getIndustryAuditLogs(industry: Industry, locale: Locale): AuditLogEntry[] {
  if (industry === "clinic") return getInitialAuditLogs(locale);

  if (industry === "auto") {
    if (locale === "ka") {
      return [
        {
          id: "log-ak-1",
          timestamp: "12:14",
          type: "escalated",
          title: "უსაფრთხოების გარდრეილი გააქტიურდა",
          detail: "გიორგი შარვაშიძე — სამუხრუჭე სისტემის გაფრთხილება. AI შეჩერდა და გადაეცა ოსტატს.",
        },
        {
          id: "log-ak-2",
          timestamp: "გუშინ",
          type: "booked",
          title: "მანქანა დაბრუნდა ლიფტზე",
          detail: "ირაკლი ქავთარაძე — BMW N20 ცეპის შეცვლა (ხუთშაბათს 10:00).",
          amountImpact: 2950,
        },
      ];
    }
    return [
      {
        id: "log-ae-1",
        timestamp: "12:02",
        type: "escalated",
        title: "Vehicle Safety Guardrail Triggered",
        detail: "Emma Thornton — Brake & EV warning light. AI paused & alerted Master Tech.",
      },
      {
        id: "log-ae-2",
        timestamp: "Yesterday",
        type: "booked",
        title: "Repair Order Re-Booked",
        detail: "David Mercer — BMW Timing Chain & Turbo (Thursday at 10:00 AM).",
        amountImpact: 3300,
      },
    ];
  }

  // realestate
  if (locale === "ka") {
    return [
      {
        id: "log-rk-1",
        timestamp: "13:10",
        type: "escalated",
        title: "იურიდიული გარდრეილი გააქტიურდა",
        detail: "დავით მელაძე — საჯარო რეესტრი და იპოთეკის გარანტია. გადაეცა უფროს ბროკერს.",
      },
      {
        id: "log-rk-2",
        timestamp: "გუშინ",
        type: "booked",
        title: "ვიზიტი დაიჯავშნა შოურუმში",
        detail: "ნინო ლომთათიძე — ლისი პარკი 108 კვ.მ (ხუთშაბათს 16:00).",
        amountImpact: 26000,
      },
    ];
  }

  return [
    {
      id: "log-re-1",
      timestamp: "11:40",
      type: "escalated",
      title: "Legal / Mortgage Guardrail Triggered",
      detail: "Tariq Al-Maktoum — Title lien & visa eligibility question escalated to Senior Broker.",
    },
    {
      id: "log-re-2",
      timestamp: "Yesterday",
      type: "booked",
      title: "Private Viewing Re-Booked",
      detail: "Claire Beaumont — Kensington 2BR Residence (Thursday at 4:00 PM).",
      amountImpact: 22000,
    },
  ];
}
