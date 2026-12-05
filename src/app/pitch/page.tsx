"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Globe,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Locale } from "@/lib/types";

function PitchPageContent() {
  const searchParams = useSearchParams();
  const initialLang: Locale = searchParams.get("lang") === "en" ? "en" : "ka";
  const [locale, setLocale] = useState<Locale>(initialLang);

  // Interactive ROI Calculator State
  const [monthlyConsults, setMonthlyConsults] = useState(45);
  const [avgPlanValue, setAvgPlanValue] = useState(initialLang === "ka" ? 4200 : 4500);
  const [dropOffPct, setDropOffPct] = useState(50);

  // Pilot Lead Capture Form
  const [clinicName, setClinicName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const cur = locale === "ka" ? "₾" : "$";
  const monthlyDormantPlans = Math.round((monthlyConsults * dropOffPct) / 100);
  const monthlyDormantValue = monthlyDormantPlans * avgPlanValue;
  const conservativeRecoveryMonthly = Math.round(monthlyDormantValue * 0.22);
  const annualDormantValue = monthlyDormantValue * 12;
  const subCost = locale === "ka" ? 650 : 499;
  const roiMultiple = (conservativeRecoveryMonthly / subCost).toFixed(1);

  const switchLocale = (next: Locale) => {
    setLocale(next);
    setAvgPlanValue(next === "ka" ? 4200 : 4500);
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

  const pillars =
    locale === "ka"
      ? [
          {
            icon: ShieldAlert,
            title: "0 სამედიცინო ჰალუცინაცია",
            desc: "ალერგიაზე, ანესთეზიაზე ან მედიკამენტზე AI მყისიერად ჩერდება და 1-წინადადებიან შეტყობინებას უგზავნის ექიმს.",
          },
          {
            icon: Lock,
            title: "ფასის მკაცრი ლოქი",
            desc: "AI ეყრდნობა მხოლოდ კლინიკის ვერიფიცირებულ ფასებსა და 0% განვადების პირობებს — ფასდაკლებას არასდროს იგონებს.",
          },
          {
            icon: ClipboardCheck,
            title: "პირველი 7 დღის დადასტურების რიგი",
            desc: "არცერთი მესიჯი არ იგზავნება თქვენი 1-კლიკიანი დადასტურების გარეშე, სანამ 100%-ით არ დარწმუნდებით ხარისხში.",
          },
          {
            icon: ShieldCheck,
            title: "ძველი სისტემის შეცვლის გარეშე",
            desc: "მუშაობს უბრალო CSV/Excel ექსპორტზე ან Open Dental / Cliniko-ზე. ინერგება 15 წუთში, მიგრაციის გარეშე.",
          },
        ]
      : [
          {
            icon: ShieldAlert,
            title: "Zero Medical Hallucinations",
            desc: "Any question about allergies, anesthesia, pregnancy, or meds triggers a hard deterministic stop and instant clinician escalation.",
          },
          {
            icon: Lock,
            title: "Strict Verified Price Lock",
            desc: "AI strictly cites your verified treatment plan value and 0% financing terms — never invents unauthorized discounts.",
          },
          {
            icon: ClipboardCheck,
            title: "First-7-Days Approval Queue",
            desc: "Review and approve every WhatsApp/SMS draft in 1 click until you trust the tone 100%, then switch to Autopilot.",
          },
          {
            icon: ShieldCheck,
            title: "Zero EHR Migration Needed",
            desc: "Sits cleanly on top of Excel/CSV exports, Open Dental, or Cliniko. Go live in 15 minutes with zero IT disruption.",
          },
        ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <span className="text-base font-extrabold tracking-tight">
              RecallFlow <span className="text-teal-700">AI</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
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
          {locale === "ka"
            ? "სტომატოლოგიური და ესთეტიკური კლინიკებისთვის • საქართველო & გლობალური"
            : "For Private Dental & Aesthetic Clinics • UK, UAE, EU & Global"}
        </div>
        <h1 className="mx-auto mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          {locale === "ka"
            ? "დააბრუნე „მოვიფიქრებ“ პაციენტები კლინიკის კალენდარში ავტომატურად"
            : "Turn Dormant Treatment Plans Into Booked Chairs Automatically"}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
          {locale === "ka"
            ? "ყოველ კლინიკას ბაზაში უდევს ათიათასობით ლარის დაუსრულებელი იმპლანტაციის, ვინირებისა და ორთოდონტიის გეგმა. RecallFlow AI უსაფრთხო სამედიცინო გარდრეილებით აბრუნებს ამ პაციენტებს WhatsApp-ით."
            : "Every private clinic sits on $150k+ of unscheduled implants, veneers, and Invisalign plans. RecallFlow re-engages them via WhatsApp/SMS with strict medical guardrails — zero EHR migration."}
        </p>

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
                  ? "კლინიკის დაკარგული შემოსავლის კალკულატორი"
                  : "Clinic Dormant Revenue & ROI Calculator"}
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                {locale === "ka"
                  ? "რამდენი თანხა გიდევთ დღეს „გაჩერებულ“ ბაზაში?"
                  : "How much revenue is sitting in your unscheduled list?"}
              </h2>

              <div className="mt-7 space-y-6">
                <div>
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-slate-700">
                      {locale === "ka"
                        ? "მაღალჩეკიანი კონსულტაციები თვეში"
                        : "High-ticket consultations per month"}
                    </span>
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
                      {locale === "ka"
                        ? `საშუალო გეგმის ღირებულება (${cur})`
                        : `Average treatment plan value (${cur})`}
                    </span>
                    <span className="text-teal-800">
                      {cur}
                      {avgPlanValue.toLocaleString()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={800}
                    max={12000}
                    step={200}
                    value={avgPlanValue}
                    onChange={(e) => setAvgPlanValue(Number(e.target.value))}
                    className="mt-2 w-full accent-teal-700 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-sm font-semibold">
                    <span className="text-slate-700">
                      {locale === "ka"
                        ? "პაციენტები, ვინც ამბობს „მოვიფიქრებ“ (%)"
                        : 'Patients who leave saying "I\'ll think about it" (%)'}
                    </span>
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
                        ? "ყოველთვიურად გაჩერებული გეგმები"
                        : "Dormant treatment plans / month"}
                    </div>
                    <div className="mt-1 text-3xl font-extrabold">
                      {cur}
                      {monthlyDormantValue.toLocaleString()}
                    </div>
                    <div className="text-xs text-teal-200">
                      ({monthlyDormantPlans}{" "}
                      {locale === "ka" ? "პაციენტი" : "patients"} • {cur}
                      {annualDormantValue.toLocaleString()}/
                      {locale === "ka" ? "წელი" : "year"})
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/20">
                    <div className="text-xs font-semibold text-emerald-200">
                      {locale === "ka"
                        ? "კონსერვატიული დაბრუნება (22%) / თვეში"
                        : "Conservative 22% Recovery / Month"}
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
              ? "რატომ ენდობიან კლინიკები RecallFlow-ს (და არა ჩვეულებრივ ჩატბოტს)"
              : "Built for Clinical Trust — Not Another Generic Chatbot"}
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
          {/* Pricing Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs lg:col-span-5">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              {locale === "ka" ? "0 რისკის შეთავაზება" : "Zero-Risk Performance Pilot"}
            </span>
            <h3 className="mt-4 text-2xl font-extrabold text-slate-900">
              {locale === "ka" ? "650 ₾ / თვე" : "$499 / month"}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {locale === "ka"
                ? "პირველი 14 დღე უფასო პილოტი — იხდით მხოლოდ მაშინ, როცა რეალურად დაგიბრუნებთ პაციენტებს."
                : "14-day zero-risk pilot — if we don't put booked high-ticket patients back in your chairs, you pay $0."}
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
              {(locale === "ka"
                ? [
                    "უსასრულო დაუსრულებელი გეგმების ატვირთვა (CSV/Excel)",
                    "WhatsApp Business API ორმხრივი AI კომუნიკაცია",
                    "პირველი 7 დღის Approval Queue (სრული კონტროლი)",
                    "სამედიცინო გარდრეილები & ექიმის ესკალაცია",
                    "ყოველთვიური ROI რეპორტი და მხარდაჭერა",
                  ]
                : [
                    "Unlimited dormant plan imports (CSV / Open Dental / Cliniko)",
                    "2-way WhatsApp Business & SMS AI follow-ups",
                    "First-7-days Approval Queue + Instant Human Takeover",
                    "Hard clinical safety guardrails & clinician escalation",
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

          {/* Lead Form */}
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs lg:col-span-7">
            <h3 className="text-xl font-extrabold text-slate-900">
              {locale === "ka"
                ? "მოითხოვე 14-დღიანი უფასო პილოტი"
                : "Request Your 14-Day Zero-Risk Clinic Pilot"}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {locale === "ka"
                ? "შეავსე 3 ველი — დაგიკავშირდებით 2 საათში და 15 წუთში გავუშვებთ თქვენს კლინიკაზე."
                : "Leave your details below — we'll configure your verified guardrails and launch in 15 minutes."}
            </p>

            {submitted ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <h4 className="mt-2 text-base font-bold text-emerald-900">
                  {locale === "ka"
                    ? "მოთხოვნა მიღებულია!"
                    : "Pilot Request Received!"}
                </h4>
                <p className="mt-1 text-xs text-emerald-800">
                  {locale === "ka"
                    ? "მონაცემი შენახულია სისტემაში — უახლოეს საათებში დაგიკავშირდებით."
                    : "Your clinic details have been saved — our onboarding team will reach out shortly."}
                </p>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {locale === "ka" ? "კლინიკის დასახელება *" : "Clinic Name *"}
                  </label>
                  <input
                    required
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder={
                      locale === "ka" ? "მაგ. დენტალ სტუდიო თბილისი" : "e.g. Harley Street Smile Studio"
                    }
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
                      placeholder={locale === "ka" ? "მაგ. ნინო ბერიძე" : "e.g. Dr. Sarah Patel"}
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
                      placeholder={locale === "ka" ? "+995 599 ..." : "name@clinic.com"}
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
