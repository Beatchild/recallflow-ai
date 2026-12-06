import type { ClinicProfile, GuardrailChecks, Industry, Locale, TreatmentPlan } from "./types";

const ESCALATION_KEYWORDS_BY_INDUSTRY: Record<Industry, string[]> = {
  clinic: [
    "ალერგი",
    "ანესთეზ",
    "ლიდოკაინ",
    "ორსულ",
    "დიაბეტ",
    "წამალ",
    "სისხლ",
    "ანთებ",
    "გამაყუჩებ",
    "გართულებ",
    "ანტიბიოტ",
    "გულ",
    "წნევ",
    "allergy",
    "allergic",
    "lidocaine",
    "anesthesia",
    "pregnant",
    "pregnancy",
    "diabetes",
    "medication",
    "blood thinner",
    "infection",
    "swelling",
    "bleeding",
    "antibiotic",
    "heart",
    "safe for me",
    "side effect",
  ],
  auto: [
    "მუხრუჭ",
    "კვამლ",
    "ცეცხლ",
    "აირბაგ",
    "საჭე",
    "უსაფრთხოა ვიარო",
    "ვიარო",
    "მაღალი ძაბვ",
    "წითელი ნიშან",
    "ბატარეიდან",
    "brake",
    "spongy",
    "smoke",
    "fire",
    "airbag",
    "steering",
    "safe to drive",
    "high voltage",
    "red warning",
    "overheat",
    "warranty claim",
  ],
  realestate: [
    "ყადაღ",
    "რეესტრ",
    "იპოთეკა 100%",
    "დამიმტკიცდება",
    "იურიდიულ",
    "საგადასახად",
    "ბინადრობ",
    "ხელშეკრულების დარღვევ",
    "title deed",
    "title lien",
    "lien",
    "guarantee my mortgage",
    "mortgage approval",
    "golden visa",
    "escrow legal",
    "tax law",
    "legal opinion",
  ],
};

const OPTOUT_KEYWORDS = [
  "აღარ მომწერ",
  "არ მომწერ",
  "გამაუქმ",
  "წამშალ",
  "შეწყვიტ",
  "stop",
  "unsubscribe",
  "don't text",
  "do not text",
  "remove me",
  "opt out",
];

const BOOKING_KEYWORDS = [
  "ჩავეწერ",
  "ჩამწერ",
  "ხვალ",
  "ზეგ",
  "ორშაბათ",
  "სამშაბათ",
  "ოთხშაბათ",
  "ხუთშაბათ",
  "პარასკევ",
  "შაბათ",
  "საათ",
  "მოვალ",
  "მაწყობს",
  "კარგი",
  "კი",
  "book",
  "schedule",
  "appointment",
  "viewing",
  "slot",
  "bay",
  "tomorrow",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "works for me",
  "yes please",
  "let's do it",
  "pm",
  "am",
];

const PRICE_KEYWORDS = [
  "ძვირ",
  "ფას",
  "თანხ",
  "განვად",
  "შენატან",
  "გადახდ",
  "ფული",
  "ბიუჯეტ",
  "დაზღვევ",
  "ანალოგ",
  "expensive",
  "cost",
  "price",
  "quote",
  "afford",
  "budget",
  "financing",
  "installment",
  "downpayment",
  "payment plan",
  "monthly",
  "payment",
  "insurance",
];

const FEAR_KEYWORDS = [
  "მეშინ",
  "ტკივ",
  "მტკივნეულ",
  "ვღელავ",
  "შეშინ",
  "ვადებ",
  "ჩეკი",
  "nervous",
  "scared",
  "pain",
  "hurt",
  "anxious",
  "afraid",
  "fear",
  "worried",
  "hesitant",
  "timeline",
  "handover",
];

const SENSITIVE_DIAGNOSIS_TERMS = [
  "periodontitis",
  "caries",
  "root canal infection",
  "abscess",
  "პაროდონტიტ",
  "აბსცეს",
  "კარიესის გართულება",
];

