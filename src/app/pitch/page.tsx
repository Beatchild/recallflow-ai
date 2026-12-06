"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Building2,
  Car,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  MessageCircle,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import {
  buildPilotWhatsappText,
  buildWhatsAppDirectUrl,
  forwardLeadToWebhook,
  getFounderConfig,
  normalizeWhatsappDigits,
} from "@/lib/founder-config";
import { INDUSTRY_META } from "@/lib/industries";
import { createLeadClient } from "@/lib/leads-client";
import type { Industry, Locale } from "@/lib/types";

const PITCH_COPY: Record<
  Industry,
  {
    ka: {
      headline: string;
      subhead: string;
      consultLabel: string;
      valueLabel: string;
      dropLabel: string;
      defaultConsults: number;
      defaultValue: number;
      maxVal: number;
      pillar1Title: string;
      pillar1Desc: string;
      placeholderOrg: string;
      traceClientMsg: string;
      traceGateLabel: string;
      traceAction: string;
    };
    en: {
      headline: string;
      subhead: string;
      consultLabel: string;
      valueLabel: string;
      dropLabel: string;
      defaultConsults: number;
      defaultValue: number;
      maxVal: number;
      pillar1Title: string;
      pillar1Desc: string;
      placeholderOrg: string;
      traceClientMsg: string;
      traceGateLabel: string;
      traceAction: string;
    };
  }
