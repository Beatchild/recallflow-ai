"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { COPY } from "@/lib/i18n";
import { AuditLogEntry, ClinicProfile, Locale, TreatmentPlan } from "@/lib/types";

interface DashboardViewProps {
  locale: Locale;
  clinic: ClinicProfile;
  plans: TreatmentPlan[];
  auditLogs: AuditLogEntry[];
  onNavigate: (tab: "pipeline" | "approval" | "inbox" | "settings", patientId?: string) => void;
}

export function DashboardView({
  locale,
  clinic,
  plans,
  auditLogs,
  onNavigate,
}: DashboardViewProps) {
  const t = COPY[locale];
  const cur = clinic.currency;

  const totalPipeline = plans.reduce((sum, p) => sum + p.planValue, 0);
  const bookedPlans = plans.filter((p) => p.status === "booked");
  const recoveredRevenue = bookedPlans.reduce((sum, p) => sum + p.planValue, 0);
  const approvalQueue = plans.filter((p) => p.status === "needs_approval");
  const escalatedPlans = plans.filter((p) => p.status === "escalated");
  const contactedCount = plans.filter((p) => p.status !== "pending").length;
  const repliedOrBookedCount = plans.filter((p) =>
    ["replied", "escalated", "booked"].includes(p.status)
  ).length;

  const recoveryPct = totalPipeline > 0 ? Math.round((recoveredRevenue / totalPipeline) * 100) : 0;
  const replyRate = contactedCount > 0 ? Math.round((repliedOrBookedCount / contactedCount) * 100) : 0;

  const monthlySubCost = locale === "ka" ? 650 : 499;
  const roiMultiple = recoveredRevenue > 0 ? (recoveredRevenue / monthlySubCost).toFixed(1) : "0.0";

  const categories: { key: TreatmentPlan["category"]; label: string }[] =
    locale === "ka"
      ? [
          { key: "implant", label: "იმპლანტაცია" },
          { key: "veneers", label: "კერამიკული ვინირები" },
          { key: "ortho", label: "ორთოდონტია / ელაინერები" },
          { key: "crown", label: "ცირკონის გვირგვინები" },
          { key: "aesthetic", label: "ესთეტიკური პროცედურები" },
        ]
      : [
          { key: "implant", label: "Dental Implants" },
          { key: "veneers", label: "Porcelain Veneers" },
          { key: "ortho", label: "Invisalign / Orthodontics" },
          { key: "crown", label: "Crowns & Bridges" },
          { key: "aesthetic", label: "Aesthetic Treatments" },
        ];

  const funnelStages = [
    {
      label: locale === "ka" ? "გაჩერებული გეგმები" : "Dormant Plans",
      count: plans.length,
      pct: 100,
      color: "bg-slate-700",
    },
    {
      label: locale === "ka" ? "კამპანიაში ჩართული" : "Contacted / Queued",
      count: contactedCount,
      pct: plans.length > 0 ? Math.round((contactedCount / plans.length) * 100) : 0,
      color: "bg-teal-600",
    },
    {
      label: locale === "ka" ? "პაციენტმა უპასუხა" : "Engaged / Replied",
      count: repliedOrBookedCount,
      pct: plans.length > 0 ? Math.round((repliedOrBookedCount / plans.length) * 100) : 0,
      color: "bg-emerald-500",
    },
    {
      label: locale === "ka" ? "დაბრუნებული ვიზიტი" : "Booked Chairs",
      count: bookedPlans.length,
      pct: plans.length > 0 ? Math.round((bookedPlans.length / plans.length) * 100) : 0,
      color: "bg-emerald-700",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top ROI Highlight Strip */}
      <div className="rounded-2xl bg-gradient-to-r from-teal-900 via-teal-800 to-emerald-800 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-teal-50 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              {locale === "ka"
                ? "ბოლო 30 დღის შედეგი • პირდაპირი ფულადი ატრიბუცია"
                : "Last 30 Days Performance • Direct Revenue Attribution"}
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              {cur}
              {recoveredRevenue.toLocaleString()}{" "}
              <span className="text-base font-normal text-teal-100">
                {locale === "ka" ? "დაბრუნებულია „მკვდარი“ ბაზიდან" : "recovered from dormant plans"}
              </span>
            </h2>
            <p className="mt-1 text-sm text-teal-100/90">
              {locale === "ka"
                ? `${clinic.name} — პასუხის მაჩვენებელი ${replyRate}% • კლინიკის პლატფორმის ROI: ${roiMultiple}x`
                : `${clinic.name} — ${replyRate}% patient reply rate • Estimated platform ROI: ${roiMultiple}x`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={`/api/export/roi-report?locale=${locale}`}
              download
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
            >
              <Download className="h-4 w-4" />
              {t.actions.exportRoi}
            </a>
            <button
              onClick={() => onNavigate("approval")}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-900 shadow-sm transition hover:bg-teal-50 cursor-pointer"
            >
              <ClipboardCheck className="h-4 w-4" />
              {locale === "ka"
                ? `დადასტურების რიგი (${approvalQueue.length})`
                : `Review Queue (${approvalQueue.length})`}
            </button>
            <button
              onClick={() => onNavigate("inbox")}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500 cursor-pointer"
            >
              {locale === "ka" ? "AI სიმულატორი" : "Live Simulator"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t.kpi.pipeline}
            </span>
            <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900">
            {cur}
            {totalPipeline.toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {plans.length} {t.kpi.pipelineSub}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {t.kpi.recovered}
            </span>
            <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold text-emerald-900">
            {cur}
            {recoveredRevenue.toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-emerald-700/90">
            {recoveryPct}% {t.kpi.recoveredSub}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {t.kpi.booked}
            </span>
            <div className="rounded-lg bg-teal-50 p-2 text-teal-700">
              <CalendarCheck2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900">{bookedPlans.length}</div>
          <p className="mt-1 text-xs text-slate-500">{t.kpi.bookedSub}</p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-700">
              {t.kpi.escalations}
            </span>
            <div className="rounded-lg bg-rose-100 p-2 text-rose-700">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold text-rose-900">{escalatedPlans.length}</div>
          <p className="mt-1 text-xs text-rose-700/90">{t.kpi.escalationsSub}</p>
        </div>
      </div>

      {/* Main Grid: Category Recovery Breakdown + Funnel + Priority Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Recovery Funnel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {locale === "ka" ? "პაციენტების დაბრუნების ფანელი" : "Patient Recovery Funnel"}
                </h3>
                <p className="text-xs text-slate-500">
                  {locale === "ka"
                    ? "გაჩერებული გეგმებიდან რეალურად დაჯავშნილ ვიზიტამდე"
                    : "From dormant unscheduled plan to confirmed chair booking"}
                </p>
              </div>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                {locale === "ka" ? `პასუხი: ${replyRate}%` : `Reply Rate: ${replyRate}%`}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {funnelStages.map((stage) => (
                <div
                  key={stage.label}
                  className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5"
                >
                  <div className="text-xs font-medium text-slate-500">{stage.label}</div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold text-slate-900">{stage.count}</span>
                    <span className="text-xs font-bold text-teal-700">{stage.pct}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full ${stage.color}`}
                      style={{ width: `${Math.max(stage.pct, 6)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {locale === "ka"
                    ? "შემოსავლის აღდგენა პროცედურების მიხედვით"
                    : "Revenue Recovery by Procedure Category"}
                </h3>
                <p className="text-xs text-slate-500">
                  {locale === "ka"
                    ? "დაბრუნებული თანხა vs დაუსრულებელი პოტენციალი"
                    : "Booked value vs remaining dormant pipeline"}
                </p>
              </div>
              <button
                onClick={() => onNavigate("pipeline")}
                className="text-xs font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
              >
                {locale === "ka" ? "ყველა გეგმა →" : "View all plans →"}
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {categories.map((cat) => {
                const catPlans = plans.filter((p) => p.category === cat.key);
                const catTotal = catPlans.reduce((s, p) => s + p.planValue, 0);
                const catRecovered = catPlans
                  .filter((p) => p.status === "booked")
                  .reduce((s, p) => s + p.planValue, 0);
                const pct = catTotal > 0 ? Math.round((catRecovered / catTotal) * 100) : 0;

                return (
                  <div key={cat.key}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">
                        {cat.label}{" "}
                        <span className="text-xs text-slate-400">({catPlans.length})</span>
                      </span>
                      <span className="font-semibold text-slate-900">
                        <span className="text-emerald-700">
                          {cur}
                          {catRecovered.toLocaleString()}
                        </span>{" "}
                        <span className="text-xs font-normal text-slate-400">
                          / {cur}
                          {catTotal.toLocaleString()}
                        </span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all duration-500"
                        style={{ width: `${Math.max(pct, catTotal > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Action Needed + Live Clinical Audit Log */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900">
              {locale === "ka" ? "ყურადღებას ითხოვს" : "Action Needed Now"}
            </h3>
            <p className="text-xs text-slate-500">
              {locale === "ka"
                ? "კლინიკური გარდრეილები და დასადასტურებელი მესიჯები"
                : "Clinical guardrails & drafts waiting for sign-off"}
            </p>

            <div className="mt-4 space-y-3">
              {escalatedPlans.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onNavigate("inbox", p.id)}
                  className="cursor-pointer rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 transition hover:border-rose-300"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {locale === "ka" ? "ექიმის ესკალაცია" : "Clinical Escalation"}
                    </span>
                    <span className="text-xs font-semibold text-rose-900">
                      {cur}
                      {p.planValue.toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{p.patientName}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                    {p.escalationSummary}
                  </p>
                </div>
              ))}

              {approvalQueue.slice(0, 2).map((p) => (
                <div
                  key={p.id}
                  onClick={() => onNavigate("approval")}
                  className="cursor-pointer rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 transition hover:border-amber-300"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800">
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      {locale === "ka" ? "დასადასტურებელია" : "Ready for Approval"}
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                      {cur}
                      {p.planValue.toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{p.patientName}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{p.procedure}</p>
                </div>
              ))}

              {escalatedPlans.length === 0 && approvalQueue.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-6 text-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    {locale === "ka" ? "ყველა ამოცანა დამუშავებულია" : "All caught up!"}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Audit Log */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {locale === "ka" ? "აუდიტის და მოქმედებების ლოგი" : "Live Compliance Audit Trail"}
              </h3>
              <Clock className="h-4 w-4 text-slate-400" />
            </div>
            <div className="mt-4 space-y-3">
              {auditLogs.slice(0, 5).map((entry) => (
                <div key={entry.id} className="border-l-2 border-slate-200 pl-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">{entry.title}</span>
                    <span className="shrink-0 text-[10px] font-medium text-slate-400">
                      {entry.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                    {entry.detail}
                  </p>
                  {entry.amountImpact && (
                    <span className="mt-1 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      +{cur}
                      {entry.amountImpact.toLocaleString()}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