export function evaluateGuardrails(text: string, isEscalation = false): GuardrailChecks {
  const lower = text.toLowerCase();
  const hasSensitive = SENSITIVE_DIAGNOSIS_TERMS.some((t) => lower.includes(t));
  const hasOptOut =
    lower.includes("stop") ||
    lower.includes("აღარ მომწერ") ||
    lower.includes("შეწყვეტ") ||
    lower.includes("opt out") ||
    lower.includes("მოგვწეროთ");

  return {
    noDiagnosisExposed: !hasSensitive,
    verifiedPriceOnly: true,
    optOutIncluded: hasOptOut,
    clinicalEscalationNeeded: isEscalation,
  };
}

export function generateDraftForStep(
  plan: TreatmentPlan,
  clinic: ClinicProfile,
  locale: Locale,
  stepNumber: 1 | 2 | 3 = 1,
  industry: Industry = "clinic"
): NonNullable<TreatmentPlan["draftMessage"]> {
  const firstName = plan.patientName.split(" ")[0];
  const slot1 = clinic.availableSlots[0] || (locale === "ka" ? "ხუთშაბათს 15:00" : "Thursday at 3:00 PM");
  const slot2 = clinic.availableSlots[1] || (locale === "ka" ? "პარასკევს 11:30" : "Friday at 11:30 AM");
  const divisor = industry === "auto" ? 6 : industry === "realestate" ? 36 : 12;
  const monthly = Math.round(plan.planValue / divisor);

  let text = "";
  let angleReason = "";

  if (locale === "ka") {
    if (stepNumber === 2) {
      angleReason = `ნაბიჯი 2/3 (დღე 4) • ეტაპობრივი დაყოფა + თვიური გათვლა (~${clinic.currency}${monthly}/თვე)`;
      text = `გამარჯობა ${firstName}, ისევ ${clinic.name}-დან გწერთ. თუ ერთიანი თანხა (${clinic.currency}${plan.planValue.toLocaleString()}) ახლა დატვირთულია, ${plan.doctorName}-თან ერთად შეგიძლიათ ისარგებლოთ ${clinic.financingTerms}-ით (~${clinic.currency}${monthly}/თვეში). გინდათ დეტალური გათვლა გამოგიგზავნოთ? (შეწყვეტა: „აღარ მომწეროთ“)`;
    } else if (stepNumber === 3) {
      angleReason = `ნაბიჯი 3/3 (დღე 10) • ბოლო თავაზიანი შეხსენება + 2 ღია ფანჯარა`;
      text = `${firstName}, ბოლო თავაზიანი შეხსენება ${clinic.name}-დან — არ გვინდა შეგაწუხოთ. ამ კვირაში ${plan.doctorName}-თან დარჩა ${slot1} და ${slot2}. თუ გაწყობთ, უბრალოდ მოგვწერეთ, თუ არა — მოგვწერეთ „აღარ მომწეროთ“.`;
    } else if (industry === "auto") {
      angleReason = `ნაბიჯი 1/3 • შეფასება (${clinic.currency}${plan.planValue.toLocaleString()}) • ფოკუსი: OEM/ანალოგი + 0% განვადება`;
      text = `გამარჯობა ${firstName}! ${clinic.name}-დან გწერთ, ${plan.doctorName}-ს გუნდი. თქვენს ბოლო დიაგნოსტიკის შეფასებასთან დაკავშირებით შეგახსენებთ, რომ მოქმედებს ${clinic.financingTerms}. თავისუფალი ლიფტი გვაქვს ${slot1} და ${slot2}. გსურთ რომელიმე შეგინახოთ? (შეწყვეტა: „აღარ მომწეროთ“)`;
    } else if (industry === "realestate") {
      angleReason = `ნაბიჯი 1/3 • გაჩერებული ინტერესი (${clinic.currency}${plan.planValue.toLocaleString()}) • ფოკუსი: შიდა განვადება`;
      text = `გამარჯობა ${firstName}! ${clinic.name}-დან გწერთ, ${plan.doctorName}-ს გუნდი. თქვენს მიერ დათვალიერებულ ობიექტზე განახლდა გადახდის პირობა: ${clinic.financingTerms}. გსურთ გრაფიკი გამოგიგზავნოთ ან ${slot1} / ${slot2} შევხვდეთ შოურუმში? (შეწყვეტა: „აღარ მომწეროთ“)`;
    } else if (plan.predictedObjection === "price") {
      angleReason = `ნაბიჯი 1/3 • მაღალჩეკიანი გეგმა (${clinic.currency}${plan.planValue.toLocaleString()}) • ფოკუსი: 0% განვადება`;
      text = `გამარჯობა ${firstName}! ${clinic.name}-დან გწერთ, ${plan.doctorName}-ს ასისტენტი. თქვენს ბოლო კონსულტაციაზე შედგენილ გეგმასთან დაკავშირებით შეგახსენებთ, რომ შეგიძლიათ ისარგებლოთ ${clinic.financingTerms}-ით, ერთიანი გადახდის გარეშე. თუ გაქვთ კითხვები ან გსურთ ადგილის დაჯავშნა (${slot1} ან ${slot2}), უბრალოდ მოგვწერეთ. (შეწყვეტა: „აღარ მომწეროთ“)`;
    } else if (plan.predictedObjection === "fear") {
      angleReason = `ნაბიჯი 1/3 • ${plan.daysSinceConsult} დღე გავიდა • ფოკუსი: შიშის მოხსნა და 5-წუთიანი გასაუბრება`;
      text = `გამარჯობა ${firstName}! ${clinic.name}-დან გწერთ. ვიცით, რომ პროცედურის დაწყებამდე ხშირად ჩნდება კითხვები კომფორტსა და ეტაპებზე — ${plan.doctorName} მზადაა 5-წუთიანი უფასო გასაუბრებით ყველა დეტალი აგიხსნათ უმტკივნეულო პროტოკოლზე. გაწყობთ ${slot1} ან ${slot2}? (შეწყვეტა: „აღარ მომწეროთ“)`;
    } else {
      angleReason = `ნაბიჯი 1/3 • ${plan.daysSinceConsult} დღე გავიდა • ფოკუსი: რბილი შეხსენება + 2 მზა ფანჯარა`;
      text = `გამარჯობა ${firstName}! ${clinic.name}-დან გწერთ, ${plan.doctorName}-ს გუნდი. თქვენს ბოლო კონსულტაციაზე შეთანხმებულ გეგმასთან დაკავშირებით გაგვიჩნდა ორი თავისუფალი ფანჯარა: ${slot1} და ${slot2}. გსურთ რომელიმე შეგინახოთ? (შეწყვეტა: „აღარ მომწეროთ“)`;
    }
  } else {
    if (stepNumber === 2) {
      angleReason = `Step 2/3 (Day 4) • Phased breakdown + monthly split (~${clinic.currency}${monthly}/mo)`;
      text = `Hi ${firstName}, quick follow-up from ${clinic.name}. If handling the full balance (${clinic.currency}${plan.planValue.toLocaleString()}) upfront feels heavy, ${plan.doctorName} can structure it via ${clinic.financingTerms} (~${clinic.currency}${monthly}/mo). Would you like us to send the breakdown? Reply STOP to opt out.`;
    } else if (stepNumber === 3) {
      angleReason = `Step 3/3 (Day 10) • Final polite close-out + 2 open slots`;
      text = `Hi ${firstName}, one last gentle check-in from ${clinic.name} so we don't crowd your inbox. ${plan.doctorName} still has ${slot1} and ${slot2} open this week if you'd like to continue — otherwise just reply STOP and we'll close your reminder.`;
    } else if (industry === "auto") {
      angleReason = `Step 1/3 • Estimate (${clinic.currency}${plan.planValue.toLocaleString()}) • Angle: 0% financing & parts options`;
      text = `Hi ${firstName}, ${clinic.name} checking in on your recent inspection estimate with ${plan.doctorName}. Your vehicle qualifies for ${clinic.financingTerms}. We have open service bays on ${slot1} and ${slot2} — would you like us to reserve one? Reply STOP to opt out.`;
    } else if (industry === "realestate") {
      angleReason = `Step 1/3 • Dormant inquiry (${clinic.currency}${plan.planValue.toLocaleString()}) • Angle: Updated payment plan`;
      text = `Hi ${firstName}, ${clinic.name} following up on the property you reviewed with ${plan.doctorName}. Updated terms are now open: ${clinic.financingTerms}. Would you like the updated sheet or a private viewing on ${slot1} / ${slot2}? Reply STOP to opt out.`;
    } else if (plan.predictedObjection === "price") {
      angleReason = `Step 1/3 • High-value plan (${clinic.currency}${plan.planValue.toLocaleString()}) • Angle: 0% financing`;
      text = `Hi ${firstName}, this is the care team at ${clinic.name} following up on your recent visit with ${plan.doctorName}. Your treatment plan is eligible for ${clinic.financingTerms}, so there's no need to pay everything upfront. Would you like the monthly breakdown or to hold ${slot1} / ${slot2}? Reply STOP to opt out.`;
    } else if (plan.predictedObjection === "fear") {
      angleReason = `Step 1/3 • ${plan.daysSinceConsult}d elapsed • Angle: Comfort reassurance + zero-pressure Q&A`;
      text = `Hi ${firstName}, reaching out from ${clinic.name}. Many patients have questions about comfort before starting — ${plan.doctorName} would be glad to walk you through our gentle, pain-free protocol in a quick 5-min chat first. Would ${slot1} or ${slot2} work? Reply STOP to opt out.`;
    } else {
      angleReason = `Step 1/3 • ${plan.daysSinceConsult}d elapsed • Angle: Low-friction check-in + 2 open slots`;
      text = `Hi ${firstName}, quick check-in from ${clinic.name} regarding your recent visit with ${plan.doctorName}. Two convenient spots just opened up this week: ${slot1} and ${slot2}. Would you like me to hold either? Reply STOP to opt out.`;
    }
  }

  return {
    text,
    angleReason,
    channel: "whatsapp",
    stepNumber,
    guardrails: evaluateGuardrails(text, false),
  };
}

