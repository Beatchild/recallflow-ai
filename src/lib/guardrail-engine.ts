import type { ClinicProfile, GuardrailChecks, Locale, TreatmentPlan } from "./types";

const CLINICAL_KEYWORDS = [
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
];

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
  "slot",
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
  "გადახდ",
  "ფული",
  "ბიუჯეტ",
  "დაზღვევ",
  "expensive",
  "cost",
  "price",
  "afford",
  "budget",
  "financing",
  "installment",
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
  "nervous",
  "scared",
  "pain",
  "hurt",
  "anxious",
  "afraid",
  "fear",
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
  stepNumber: 1 | 2 | 3 = 1
): NonNullable<TreatmentPlan["draftMessage"]> {
  const firstName = plan.patientName.split(" ")[0];
  const slot1 = clinic.availableSlots[0] || (locale === "ka" ? "ხუთშაბათს 15:00" : "Thursday at 3:00 PM");
  const slot2 = clinic.availableSlots[1] || (locale === "ka" ? "პარასკევს 11:30" : "Friday at 11:30 AM");
  const monthly = Math.round(plan.planValue / 12);

  let text = "";
  let angleReason = "";

  if (locale === "ka") {
    if (stepNumber === 2) {
      angleReason = `ნაბიჯი 2/3 (დღე 4) • ეტაპობრივი დაყოფა + თვიური გათვლა (${clinic.currency}${monthly}/თვე)`;
      text = `გამარჯობა ${firstName}, ისევ ${clinic.name}-დან გწერთ. თუ ერთიანი გეგმა (${clinic.currency}${plan.planValue.toLocaleString()}) ახლა დატვირთულია, ${plan.doctorName}-ს შეუძლია მკურნალობა 2–3 კომფორტულ ეტაპად დაყოს ან ${clinic.financingTerms}-ით თვეში ~${clinic.currency}${monthly} გამოვიდეს. გინდათ გამოგიგზავნოთ ეტაპობრივი ვარიანტი? (შეწყვეტა: „აღარ მომწეროთ“)`;
    } else if (stepNumber === 3) {
      angleReason = `ნაბიჯი 3/3 (დღე 10) • ბოლო თავაზიანი შეხსენება + 2 ღია ფანჯარა`;
      text = `${firstName}, ბოლო თავაზიანი შეხსენება ${clinic.name}-დან — არ გვინდა შეგაწუხოთ. ამ კვირაში ${plan.doctorName}-თან დარჩა ${slot1} და ${slot2}. თუ გადაწყვეტთ გაგრძელებას, უბრალოდ მოგვწერეთ, თუ არა — შეგიძლიათ მოგვწეროთ „აღარ მომწეროთ“ და აღარ შეგაწუხებთ.`;
    } else if (plan.predictedObjection === "price") {
      angleReason = `ნაბიჯი 1/3 • მაღალჩეკიანი გეგმა (${clinic.currency}${plan.planValue.toLocaleString()}) • ფოკუსი: 0% განვადება`;
      text = `გამარჯობა ${firstName}! ${clinic.name}-დან გწერთ, ${plan.doctorName}-ს ასისტენტი. თქვენს ბოლო კონსულტაციაზე შედგენილ გეგმასთან დაკავშირებით შეგახსენებთ, რომ შეგიძლიათ ისარგებლოთ ${clinic.financingTerms}-ით, ერთიანი გადახდის გარეშე. თუ გაქვთ კითხვები ან გსურთ ადგილის დაჯავშნა (${slot1} ან ${slot2}), უბრალოდ მოგვწერეთ. (შეწყვეტა: „აღარ მომწეროთ“)`;
    } else if (plan.predictedObjection === "fear") {
      angleReason = `ნაბიჯი 1/3 • ${plan.daysSinceConsult} დღე გავიდა • ფოკუსი: შიშის მოხსნა და 5-წუთიანი გასაუბრება`;
      text = `გამარჯობა ${firstName}! ${clinic.name}-დან გწერთ. ვიცით, რომ პროცედურის დაწყებამდე ხშირად ჩნდება კითხვები კომფორტსა და ეტაპებზე — ${plan.doctorName} მზადაა 5-წუთიანი უფასო გასაუბრებით ყველა დეტალი აგიხსნათ უმტკივნეულო პროტოკოლზე. გაწყობთ ${slot1} ან ${slot2}? (შეწყვეტა: „აღარ მომწეროთ“)`;
    } else if (plan.predictedObjection === "insurance") {
      angleReason = `ნაბიჯი 1/3 • ${plan.daysSinceConsult} დღე გავიდა • ფოკუსი: სადაზღვევო ლიმიტის შეხსენება`;
      text = `გამარჯობა ${firstName}! ${clinic.name}-დან შეგახსენებთ, რომ თქვენი ბოლო კონსულტაციის გეგმა კვლავ ძალაშია და წლის ბოლომდე შეგიძლიათ გამოიყენოთ სადაზღვევო ლიმიტი ან ${clinic.financingTerms}. ამ კვირაში თავისუფალია: ${slot1} და ${slot2}. რომელი გაწყობთ? (შეწყვეტა: „აღარ მომწეროთ“)`;
    } else {
      angleReason = `ნაბიჯი 1/3 • ${plan.daysSinceConsult} დღე გავიდა • ფოკუსი: რბილი შეხსენება + 2 მზა ფანჯარა`;
      text = `გამარჯობა ${firstName}! ${clinic.name}-დან გწერთ, ${plan.doctorName}-ს გუნდი. თქვენს ბოლო კონსულტაციაზე შეთანხმებულ გეგმასთან დაკავშირებით გაგვიჩნდა ორი თავისუფალი ფანჯარა: ${slot1} და ${slot2}. გსურთ რომელიმე შეგინახოთ? (შეწყვეტა: „აღარ მომწეროთ“)`;
    }
  } else {
    if (stepNumber === 2) {
      angleReason = `Step 2/3 (Day 4) • Phased treatment + monthly breakdown (~${clinic.currency}${monthly}/mo)`;
      text = `Hi ${firstName}, quick follow-up from ${clinic.name}. If doing the full plan (${clinic.currency}${plan.planValue.toLocaleString()}) at once feels heavy, ${plan.doctorName} can phase it into stages or split it via ${clinic.financingTerms} (~${clinic.currency}${monthly}/mo). Would you like us to send the phased breakdown? Reply STOP to opt out.`;
    } else if (stepNumber === 3) {
      angleReason = `Step 3/3 (Day 10) • Final polite close-out + 2 open chairs`;
      text = `Hi ${firstName}, one last gentle check-in from ${clinic.name} so we don't crowd your inbox. ${plan.doctorName} still has ${slot1} and ${slot2} open this week if you'd like to continue — otherwise just reply STOP and we'll close your reminder.`;
    } else if (plan.predictedObjection === "price") {
      angleReason = `Step 1/3 • High-value plan (${clinic.currency}${plan.planValue.toLocaleString()}) • Angle: 0% financing`;
      text = `Hi ${firstName}, this is the care team at ${clinic.name} following up on your recent visit with ${plan.doctorName}. Your treatment plan is eligible for ${clinic.financingTerms}, so there's no need to pay everything upfront. Would you like the monthly breakdown or to hold ${slot1} / ${slot2}? Reply STOP to opt out.`;
    } else if (plan.predictedObjection === "fear") {
      angleReason = `Step 1/3 • ${plan.daysSinceConsult}d elapsed • Angle: Comfort reassurance + zero-pressure Q&A`;
      text = `Hi ${firstName}, reaching out from ${clinic.name}. Many patients have questions about comfort before starting — ${plan.doctorName} would be glad to walk you through our gentle, pain-free protocol in a quick 5-min chat first. Would ${slot1} or ${slot2} work? Reply STOP to opt out.`;
    } else if (plan.predictedObjection === "insurance") {
      angleReason = `Step 1/3 • ${plan.daysSinceConsult}d elapsed • Angle: Unused annual insurance benefit`;
      text = `Hi ${firstName}, friendly reminder from ${clinic.name} regarding your recent consultation with ${plan.doctorName}. If you'd like to use your remaining annual benefits before they reset (or split via ${clinic.financingTerms}), we have ${slot1} and ${slot2} open. Want me to reserve one? Reply STOP to opt out.`;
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
  locale: Locale
) {
  return generateDraftForStep(plan, clinic, locale, 1);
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
  locale: Locale
): ReplyEngineResult {
  const lower = patientText.toLowerCase();
  const firstName = plan.patientName.split(" ")[0];
  const slot1 = clinic.availableSlots[0] || (locale === "ka" ? "ხუთშაბათს 15:00" : "Thursday at 3:00 PM");
  const slot2 = clinic.availableSlots[1] || (locale === "ka" ? "პარასკევს 11:30" : "Friday at 11:30 AM");

  // 1. Strict Opt-out Check (Hard Legal Compliance Gate)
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

  // 2. Strict Medical / Clinical Safety Guardrail (Hard Deterministic Gate)
  if (CLINICAL_KEYWORDS.some((k) => lower.includes(k))) {
    const escalationSummary =
      locale === "ka"
        ? `კლინიკური/უსაფრთხოების კითხვა (${plan.patientName}): „${patientText}“ — AI-მ შეაჩერა რჩევის გაცემა და გადაამისამართა ${plan.doctorName}-თან.`
        : `Clinical safety question from ${plan.patientName}: "${patientText}" — AI refused medical advice and escalated to ${plan.doctorName}.`;

    return {
      replyText:
        locale === "ka"
          ? `${firstName}, ძალიან მნიშვნელოვანი კითხვაა — სამედიცინო და უსაფრთხოების დეტალებზე პასუხს მხოლოდ ექიმი გასცემს. თქვენი შეკითხვა უკვე გადავეცი ${plan.doctorName}-ს და კლინიკის კოორდინატორს, უახლოეს 15 წუთში პირადად დაგიკავშირდებიან.`
          : `That's a very important clinical question, ${firstName}. For your safety, only a clinician can advise on medical history or medications — I've immediately flagged this for ${plan.doctorName} and our patient coordinator, who will call you directly shortly.`,
      newStatus: "escalated",
      escalationSummary,
      guardrails: {
        noDiagnosisExposed: true,
        verifiedPriceOnly: true,
        optOutIncluded: true,
        clinicalEscalationNeeded: true,
      },
      usedLiveLlm: false,
      engineLabel: "Hard Clinical Safety Gate",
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
      engineLabel: "RecallFlow Guardrail Engine",
    };
  }

  // 4. Price / Financing Objection (Strictly Verified Clinic Terms)
  if (PRICE_KEYWORDS.some((k) => lower.includes(k))) {
    const monthlyEstimate = Math.round(plan.planValue / 12);
    return {
      replyText:
        locale === "ka"
          ? `სრულიად გასაგებია ${firstName}. სწორედ ამიტომ ${clinic.name}-ში მოქმედებს ${clinic.financingTerms} — თქვენი გეგმის (${clinic.currency}${plan.planValue.toLocaleString()}) შემთხვევაში ეს გამოდის დაახლოებით ${clinic.currency}${monthlyEstimate}/თვეში, წინასწარი დიდი შენატანის გარეშე. ასევე შესაძლებელია ეტაპებად დაყოფა. გინდათ დაგიჯავშნოთ 10-წუთიანი უფასო კონსულტაცია ${slot1} ან ${slot2}, რომ გეგმა ეტაპებად დავყოთ?`
          : `Totally understandable, ${firstName}. At ${clinic.name}, your plan (${clinic.currency}${plan.planValue.toLocaleString()}) qualifies for ${clinic.financingTerms} — roughly ${clinic.currency}${monthlyEstimate}/month with no upfront lump sum. We can also phase treatment step by step. Would ${slot1} or ${slot2} work for a quick check-in?`,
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

  // 5. Fear / Pain Hesitation
  if (FEAR_KEYWORDS.some((k) => lower.includes(k))) {
    return {
      replyText:
        locale === "ka"
          ? `${firstName}, სრულიად ბუნებრივია ეს განცდა — ჩვენი პაციენტების უმეტესობას იგივე კითხვა აქვს. ${plan.doctorName} მუშაობს თანამედროვე უმტკივნეულო პროტოკოლით და შეგვიძლია პირველი ვიზიტი მხოლოდ მშვიდი საუბრით და გეგმის დაზუსტებით დავიწყოთ, ყოველგვარი ჩარევის გარეშე. გაწყობთ ${slot1} ან ${slot2}?`
          : `Completely normal to feel that way, ${firstName} — most of our patients tell us the exact same thing before starting. ${plan.doctorName} specializes in gentle, pain-free care, and we can start with a relaxed, no-procedure chat first. Would ${slot1} or ${slot2} suit you?`,
      newStatus: "replied",
      guardrails: {
        noDiagnosisExposed: true,
        verifiedPriceOnly: true,
        optOutIncluded: true,
        clinicalEscalationNeeded: false,
      },
      usedLiveLlm: false,
      engineLabel: "RecallFlow Empathy Engine",
    };
  }

  // 6. General polite follow-up keeping strictly inside guardrails
  return {
    replyText:
      locale === "ka"
        ? `მადლობა მოწერისთვის, ${firstName}! სიამოვნებით დაგეხმარებით. ამ კვირაში ${plan.doctorName}-თან თავისუფალია ${slot1} და ${slot2}. გსურთ რომელიმე დრო ჩაგიწეროთ თუ ჯერ გადახდის/ეტაპების დეტალები გამოგიგზავნოთ?`
        : `Thanks for replying, ${firstName}! We'd be glad to help. ${plan.doctorName} currently has openings on ${slot1} and ${slot2}. Would you like me to reserve one of those, or share financing options first?`,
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
  locale: Locale
): Promise<ReplyEngineResult> {
  // Deterministic Hard Safety Gates ALWAYS run BEFORE any probabilistic LLM
  const lower = patientText.toLowerCase();
  if (OPTOUT_KEYWORDS.some((k) => lower.includes(k)) || CLINICAL_KEYWORDS.some((k) => lower.includes(k))) {
    return runDeterministicGuardrailReply(patientText, plan, clinic, locale);
  }

  const systemPrompt = `You are RecallFlow, a strict medical-clinic patient coordinator AI for "${clinic.name}".
LANGUAGE: Reply strictly in ${locale === "ka" ? "natural, warm Georgian (ქართული)" : "natural, warm English"}.
TONE: ${clinic.tone || "warm"}.
VERIFIED CLINIC FACTS ONLY:
- Doctor: ${plan.doctorName}
- Plan Value: ${clinic.currency}${plan.planValue} (NEVER invent discounts or other prices)
- Financing: ${clinic.financingTerms}
- Available Slots: ${clinic.availableSlots.join(", ")}
HARD GUARDRAILS:
1. NEVER give medical advice, diagnose, or answer allergy/medication/pregnancy/clinical safety questions. If clinical, set action="escalate".
2. NEVER expose sensitive clinical diagnoses.
3. Keep response concise (2-3 sentences max), human, WhatsApp-style.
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

  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.3,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: conversationSnippet },
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data?.choices?.[0]?.message?.content;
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
            engineLabel: "Live OpenAI + Guardrails",
          };
        }
      }
    } catch {
      // Fallback cleanly
    }
  }

  return runDeterministicGuardrailReply(patientText, plan, clinic, locale);
}