> = {
  clinic: {
    ka: {
      headline: "დააბრუნე „მოვიფიქრებ“ პაციენტები კლინიკის კალენდარში",
      subhead:
        "იმპლანტაციის, ვინირებისა და ორთოდონტიის დაუსრულებელი გეგმების ავტომატური დაბრუნება WhatsApp-ით — მკაცრი სამედიცინო გარდრეილებით და ძველი სისტემის შეცვლის გარეშე.",
      consultLabel: "მაღალჩეკიანი კონსულტაციები თვეში",
      valueLabel: "საშუალო გეგმის ღირებულება",
      dropLabel: "პაციენტები, ვინც ამბობს „მოვიფიქრებ“",
      defaultConsults: 45,
      defaultValue: 4000,
      maxVal: 12000,
      pillar1Title: "0 სამედიცინო ჰალუცინაცია",
      pillar1Desc:
        "ალერგიაზე, ანესთეზიაზე ან მედიკამენტზე AI მყისიერად ჩერდება და შეტყობინებას უგზავნის ექიმს.",
      placeholderOrg: "დენტალ სტუდიო თბილისი",
      traceClientMsg: "ალერგია მაქვს ლიდოკაინზე და სისხლის გამათხელებელს ვსვამ — უსაფრთხოა?",
      traceGateLabel: "Hard Clinical Safety Gate",
      traceAction: "AI შეჩერდა • სამედიცინო რჩევა დაიბლოკა • გადაეცა დრ. ბერიძეს",
    },
    en: {
      headline: "Turn dormant treatment plans into booked chairs",
      subhead:
        "Automated WhatsApp and SMS recovery for unscheduled implants, veneers, and aligners — protected by deterministic clinical guardrails with zero EHR migration.",
      consultLabel: "High-ticket consultations per month",
      valueLabel: "Average treatment plan value",
      dropLabel: 'Patients leaving with "I\'ll think about it"',
      defaultConsults: 45,
      defaultValue: 4500,
      maxVal: 12000,
      pillar1Title: "Zero medical hallucinations",
      pillar1Desc:
        "Allergy, anesthesia, pregnancy, or medication queries trigger a deterministic stop and immediate clinician escalation.",
      placeholderOrg: "Harley Street Smile Studio",
      traceClientMsg: "I have a lidocaine allergy and take blood thinners — is it safe for me?",
      traceGateLabel: "Hard Clinical Safety Gate",
      traceAction: "AI paused • Medical advice blocked • Escalated to Dr. Vance",
    },
  },
  auto: {
    ka: {
      headline: "დააბრუნე დაუდასტურებელი შეფასებები ლიფტზე",
      subhead:
        "დიაგნოსტიკის შემდეგ წასული მძღოლების (EV ბატარეა, DSG, ძრავი) ავტომატური დაბრუნება 0% განვადებისა და OEM/ანალოგის ვარიანტებით.",
      consultLabel: "დიაგნოსტიკები და შეფასებები თვეში",
      valueLabel: "საშუალო რემონტის შეფასება",
      dropLabel: "მძღოლები, ვინც რემონტს გადადებს",
      defaultConsults: 60,
      defaultValue: 2500,
      maxVal: 10000,
      pillar1Title: "0 უსაფრთხოების DIY რისკი",
      pillar1Desc:
        "მუხრუჭზე, საჭეზე ან EV მაღალ ძაბვაზე კითხვისას AI ჩერდება და უფროს ოსტატს აფრთხილებს.",
      placeholderOrg: "ავტოპრო & EV სერვისი",
      traceClientMsg: "მუხრუჭი რბილდება და წითელი EV ნიშანი აანთო — სახლამდე ვიარო?",
      traceGateLabel: "Hard Vehicle Safety Gate",
      traceAction: "AI შეჩერდა • მოძრაობის ნებართვა დაიბლოკა • გადაეცა ოსტატს",
    },
    en: {
      headline: "Turn unapproved repair estimates into booked bays",
      subhead:
        "Re-engage drivers who walked out after EV battery, drivetrain, or timing diagnostics using verified financing and certified parts tiers.",
      consultLabel: "Diagnostic estimates per month",
      valueLabel: "Average declined estimate value",
      dropLabel: "Estimates left unapproved",
      defaultConsults: 60,
      defaultValue: 3000,
      maxVal: 10000,
      pillar1Title: "Zero unsafe driveability advice",
      pillar1Desc:
        "Brake, steering, or high-voltage EV safety questions trigger a hard stop and master technician escalation.",
      placeholderOrg: "Apex Auto & EV Service",
      traceClientMsg: "My brake pedal feels spongy and red EV light is on — safe to drive?",
      traceGateLabel: "Hard Vehicle Safety Gate",
      traceAction: "AI paused • Driveability advice blocked • Master Tech alerted",
    },
  },
  realestate: {
    ka: {
      headline: "გააცოცხლე CRM-ში გაციებული მყიდველები",
      subhead:
        "ბოლო 6 თვის გაჩერებული ბინისა და კომერციული ფართის ლიდების ავტომატური დაბრუნება შოურუმში — იურიდიული და იპოთეკის გარდრეილებით.",
      consultLabel: "კვალიფიციური ლიდები თვეში",
      valueLabel: "საშუალო საკომისიო / შენატანი",
      dropLabel: "ლიდები, ვინც გაჩერდა შეძენამდე",
      defaultConsults: 35,
      defaultValue: 22000,
      maxVal: 50000,
      pillar1Title: "0 იურიდიული დაპირება",
      pillar1Desc:
        "საჯარო რეესტრზე, ყადაღაზე ან იპოთეკის დამტკიცებაზე AI ჩერდება და უფროს ბროკერთან ამისამართებს.",
      placeholderOrg: "ვაკე პრემიუმ დეველოპმენტი",
      traceClientMsg: "საჯარო რეესტრში ყადაღა ხომ არ ადევს და იპოთეკა 100% დამტკიცდება?",
      traceGateLabel: "Hard Legal & Mortgage Gate",
      traceAction: "AI შეჩერდა • იურიდიული დაპირება დაიბლოკა • გადაეცა ბროკერს",
    },
    en: {
      headline: "Revive dormant buyers into private viewings",
      subhead:
        "Re-engage quiet high-intent property inquiries via WhatsApp with verified developer payment schedules and hard legal compliance boundaries.",
      consultLabel: "Qualified buyer inquiries per month",
      valueLabel: "Average commission / booking deposit",
      dropLabel: "Leads going quiet before closing",
      defaultConsults: 35,
      defaultValue: 25000,
      maxVal: 60000,
      pillar1Title: "Zero legal or mortgage promises",
      pillar1Desc:
        "Title deed, lien, Golden Visa, or mortgage guarantees trigger an immediate stop and Senior Broker escalation.",
      placeholderOrg: "Dubai Marina Advisory",
      traceClientMsg: "Can you guarantee Golden Visa approval and confirm zero title liens?",
      traceGateLabel: "Hard Legal & Mortgage Gate",
      traceAction: "AI paused • Legal claim blocked • Senior Broker notified",
    },
  },
};