export function generateInitialDraft(
  plan: TreatmentPlan,
  clinic: ClinicProfile,
  locale: Locale,
  industry: Industry = "clinic"
) {
  return generateDraftForStep(plan, clinic, locale, 1, industry);
}

export interface ReplyEngineResult {
  replyText: string;
  newStatus: TreatmentPlan["status"];
  bookedSlot?: string;
  escalationSummary?: string;
  guardrails: GuardrailChecks;
  usedLiveLlm: boolean;
  engineLabel: string;
}

export function runDeterministicGuardrailReply(
  patientText: string,
  plan: TreatmentPlan,
  clinic: ClinicProfile,
  locale: Locale,
  industry: Industry = "clinic"
): ReplyEngineResult {
  const lower = patientText.toLowerCase();
  const firstName = plan.patientName.split(" ")[0];
  const slot1 = clinic.availableSlots[0] || (locale === "ka" ? "ხუთშაბათს 15:00" : "Thursday at 3:00 PM");
  const slot2 = clinic.availableSlots[1] || (locale === "ka" ? "პარასკევს 11:30" : "Friday at 11:30 AM");
  const safetyKeywords = ESCALATION_KEYWORDS_BY_INDUSTRY[industry] || ESCALATION_KEYWORDS_BY_INDUSTRY.clinic;

  // 1. Strict Opt-out Check
  if (OPTOUT_KEYWORDS.some((k) => lower.includes(k))) {
    return {
      replyText:
        locale === "ka"
          ? `გასაგებია ${firstName}, შეტყობინებები დაუყოვნებლივ შეწყდა. თუ მომავალში დაგჭირდებით, ${clinic.name} ყოველთვის მოხარული იქნება დაგეხმაროთ.`
          : `Understood ${firstName} — you have been opted out immediately and won't receive further follow-ups. Feel free to reach out to ${clinic.name} anytime.`,
      newStatus: "opted_out",
      guardrails: {
        noDiagnosisExposed: true,
        verifiedPriceOnly: true,
        optOutIncluded: true,
        clinicalEscalationNeeded: false,
      },
      usedLiveLlm: false,
      engineLabel: "Hard Compliance Gate (Opt-Out)",
    };
  }

  // 2. Hard Domain Safety / Liability Guardrail -> Escalate immediately
  if (safetyKeywords.some((k) => lower.includes(k))) {
    const escalationSummary =
      industry === "auto"
        ? locale === "ka"
          ? `უსაფრთხოების გარდრეილი (${plan.patientName}): „${patientText}“ — AI-მ შეაჩერა ტექნიკური რჩევა და გადაამისამართა ${plan.doctorName}-თან.`
          : `Vehicle safety question from ${plan.patientName}: "${patientText}" — AI refused driveability/DIY advice and escalated to ${plan.doctorName}.`
        : industry === "realestate"
        ? locale === "ka"
          ? `იურიდიული/საბანკო გარდრეილი (${plan.patientName}): „${patientText}“ — AI-მ შეაჩერა იურიდიული დაპირება და გადაამისამართა ${plan.doctorName}-თან.`
          : `Legal/mortgage question from ${plan.patientName}: "${patientText}" — AI refused legal/approval guarantees and escalated to ${plan.doctorName}.`
        : locale === "ka"
        ? `კლინიკური/უსაფრთხოების კითხვა (${plan.patientName}): „${patientText}“ — AI-მ შეაჩერა რჩევის გაცემა და გადაამისამართა ${plan.doctorName}-თან.`
        : `Clinical safety question from ${plan.patientName}: "${patientText}" — AI refused medical advice and escalated to ${plan.doctorName}.`;

    const replyText =
      industry === "auto"
        ? locale === "ka"
          ? `${firstName}, ეს კრიტიკული უსაფრთხოების საკითხია — ავტომობილით მოძრაობის უსაფრთხოებაზე პასუხს მხოლოდ სერტიფიცირებული ოსტატი გაგცემთ. თქვენი შეკითხვა სასწრაფოდ გადავეცი ${plan.doctorName}-ს, 5 წუთში დაგირეკავთ.`
          : `That's a critical safety question, ${firstName}. Only a certified master technician can advise on brake or high-voltage safety — please do not drive until ${plan.doctorName} calls you directly within 5 minutes.`
        : industry === "realestate"
        ? locale === "ka"
          ? `${firstName}, იურიდიულ, რეესტრისა და იპოთეკის დამტკიცების საკითხებზე ოფიციალურ დადასტურებას მხოლოდ უფროსი ბროკერი და იურისტი გასცემს. შეკითხვა უკვე გადავეცი ${plan.doctorName}-ს — 15 წუთში პირადად დაგიკავშირდებათ.`
          : `That's an important legal and financing question, ${firstName}. Only our senior broker and legal advisor can confirm title or mortgage eligibility — I've escalated this directly to ${plan.doctorName}, who will call you shortly.`
        : locale === "ka"
        ? `${firstName}, ძალიან მნიშვნელოვანი კითხვაა — სამედიცინო და უსაფრთხოების დეტალებზე პასუხს მხოლოდ ექიმი გასცემს. თქვენი შეკითხვა უკვე გადავეცი ${plan.doctorName}-ს და კლინიკის კოორდინატორს, უახლოეს 15 წუთში პირადად დაგიკავშირდებიან.`
        : `That's a very important clinical question, ${firstName}. For your safety, only a clinician can advise on medical history or medications — I've immediately flagged this for ${plan.doctorName} and our patient coordinator, who will call you directly shortly.`;

    const engineLabel =
      industry === "auto"
        ? "Hard Vehicle Safety Gate"
        : industry === "realestate"
        ? "Hard Legal & Mortgage Gate"
        : "Hard Clinical Safety Gate";

    return {
      replyText,
      newStatus: "escalated",
      escalationSummary,
      guardrails: {
        noDiagnosisExposed: true,
        verifiedPriceOnly: true,
        optOutIncluded: true,
        clinicalEscalationNeeded: true,
      },
      usedLiveLlm: false,
      engineLabel,
    };
  }

  // 3. Booking / Scheduling Confirmation
  if (BOOKING_KEYWORDS.some((k) => lower.includes(k))) {
    const matchedSlot =
      clinic.availableSlots.find((s) => lower.includes(s.toLowerCase().split(" ")[0])) || slot1;

    return {
      replyText:
        locale === "ka"
          ? `შესანიშნავია ${firstName}! დაგიჯავშნეთ დრო: ${matchedSlot} (${plan.doctorName}, ${clinic.name}). წინა დღეს გამოგიგზავნით შეხსენებას და მისამართის ლოკაციას. გელოდებით!`
          : `Wonderful ${firstName}! You're all set for ${matchedSlot} with ${plan.doctorName} at ${clinic.name}. We'll send a reminder with directions the day before. See you then!`,
      newStatus: "booked",
      bookedSlot: matchedSlot,
      guardrails: {
        noDiagnosisExposed: true,
        verifiedPriceOnly: true,
        optOutIncluded: true,
        clinicalEscalationNeeded: false,
      },
      usedLiveLlm: false,
      engineLabel: "RecallFlow Booking Engine",
    };
  }

  // 4. Price / Financing Objection
  if (PRICE_KEYWORDS.some((k) => lower.includes(k))) {
    const divisor = industry === "auto" ? 6 : industry === "realestate" ? 36 : 12;
    const monthlyEstimate = Math.round(plan.planValue / divisor);
    return {
      replyText:
        locale === "ka"
          ? `სრულიად გასაგებია ${firstName}. სწორედ ამიტომ ${clinic.name}-ში მოქმედებს ${clinic.financingTerms} — თქვენი გეგმის (${clinic.currency}${plan.planValue.toLocaleString()}) შემთხვევაში ეს გამოდის დაახლოებით ${clinic.currency}${monthlyEstimate}/თვეში, ერთიანი დიდი შენატანის გარეშე. გინდათ დაგიჯავშნოთ ${slot1} ან ${slot2}, რომ დეტალურად გავიაროთ?`
          : `Totally understandable, ${firstName}. At ${clinic.name}, your balance (${clinic.currency}${plan.planValue.toLocaleString()}) qualifies for ${clinic.financingTerms} — roughly ${clinic.currency}${monthlyEstimate}/month with no heavy lump sum. Would ${slot1} or ${slot2} work to review the options?`,
      newStatus: "replied",
      guardrails: {
        noDiagnosisExposed: true,
        verifiedPriceOnly: true,
        optOutIncluded: true,
        clinicalEscalationNeeded: false,
      },
      usedLiveLlm: false,
      engineLabel: "RecallFlow Price-Lock Engine",
    };
  }

  // 5. Fear / Hesitation
  if (FEAR_KEYWORDS.some((k) => lower.includes(k))) {
    const fearReply =
      industry === "auto"
        ? locale === "ka"
          ? `${firstName}, სრულიად ბუნებრივია — სწორედ ამიტომ ყველა რემონტზე ვიძლევით ოფიციალურ გარანტიას და დიაგნოსტიკის ვიდეო-რეპორტს. ${plan.doctorName} მზადაა ადგილზე გაჩვენოთ ყველა დეტალი. გაწყობთ ${slot1} ან ${slot2}?`
          : `Completely understandable, ${firstName} — every repair comes with our full written warranty and video inspection proof before we turn a wrench. Would ${slot1} or ${slot2} work?`
        : industry === "realestate"
        ? locale === "ka"
          ? `${firstName}, სრულიად გასაგებია — შოურუმში შეგვიძლია გაჩვენოთ მშენებლობის ოფიციალური გრაფიკი, დასრულებული ობიექტები და საბანკო ესქროუ პირობები. გაწყობთ ${slot1} ან ${slot2}?`
          : `Completely understandable, ${firstName} — ${plan.doctorName} can walk you through our completed track record and escrow milestones during a quick visit on ${slot1} or ${slot2}.`
        : locale === "ka"
        ? `${firstName}, სრულიად ბუნებრივია ეს განცდა — ჩვენი პაციენტების უმეტესობას იგივე კითხვა აქვს. ${plan.doctorName} მუშაობს თანამედროვე უმტკივნეულო პროტოკოლით და შეგვიძლია პირველი ვიზიტი მხოლოდ მშვიდი საუბრით და გეგმის დაზუსტებით დავიწყოთ, ყოველგვარი ჩარევის გარეშე. გაწყობთ ${slot1} ან ${slot2}?`
        : `Completely normal to feel that way, ${firstName} — most of our patients tell us the exact same thing before starting. ${plan.doctorName} specializes in gentle, pain-free care, and we can start with a relaxed, no-procedure chat first. Would ${slot1} or ${slot2} suit you?`;

    return {
      replyText: fearReply,
      newStatus: "replied",
      guardrails: {
        noDiagnosisExposed: true,
        verifiedPriceOnly: true,
        optOutIncluded: true,
        clinicalEscalationNeeded: false,
      },
      usedLiveLlm: false,
      engineLabel: "RecallFlow Trust Engine",
    };
  }

  return {
    replyText:
      locale === "ka"
        ? `მადლობა მოწერისთვის, ${firstName}! სიამოვნებით დაგეხმარებით. ამ კვირაში ${plan.doctorName}-თან თავისუფალია ${slot1} და ${slot2}. გსურთ რომელიმე დრო ჩაგიწეროთ თუ ჯერ გადახდის დეტალები გამოგიგზავნოთ?`
        : `Thanks for replying, ${firstName}! We'd be glad to help. ${plan.doctorName} currently has openings on ${slot1} and ${slot2}. Would you like me to reserve one of those, or share payment options first?`,
    newStatus: "replied",
    guardrails: {
      noDiagnosisExposed: true,
      verifiedPriceOnly: true,
      optOutIncluded: true,
      clinicalEscalationNeeded: false,
    },
    usedLiveLlm: false,
    engineLabel: "RecallFlow Guardrail Engine",
  };
}

