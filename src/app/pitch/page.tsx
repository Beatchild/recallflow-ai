"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Building2,
  Calculator,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Globe,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { INDUSTRY_META } from "@/lib/industries";
import type { Industry, Locale } from "@/lib/types";

const PITCH_COPY: Record<
  Industry,
  {
    ka: {
      eyebrow: string;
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
    };
    en: {
      eyebrow: string;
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
    };
  }
> = {
  clinic: {
    ka: {
      eyebrow: "სტომატოლოგიური & ესთეტიკური კლინიკებისთვის • საქართველო & გლობალური",
      headline: "დააბრუნე „მოვიფიქრებ“ პაციენტები კლინიკის კალენდარში ავტომატურად",
      subhead:
        "ყოველ კლინიკას ბაზაში უდევს ათიათასობით ლარის დაუსრულებელი იმპლანტაციის, ვინირებისა და ორთოდონტიის გეგმა. RecallFlow AI უსაფრთხო სამედიცინო გარდრეილებით აბრუნებს მათ WhatsApp-ით.",
      consultLabel: "მაღალჩეკიანი კონსულტაციები თვეში",
      valueLabel: "საშუალო გეგმის ღირებულება",
      dropLabel: "პაციენტები, ვინც ამბობს „მოვიფიქრებ“ (%)",
      defaultConsults: 45,
      defaultValue: 4200,
      maxVal: 12000,
      pillar1Title: "0 სამედიცინო ჰალუცინაცია",
      pillar1Desc:
        "ალერგიაზე, ანესთეზიაზე ან მედიკამენტზე AI მყისიერად ჩერდება და 1-წინადადებიან შეტყობინებას უგზავნის ექიმს.",
      placeholderOrg: "მაგ. დენტალ სტუდიო თბილისი",
    },
    en: {
      eyebrow: "For Private Dental & Aesthetic Clinics • UK, UAE, EU & Global",
      headline: "Turn Dormant Treatment Plans Into Booked Chairs Automatically",
      subhead:
        "Every private clinic sits on $150k+ of unscheduled implants, veneers, and Invisalign plans. RecallFlow re-engages them via WhatsApp/SMS with strict medical guardrails — zero EHR migration.",
      consultLabel: "High-ticket consultations per month",
      valueLabel: "Average treatment plan value",
      dropLabel: 'Patients who leave saying "I\'ll think about it" (%)',
      defaultConsults: 45,
      defaultValue: 4500,
      maxVal: 12000,
      pillar1Title: "Zero Medical Hallucinations",
      pillar1Desc:
        "Any question about allergies, anesthesia, pregnancy, or meds triggers a hard deterministic stop and instant clinician escalation.",
      placeholderOrg: "e.g. Harley Street Smile Studio",
    },
  },
  auto: {
    ka: {
      eyebrow: "ავტოსერვისების & EV ცენტრებისთვის • საქართველო & გლობალური",
      headline: "დააბრუნე დაუდასტურებელი რემონტის შეფასებები ლიფტზე ავტომატურად",
      subhead:
        "მძღოლების 40%+ დიაგნოსტიკის შემდეგ ისმენს ფასს (EV ბატარეა, DSG, ძრავი) და მიდის „მოვიფიქრებ“-ით. RecallFlow AI ეტაპობრივი ვარიანტებითა და 0% განვადებით აბრუნებს მათ სერვისში.",
      consultLabel: "დიაგნოსტიკები / შეფასებები თვეში",
      valueLabel: "საშუალო რემონტის შეფასება",
      dropLabel: "მძღოლები, ვინც რემონტს გადადებს (%)",
      defaultConsults: 60,
      defaultValue: 2600,
      maxVal: 10000,
      pillar1Title: "0 უსაფრთხოების DIY რისკი",
      pillar1Desc:
        "მუხრუჭზე, საჭეზე ან EV მაღალ ძაბვაზე კითხვისას AI მყისიერად ჩერდება და უფროს ოსტატს აფრთხილებს.",
      placeholderOrg: "მაგ. ავტოპრო & EV სერვისი",
    },
    en: {
      eyebrow: "For Auto Repair & EV Service Centers • UK, UAE, EU & Global",
      headline: "Turn Unapproved Repair Estimates Into Booked Service Bays",
      subhead:
        "Over 40% of high-margin diagnostics (EV batteries, transmissions, timing kits) walk out the door unapproved. RecallFlow follows up with verified financing & parts tiers automatically.",
      consultLabel: "Diagnostic estimates per month",
      valueLabel: "Average declined estimate value",
      dropLabel: "Estimates left unapproved (%)",
      defaultConsults: 60,
      defaultValue: 2800,
      maxVal: 10000,
      pillar1Title: "Zero Unsafe Driveability Advice",
      pillar1Desc:
        "Brake, steering, or high-voltage EV safety questions trigger a hard stop and instant escalation to your Master Technician.",
      placeholderOrg: "e.g. Apex Auto & EV Service",
    },
  },
  realestate: {
    ka: {
      eyebrow: "დეველოპერების & უძრავი ქონების სააგენტოებისთვის • საქართველო & გლობალური",
      headline: "გააცოცხლე CRM-ში „გაციებული“ მყიდველები და დაჯავშნე ვიზიტები შოურუმში",
      subhead:
        "თქვენს ბაზაში უდევს ასობით ლიდი, ვინც 2–6 თვის წინ დაინტერესდა ბინით და გაჩერდა. RecallFlow AI განახლებული შიდა განვადების პირობით აბრუნებს მათ შეხვედრაზე — გაყიდვების გუნდის დატვირთვის გარეშე.",
      consultLabel: "შემოსული კვალიფიციური ლიდები თვეში",
      valueLabel: "საშუალო საკომისიო / შენატანი",
      dropLabel: "ლიდები, ვინც გაჩერდა შეძენამდე (%)",
      defaultConsults: 35,
      defaultValue: 22000,
      maxVal: 50000,
      pillar1Title: "0 იურიდიული/იპოთეკის დაპირება",
      pillar1Desc:
        "საჯარო რეესტრზე, ყადაღაზე ან ბანკის იპოთეკის გარანტიაზე AI მყისიერად ჩერდება და უფროს ბროკერთან ამისამართებს.",
      placeholderOrg: "მაგ. ვაკე პრემიუმ დეველოპმენტი",
    },
    en: {
      eyebrow: "For Developers & Luxury Property Brokerages • Dubai, UK & Global",
      headline: "Revive Dormant Property Leads Into Booked Private Viewings",
      subhead:
        "Hundreds of high-intent buyers go quiet after an initial tour or brochure request. RecallFlow re-engages your cold CRM pipeline via WhatsApp with verified payment plans and zero legal liability.",
      consultLabel: "Qualified buyer inquiries per month",
      valueLabel: "Average commission / booking deposit",
      dropLabel: "Leads going quiet before closing (%)",
      defaultConsults: 35,
      defaultValue: 25000,
      maxVal: 60000,
      pillar1Title: "Zero Legal or Mortgage Promises",
      pillar1Desc:
        "Title deed, lien, Golden Visa, or mortgage approval questions trigger a hard stop and immediate Senior Broker escalation.",
      placeholderOrg: "e.g. Dubai Marina Advisory",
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

  const [clinicName, setClinicName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          industry,
          locale,
          clinicName,
          contactName,
          phoneOrEmail,
          monthlyConsults,
          estimatedDormantRevenue: monthlyDormantValue,
        }),
      });
      if (res.ok) {
        setSubmitted(true);
        setClinicName("");
        setContactName("");
        setPhoneOrEmail("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const pillars = [
    {
      icon: ShieldAlert,
      title: pc.pillar1Title,
      desc: pc.pillar1Desc,
    },
    {
      icon: Lock,
      title: locale === "ka" ? "ფასის მკაცრი ლოქი" : "Strict Verified Price Lock",
      desc:
        locale === "ka"
          ? "AI ეყრდნობა მხოლოდ თქვენს ვერიფიცირებულ ფასებსა და განვადების პირობებს — ფასდაკლებას არასდროს იგონებს."
          : "AI strictly cites only your verified quotes and financing terms — never invents unauthorized discounts.",
    },
    {
      icon: ClipboardCheck,
      title: locale === "ka" ? "პირველი 7 დღის Approval Queue" : "First-7-Days Approval Queue",
      desc:
        locale === "ka"
          ? "არცერთი მესიჯი არ იგზავნება თქვენი 1-კლიკიანი დადასტურების გარეშე, სანამ 100%-ით არ დარწმუნდებით."
          : "Review and approve every WhatsApp/SMS draft in 1 click until you trust the tone 100%, then flip to Autopilot.",
    },
    {
      icon: ShieldCheck,
      title: locale === "ka" ? "ძველი სისტემის შეცვლის გარეშე" : "Zero CRM Migration Needed",
      desc:
        locale === "ka"
          ? "მუშაობს უბრალო CSV/Excel ექსპორტზე ან არსებულ პროგრამაზე. ინერგება 15 წუთში."
          : "Sits cleanly on top of Excel/CSV exports or your existing software. Go live in 15 minutes.",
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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <span className="text-base font-extrabold tracking-tight">
              RecallFlow <span className="text-teal-700">AI</span>
            </span>
          </div>

          {/* 3-Industry Switcher */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {industryTabs.map((tab) => {
              const Icon = tab.icon;
              const active = industry === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => switchIndustry(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active ? "bg-teal-700 text-white shadow-xs" : "text-slate-600 hover:bg-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {locale === "ka" ? tab.labelKa : tab.labelEn}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                onClick={() => switchLocale("ka")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  locale === "ka" ? "bg-white text-teal-900 shadow-xs" : "text-slate-500"
                }`}
              >
                <Globe className="h-3 w-3" /> KA (₾)
              </button>
              <button
                onClick={() => switchLocale("en")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                  locale === "en" ? "bg-white text-teal-900 shadow-xs" : "text-slate-500"
                }`}
              >
                <Globe className="h-3 w-3" /> EN ($)
              </button>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {locale === "ka" ? "ცოცხალი დემო აპი" : "Open Live App"}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-5 pb-12 pt-14 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3.5 py-1.5 text-xs font-bold text-teal-800 ring-1 ring-teal-200">
          <Sparkles className="h-3.5 w-3.5" />
          {pc.eyebrow}
        </div>
        <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          {pc.headline}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">{pc.subhead}</p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#pilot-form"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800"
          >
            {locale === "ka" ? "14-დღიანი უფასო პილოტის დაწყება" : "Start 14-Day Zero-Risk Pilot"}
            <ArrowRight className="h-4 w-4" />
          </a>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
          >
            {locale === "ka" ? "გამოსცადე ლაივ დემო ახლავე" : "Try Interactive Demo Now"}
          </Link>
        </div>
      </section>

      {/* Interactive ROI Calculator */}
      <section className="mx-auto max-w-6xl px-5 py-8">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="p-7 lg:col-span-7 sm:p-9">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700">
                <Calculator className="h-4 w-4" />
                {locale === "ka"
                  ? `${meta.badgeKa} — დაკარგული შემოსავლის კალკულატორი`
                  : `${meta.badgeEn} — Dormant Revenue & ROI Calculator`}
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                {locale === "ka"
                  ? "რამდენი თანხა გიდევთ დღეს „გაჩერებულ“ ბაზაში?"
                  : "How much revenue is sitting untouched in your pipeline?"}
              </h2>

              <div className="mt-7 space-y-6">
                <div>
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-slate-700">{pc.consultLabel}</span>
                    <span className="text-teal-800">{monthlyConsults}</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={200}
                    step={5}
                    value={monthlyConsults}
                    onChange={(e) => setMonthlyConsults(Number(e.target.value))}
                    className="mt-2 w-full accent-teal-700 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-slate-700">
                      {pc.valueLabel} ({cur})
                    </span>
                    <span className="text-teal-800">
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
                    className="mt-2 w-full accent-teal-700 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-slate-700">{pc.dropLabel}</span>
                    <span className="text-teal-800">{dropOffPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={80}
                    step={5}
                    value={dropOffPct}
                    onChange={(e) => setDropOffPct(Number(e.target.value))}
                    className="mt-2 w-full accent-teal-700 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-800 p-7 text-white lg:col-span-5 sm:p-9">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-teal-200">
                  {locale === "ka" ? "თქვენი გათვლილი პოტენციალი" : "Your Estimated Opportunity"}
                </div>
                <div className="mt-4 space-y-5">
                  <div>
                    <div className="text-xs text-teal-100/80">
                      {locale === "ka"
                        ? "ყოველთვიურად გაჩერებული ბაზა"
                        : "Dormant pipeline / month"}
                    </div>
                    <div className="mt-1 text-3xl font-extrabold">
                      {cur}
                      {monthlyDormantValue.toLocaleString()}
                    </div>
                    <div className="text-xs text-teal-200">
                      ({monthlyDormantPlans}{" "}
                      {locale === "ka" ? "კლიენტი" : "leads"} • {cur}
                      {annualDormantValue.toLocaleString()}/
                      {locale === "ka" ? "წელი" : "year"})
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/20">
                    <div className="text-xs font-semibold text-emerald-200">
                      {locale === "ka"
                        ? "კონსერვატიული დაბრუნება (20%) / თვეში"
                        : "Conservative 20% Recovery / Month"}
                    </div>
                    <div className="mt-1 text-3xl font-extrabold text-white">
                      +{cur}
                      {conservativeRecoveryMonthly.toLocaleString()}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-emerald-200">
                      {locale === "ka"
                        ? `პლატფორმის მოსალოდნელი ROI: ${roiMultiple}x`
                        : `Projected platform ROI: ${roiMultiple}x`}
                    </div>
                  </div>
                </div>
              </div>

              <a
                href="#pilot-form"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-teal-900 transition hover:bg-teal-50"
              >
                {locale === "ka"
                  ? "გავტესტოთ თქვენს ბაზაზე უფასოდ"
                  : "Run a Free 14-Day Audit on Your List"}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Guardrail Pillars */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-slate-900">
            {locale === "ka"
              ? "რატომ ენდობიან ბიზნესები RecallFlow-ს (და არა ჩვეულებრივ ჩატბოტს)"
              : "Built for High-Stakes Trust — Not Another Generic Chatbot"}
          </h2>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="inline-flex rounded-xl bg-teal-50 p-2.5 text-teal-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing + Pilot Lead Form */}
      <section id="pilot-form" className="mx-auto max-w-6xl px-5 pb-20 pt-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs lg:col-span-5">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              {locale === "ka" ? "0 რისკის შეთავაზება" : "Zero-Risk Performance Pilot"}
            </span>
            <h3 className="mt-4 text-2xl font-extrabold text-slate-900">
              {cur}
              {subCost} / {locale === "ka" ? "თვე" : "month"}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {locale === "ka"
                ? "პირველი 14 დღე უფასო პილოტი — იხდით მხოლოდ მაშინ, როცა რეალურად დაგიბრუნებთ კლიენტებს."
                : "14-day zero-risk pilot — if we don't put booked high-value clients back on your calendar, you pay $0."}
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
              {(locale === "ka"
                ? [
                    "უსასრულო CSV/Excel ბაზის ატვირთვა",
                    "WhatsApp Business API 3-ნაბიჯიანი ავტო-დაბრუნება",
                    "პირველი 7 დღის Approval Queue (სრული კონტროლი)",
                    `${meta.badgeKa}-ის უსაფრთხოების გარდრეილები & ესკალაცია`,
                    "ყოველთვიური ROI რეპორტი და მხარდაჭერა",
                  ]
                : [
                    "Unlimited dormant pipeline imports (CSV / CRM)",
                    "2-way WhatsApp Business & SMS 3-step recovery",
                    "First-7-days Approval Queue + Instant Human Takeover",
                    `${meta.badgeEn} domain safety guardrails & escalation`,
                    "Direct revenue attribution & monthly ROI export",
                  ]
              ).map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs lg:col-span-7">
            <h3 className="text-xl font-extrabold text-slate-900">
              {locale === "ka"
                ? `მოითხოვე 14-დღიანი უფასო პილოტი (${meta.badgeKa})`
                : `Request Your 14-Day Zero-Risk Pilot (${meta.badgeEn})`}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {locale === "ka"
                ? "შეავსე 3 ველი — დაგიკავშირდებით 2 საათში და 15 წუთში გავუშვებთ თქვენს ბაზაზე."
                : "Leave your details below — we'll configure your verified guardrails and launch in 15 minutes."}
            </p>

            {submitted ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h4 className="mt-2 text-base font-bold text-emerald-900">
                  {locale === "ka" ? "მოთხოვნა მიღებულია!" : "Pilot Request Received!"}
                </h4>
                <p className="mt-1 text-xs text-emerald-800">
                  {locale === "ka"
                    ? "მონაცემი შენახულია სისტემაში — უახლოეს საათებში დაგიკავშირდებით."
                    : "Your details have been saved — our onboarding team will reach out shortly."}
                </p>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {locale === "ka" ? "კომპანიის დასახელება *" : "Company / Business Name *"}
                  </label>
                  <input
                    required
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder={pc.placeholderOrg}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {locale === "ka" ? "თქვენი სახელი *" : "Your Name *"}
                    </label>
                    <input
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder={locale === "ka" ? "მაგ. ნინო ბერიძე" : "e.g. Alex Morgan"}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {locale === "ka" ? "WhatsApp / ელფოსტა *" : "WhatsApp / Email *"}
                    </label>
                    <input
                      required
                      value={phoneOrEmail}
                      onChange={(e) => setPhoneOrEmail(e.target.value)}
                      placeholder={locale === "ka" ? "+995 599 ..." : "name@company.com"}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-teal-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? locale === "ka"
                      ? "იგზავნება..."
                      : "Submitting..."
                    : locale === "ka"
                    ? "უფასო 14-დღიანი პილოტის დაჯავშნა"
                    : "Claim 14-Day Zero-Risk Pilot"}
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
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <PitchPageContent />
    </Suspense>
  );
}