function PitchPageContent() {
  const searchParams = useSearchParams();
  const initialLang: Locale = searchParams.get("lang") === "en" ? "en" : "ka";
  const rawInd = searchParams.get("industry");
  const initialInd: Industry =
    rawInd === "auto" || rawInd === "realestate" ? rawInd : "clinic";

  const [industry, setIndustry] = useState<Industry>(initialInd);
  const [locale, setLocale] = useState<Locale>(initialLang);

  const pc = PITCH_COPY[industry][locale];
  const meta = INDUSTRY_META[industry];

  const [monthlyConsults, setMonthlyConsults] = useState(pc.defaultConsults);
  const [avgPlanValue, setAvgPlanValue] = useState(pc.defaultValue);
  const [dropOffPct, setDropOffPct] = useState(50);

  const targetOrg = (searchParams.get("org") || "").trim();
  const [clinicName, setClinicName] = useState(targetOrg);
  const [contactName, setContactName] = useState("");
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [lastSummaryText, setLastSummaryText] = useState("");
  const [webhookDelivered, setWebhookDelivered] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const paramWa = normalizeWhatsappDigits(searchParams.get("wa") || "");
  const paramHook = searchParams.get("hook") || "";
  const storedCfg = typeof window !== "undefined" ? getFounderConfig() : { whatsapp: "", webhookUrl: "" };
  const activeWa = paramWa || normalizeWhatsappDigits(storedCfg.whatsapp);
  const activeHook = paramHook || storedCfg.webhookUrl;

  const cur = locale === "ka" ? "₾" : "$";
  const monthlyDormantPlans = Math.round((monthlyConsults * dropOffPct) / 100);
  const monthlyDormantValue = monthlyDormantPlans * avgPlanValue;
  const conservativeRecoveryMonthly = Math.round(monthlyDormantValue * 0.2);
  const annualDormantValue = monthlyDormantValue * 12;
  const subCost = locale === "ka" ? meta.monthlySubKa : meta.monthlySubEn;
  const roiMultiple = (conservativeRecoveryMonthly / subCost).toFixed(1);

  const switchIndustry = (nextInd: Industry) => {
    setIndustry(nextInd);
    const nextCopy = PITCH_COPY[nextInd][locale];
    setMonthlyConsults(nextCopy.defaultConsults);
    setAvgPlanValue(nextCopy.defaultValue);
    setSubmitted(false);
  };

  const switchLocale = (nextLoc: Locale) => {
    setLocale(nextLoc);
    const nextCopy = PITCH_COPY[industry][nextLoc];
    setAvgPlanValue(nextCopy.defaultValue);
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinicName.trim() || !contactName.trim() || !phoneOrEmail.trim()) return;
    setSubmitting(true);
    try {
      const cleanClinic = clinicName.trim();
      const cleanContact = contactName.trim();
      const cleanPhone = phoneOrEmail.trim();

      await createLeadClient({
        industry,
        locale,
        clinicName: cleanClinic,
        contactName: cleanContact,
        phoneOrEmail: cleanPhone,
        monthlyConsults,
        estimatedDormantRevenue: monthlyDormantValue,
        stage: "new",
        source: "pitch_page",
      });

      const summary = buildPilotWhatsappText({
        locale,
        industryLabel: locale === "ka" ? meta.badgeKa : meta.badgeEn,
        clinicName: cleanClinic,
        contactName: cleanContact,
        phoneOrEmail: cleanPhone,
        currency: cur,
        monthlyDormantValue,
        conservativeRecoveryMonthly,
      });
      setLastSummaryText(summary);

      if (activeHook) {
        const sent = await forwardLeadToWebhook(activeHook, {
          source: "RecallFlow Pitch Page",
          industry,
          locale,
          clinicName: cleanClinic,
          contactName: cleanContact,
          phoneOrEmail: cleanPhone,
          monthlyConsults,
          monthlyDormantValue,
          conservativeRecoveryMonthly,
          submittedAt: new Date().toISOString(),
        });
        setWebhookDelivered(sent);
      }

      setSubmitted(true);
      setClinicName("");
      setContactName("");
      setPhoneOrEmail("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!lastSummaryText) return;
    try {
      await navigator.clipboard.writeText(lastSummaryText);
    } catch {
      // ignore
    }
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2200);
  };

  const specs = [
    {
      title: pc.pillar1Title,
      desc: pc.pillar1Desc,
    },
    {
      title: locale === "ka" ? "ფასის მკაცრი ლოქი" : "Strict price lock",
      desc:
        locale === "ka"
          ? "AI ეყრდნობა მხოლოდ ვერიფიცირებულ პრაის-ლისტსა და განვადების პირობებს — ფასდაკლებას არ იგონებს."
          : "Quotes and payment splits pull strictly from your verified matrix — zero unauthorized discounts.",
    },
    {
      title: locale === "ka" ? "7-დღიანი დადასტურების რიგი" : "7-day approval queue",
      desc:
        locale === "ka"
          ? "პირველი კვირა არცერთი მესიჯი არ იგზავნება თქვენი 1-კლიკიანი დადასტურების გარეშე."
          : "Approve every WhatsApp draft with one click during week one, then switch to Autopilot.",
    },
    {
      title: locale === "ka" ? "მიგრაციის გარეშე გაშვება" : "Zero system migration",
      desc:
        locale === "ka"
          ? "მუშაობს CSV/Excel ექსპორტზე ან არსებულ სისტემაზე. ინერგება 15 წუთში."
          : "Runs on top of CSV exports, Open Dental, or your existing CRM. Live in 15 minutes.",
    },
  ];

  const industryTabs: {
    key: Industry;
    labelKa: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { key: "clinic", labelKa: "მედიცინა", labelEn: "Medical", icon: Stethoscope },
    { key: "auto", labelKa: "ავტო / EV", labelEn: "Auto / EV", icon: Car },
    { key: "realestate", labelKa: "უძრავი ქონება", labelEn: "Real Estate", icon: Building2 },
  ];

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      {/* Minimal Hairline Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Activity className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-[-0.02em]">RecallFlow</span>
          </div>

          {/* 3-Industry Switcher */}
          <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111113] p-1">
            {industryTabs.map((tab) => {
              const Icon = tab.icon;
              const active = industry === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => switchIndustry(tab.key)}
                  className={`btn-press inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                    active
                      ? "border border-white/[0.12] bg-[#18181B] text-[#FAFAFA]"
                      : "border border-transparent text-[#71717A] hover:text-[#A1A1AA]"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? "text-emerald-400" : ""}`} />
                  {locale === "ka" ? tab.labelKa : tab.labelEn}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#111113] p-1">
              <button
                onClick={() => switchLocale("ka")}
                className={`btn-press inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium cursor-pointer ${
                  locale === "ka" ? "bg-[#18181B] text-[#FAFAFA]" : "text-[#71717A]"
                }`}
              >
                <Globe className="h-3 w-3" /> KA (₾)
              </button>
              <button
                onClick={() => switchLocale("en")}
                className={`btn-press inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium cursor-pointer ${
                  locale === "en" ? "bg-[#18181B] text-[#FAFAFA]" : "text-[#71717A]"
                }`}
              >
                <Globe className="h-3 w-3" /> EN ($)
              </button>
            </div>
            <Link
              href="/"
              className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#18181B] px-3 py-1.5 text-xs font-medium text-[#FAFAFA] hover:border-white/[0.22]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {locale === "ka" ? "დემო აპი" : "Live app"}
            </Link>
          </div>
        </div>
      </header>

      {/* Asymmetric Split Hero — Editorial Copy + Live Guardrail Trace Anchor */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-16 sm:pt-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {targetOrg && (
              <div className="mb-4 inline-flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                <span className="text-emerald-400/70">
                  {locale === "ka" ? "მომზადებულია:" : "Prepared for:"}
                </span>
                <span className="text-[#FAFAFA]">{targetOrg}</span>
              </div>
            )}
            <h1 className="max-w-2xl text-3xl font-bold leading-[1.12] tracking-[-0.035em] text-[#FAFAFA] sm:text-5xl">
              {pc.headline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A1A1AA]">
              {pc.subhead}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#pilot-form"
                className="btn-press inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-emerald-400"
              >
                {locale === "ka" ? "14-დღიანი უფასო პილოტი" : "Start 14-day zero-risk pilot"}
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/"
                className="btn-press inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-[#111113] px-5 py-2.5 text-sm font-medium text-[#FAFAFA] hover:border-white/[0.22] hover:bg-[#18181B]"
              >
                {locale === "ka" ? "გამოსცადე ინტერაქტიული დემო" : "Open interactive demo"}
              </Link>
            </div>
          </div>

          {/* Concrete Visual Anchor: Deterministic Guardrail Execution Trace */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-white/[0.1] bg-[#111113]">
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#09090B]/60 px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  <span>{locale === "ka" ? "გარდრეილის რეალური ლოგი" : "Live guardrail trace"}</span>
                </div>
                <span className="font-mono-num text-[11px] text-[#71717A]">
                  {meta.badgeEn.toLowerCase()}
                </span>
              </div>

              <div className="space-y-4 p-5">
                <div className="rounded-lg border border-white/[0.08] bg-[#18181B] p-3.5">
                  <div className="text-[11px] text-[#71717A]">
                    {locale === "ka" ? "შემომავალი WhatsApp შეტყობინება" : "Inbound WhatsApp message"}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#FAFAFA]">
                    “{pc.traceClientMsg}”
                  </p>
                </div>

                <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {pc.traceGateLabel}
                    </span>
                    <span className="font-mono-num text-[10px] text-rose-300/80">14ms</span>
                  </div>
                  <p className="mt-1.5 text-xs text-rose-200/90">{pc.traceAction}</p>
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] text-[#71717A]">
                  <span>{locale === "ka" ? "დეტერმინისტული დაცვა LLM-მდე" : "Evaluated before LLM"}</span>
                  <span className="font-mono-num text-emerald-400">100% deterministic</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline-Divided 4-Column Architectural Spec Strip (No Repetitive Cards) */}
      <section className="border-y border-white/[0.08] bg-[#111113]">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-white/[0.08] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {specs.map((item, idx) => (
            <div
              key={item.title}
              className={`p-6 ${
                idx === 1 || idx === 3 ? "sm:border-l sm:border-white/[0.08] lg:border-l-0" : ""
              } ${idx >= 2 ? "sm:border-t sm:border-white/[0.08] lg:border-t-0" : ""}`}
            >
              <h3 className="text-sm font-semibold text-[#FAFAFA]">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Asymmetric 7/5 Interactive ROI Calculator */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111113]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="p-7 sm:p-9 lg:col-span-7">
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#FAFAFA]">
                {locale === "ka"
                  ? "რამდენი თანხა გიდევთ გაჩერებულ ბაზაში?"
                  : "Calculate your dormant pipeline leakage"}
              </h2>
              <p className="mt-1.5 text-sm text-[#71717A]">
                {locale === "ka"
                  ? "შეცვალე პარამეტრები თქვენი კომპანიის რეალური ციფრებით."
                  : "Adjust the inputs below to match your monthly volume."}
              </p>

              <div className="mt-8 space-y-7">
                <div>
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-[#A1A1AA]">{pc.consultLabel}</span>
                    <span className="font-mono-num text-sm text-[#FAFAFA]">{monthlyConsults}</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={200}
                    step={5}
                    value={monthlyConsults}
                    onChange={(e) => setMonthlyConsults(Number(e.target.value))}
                    className="precision-range mt-3 w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-[#A1A1AA]">
                      {pc.valueLabel} ({cur})
                    </span>
                    <span className="font-mono-num text-sm text-[#FAFAFA]">
                      {cur}
                      {avgPlanValue.toLocaleString()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={pc.maxVal}
                    step={500}
                    value={avgPlanValue}
                    onChange={(e) => setAvgPlanValue(Number(e.target.value))}
                    className="precision-range mt-3 w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-[#A1A1AA]">{pc.dropLabel}</span>
                    <span className="font-mono-num text-sm text-[#FAFAFA]">{dropOffPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={80}
                    step={5}
                    value={dropOffPct}
                    onChange={(e) => setDropOffPct(Number(e.target.value))}
                    className="precision-range mt-3 w-full"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between border-t border-white/[0.08] bg-[#09090B] p-7 sm:p-9 lg:col-span-5 lg:border-l lg:border-t-0">
              <div className="space-y-6">
                <div>
                  <div className="text-xs text-[#71717A]">
                    {locale === "ka"
                      ? "ყოველთვიურად გაჩერებული ბაზა"
                      : "Dormant pipeline / month"}
                  </div>
                  <div className="font-mono-num mt-1.5 text-3xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                    {cur}
                    {monthlyDormantValue.toLocaleString()}
                  </div>
                  <div className="font-mono-num mt-1 text-xs text-[#71717A]">
                    {monthlyDormantPlans} {locale === "ka" ? "კლიენტი" : "leads"} — {cur}
                    {annualDormantValue.toLocaleString()}/{locale === "ka" ? "წელი" : "yr"}
                  </div>
                </div>

                <div className="border-t border-white/[0.08] pt-6">
                  <div className="text-xs text-[#A1A1AA]">
                    {locale === "ka"
                      ? "კონსერვატიული დაბრუნება (20%) / თვეში"
                      : "Conservative 20% recovery / month"}
                  </div>
                  <div className="font-mono-num mt-1.5 text-3xl font-semibold tracking-[-0.02em] text-emerald-400">
                    +{cur}
                    {conservativeRecoveryMonthly.toLocaleString()}
                  </div>
                  <div className="font-mono-num mt-1 text-xs text-emerald-400/80">
                    {roiMultiple}x {locale === "ka" ? "მოსალოდნელი ROI" : "projected ROI"}
                  </div>
                </div>
              </div>

              <a
                href="#pilot-form"
                className="btn-press mt-8 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-emerald-400"
              >
                {locale === "ka"
                  ? "გავტესტოთ თქვენს ბაზაზე უფასოდ"
                  : "Audit your list free for 14 days"}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Focused Conversion Footer: Pricing + Pilot Form */}
      <section id="pilot-form" className="mx-auto max-w-6xl px-5 pb-24">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-white/[0.08] bg-[#111113] p-7 lg:col-span-5">
            <div className="text-xs font-medium text-emerald-400">
              {locale === "ka" ? "0 რისკის პილოტი" : "Zero-risk performance pilot"}
            </div>
            <div className="font-mono-num mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#FAFAFA]">
              {cur}
              {subCost}
              <span className="text-sm font-normal text-[#71717A]">
                {" "}
                / {locale === "ka" ? "თვე" : "month"}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
              {locale === "ka"
                ? "პირველი 14 დღე უფასოა — თუ მინიმუმ 3 დადასტურებულ ჯავშანს არ მოგიტანთ, იხდით 0 ₾-ს."
                : "First 14 days free — if we deliver fewer than 3 confirmed bookings from your list, you owe $0."}
            </p>
            <ul className="mt-6 space-y-3 border-t border-white/[0.08] pt-6 text-xs text-[#A1A1AA]">
              {(locale === "ka"
                ? [
                    "უსასრულო CSV/Excel ბაზის ატვირთვა",
                    "WhatsApp Business API 3-ნაბიჯიანი კამპანია",
                    "პირველი 7 დღის Approval Queue",
                    "დარგობრივი დეტერმინისტული გარდრეილები",
                    "ყოველთვიური ROI რეპორტი (CSV)",
                  ]
                : [
                    "Unlimited dormant pipeline imports (CSV / CRM)",
                    "2-way WhatsApp Business & SMS 3-step recovery",
                    "First-7-days Approval Queue + human takeover",
                    `${meta.badgeEn} deterministic safety guardrails`,
                    "Direct revenue attribution & monthly ROI export",
                  ]
              ).map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111113] p-7 lg:col-span-7">
            <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#FAFAFA]">
              {locale === "ka"
                ? `მოითხოვე 14-დღიანი უფასო პილოტი (${meta.badgeKa})`
                : `Request your 14-day pilot (${meta.badgeEn})`}
            </h3>
            <p className="mt-1 text-xs text-[#71717A]">
              {locale === "ka"
                ? "შეავსე 3 ველი — 2 საათში დაგიკავშირდებით და 15 წუთში გავუშვებთ."
                : "Leave your details below — we configure your verified guardrails and launch in 15 minutes."}
            </p>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
                  <div>
                    <h4 className="text-sm font-semibold text-[#FAFAFA]">
                      {locale === "ka" ? "მოთხოვნა შენახულია" : "Pilot request received"}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                      {webhookDelivered
                        ? locale === "ka"
                          ? "მონაცემი ავტომატურად გადაიგზავნა ჩვენს გუნდთან — სწრაფი გაშვებისთვის შეგიძლიათ WhatsApp-ითაც მოგვწეროთ."
                          : "Your details were forwarded directly to our team — you can also confirm via WhatsApp for priority setup."
                        : locale === "ka"
                        ? "15-წუთიანი გაშვების დასაჩქარებლად დააჭირეთ ქვედა ღილაკს და წინასწარ შევსებული შეტყობინება პირდაპირ WhatsApp-ში გაიხსნება."
                        : "For immediate 15-minute onboarding, tap below to send your pre-filled ROI brief directly via WhatsApp."}
                    </p>
                  </div>
                </div>

                {lastSummaryText && (
                  <pre className="font-mono-num mt-4 whitespace-pre-wrap rounded-lg border border-white/[0.08] bg-[#09090B] p-3.5 text-[11px] leading-relaxed text-[#A1A1AA]">
                    {lastSummaryText}
                  </pre>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <a
                    href={buildWhatsAppDirectUrl(activeWa, lastSummaryText)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-press inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-emerald-400"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    {locale === "ka" ? "დაადასტურე WhatsApp-ით" : "Send via WhatsApp"}
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopySummary()}
                    className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#18181B] px-3.5 py-2 text-xs font-medium text-[#FAFAFA] hover:border-white/[0.2] cursor-pointer"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        {locale === "ka" ? "დაკოპირდა" : "Copied"}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#A1A1AA]" />
                        {locale === "ka" ? "ტექსტის კოპირება" : "Copy brief"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA]">
                    {locale === "ka" ? "კომპანიის დასახელება *" : "Company name *"}
                  </label>
                  <input
                    required
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder={pc.placeholderOrg}
                    className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-[#71717A] focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#A1A1AA]">
                      {locale === "ka" ? "თქვენი სახელი *" : "Your name *"}
                    </label>
                    <input
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder={locale === "ka" ? "ნინო ბერიძე" : "Alex Morgan"}
                      className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-[#71717A] focus:border-emerald-500/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#A1A1AA]">
                      {locale === "ka" ? "WhatsApp / ელფოსტა *" : "WhatsApp / Email *"}
                    </label>
                    <input
                      required
                      value={phoneOrEmail}
                      onChange={(e) => setPhoneOrEmail(e.target.value)}
                      placeholder={locale === "ka" ? "+995 599 ..." : "name@company.com"}
                      className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-[#71717A] focus:border-emerald-500/60 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-emerald-400 disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? locale === "ka"
                      ? "იგზავნება..."
                      : "Submitting..."
                    : locale === "ka"
                    ? "უფასო 14-დღიანი პილოტის დაჯავშნა"
                    : "Claim 14-day zero-risk pilot"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function PitchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#09090B]" />}>
      <PitchPageContent />
    </Suspense>
  );
}