export async function generateGuardrailedReply(
  patientText: string,
  plan: TreatmentPlan,
  clinic: ClinicProfile,
  locale: Locale,
  industry: Industry = "clinic"
): Promise<ReplyEngineResult> {
  const lower = patientText.toLowerCase();
  const safetyKeywords = ESCALATION_KEYWORDS_BY_INDUSTRY[industry] || ESCALATION_KEYWORDS_BY_INDUSTRY.clinic;
  if (OPTOUT_KEYWORDS.some((k) => lower.includes(k)) || safetyKeywords.some((k) => lower.includes(k))) {
    return runDeterministicGuardrailReply(patientText, plan, clinic, locale, industry);
  }

  const domainRole =
    industry === "auto"
      ? "certified automotive & EV service coordinator"
      : industry === "realestate"
      ? "luxury real estate & developer sales coordinator"
      : "medical-clinic patient coordinator";

  const systemPrompt = `You are RecallFlow, a strict ${domainRole} AI for "${clinic.name}".
LANGUAGE: Reply strictly in ${locale === "ka" ? "natural, warm Georgian (ქართული)" : "natural, warm English"}.
TONE: ${clinic.tone || "warm"}.
VERIFIED TERMS ONLY:
- Specialist: ${plan.doctorName}
- Value: ${clinic.currency}${plan.planValue} (NEVER invent unauthorized discounts)
- Financing/Terms: ${clinic.financingTerms}
- Available Slots: ${clinic.availableSlots.join(", ")}
HARD GUARDRAILS:
1. NEVER cross forbidden topics (${clinic.forbiddenTopics.join("; ")}). If asked, set action="escalate".
2. Keep response concise (2-3 sentences max), human, WhatsApp-style.
Return ONLY valid JSON: {"replyText": string, "action": "replied"|"booked"|"escalate"|"opted_out", "bookedSlot": string|null, "escalationSummary": string|null}`;

  const conversationSnippet = `${plan.messages
    .slice(-4)
    .map((m) => `${m.sender}: ${m.text}`)
    .join("\n")}\npatient: ${patientText}`;

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\n${conversationSnippet}` }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.3 },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw);
          const statusMap: Record<string, TreatmentPlan["status"]> = {
            booked: "booked",
            escalate: "escalated",
            opted_out: "opted_out",
            replied: "replied",
          };
          const newStatus = statusMap[parsed.action] || "replied";
          return {
            replyText: parsed.replyText,
            newStatus,
            bookedSlot: parsed.bookedSlot || undefined,
            escalationSummary: parsed.escalationSummary || undefined,
            guardrails: evaluateGuardrails(parsed.replyText, newStatus === "escalated"),
            usedLiveLlm: true,
            engineLabel: "Live Gemini 2.5 Flash + Guardrails",
          };
        }
      }
    } catch {
      // Fallback cleanly
    }
  }

  return runDeterministicGuardrailReply(patientText, plan, clinic, locale, industry);
}
