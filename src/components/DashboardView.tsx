"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Download,
} from "lucide-react";
import { COPY } from "@/lib/i18n";
import { INDUSTRY_META } from "@/lib/industries";
import type { AuditLogEntry, ClinicProfile, Industry, Locale, TreatmentPlan } from "@/lib/types";

interface DashboardViewProps {
  industry: Industry;
  locale: Locale;
  clinic: ClinicProfile;
  plans: TreatmentPlan[];
  auditLogs: AuditLogEntry[];
  onNavigate: (tab: "pipeline" | "approval" | "inbox" | "settings", patientId?: string) => void;
}

export function DashboardView({
  industry,
  locale,
  clinic,
  plans,
  auditLogs,
  onNavigate,
}: DashboardViewProps) {
  const t = COPY[locale];
  const meta = INDUSTRY_META[industry];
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

  const monthlySubCost = locale === "ka" ? meta.monthlySubKa : meta.monthlySubEn;
  const roiMultiple = recoveredRevenue > 0 ? (recoveredRevenue / monthlySubCost).toFixed(1) : "0.0";

  const handleExportRoiCsv = () => {
    const headers = [
      "Client",
      "Phone",
      "Procedure / Item",
      "Category",
      "Specialist",
      "Status",
      `Value (${cur})`,
      "Booked Slot",
    ];
    const escapeCell = (val: string | number | undefined) => {
      const s = String(val ?? "");
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = plans.map((p) => [
      p.patientName,
      p.phone,
      p.procedure,
      p.category,
      p.doctorName,
      p.status,
      p.planValue,
      p.bookedSlot || "",
    ]);
    const summaryRows = [
      [],
      ["Organization", clinic.name],
      ["Total Pipeline", `${cur}${totalPipeline}`],
      ["Recovered Revenue", `${cur}${recoveredRevenue}`],
      ["Reply Rate", `${replyRate}%`],
      ["Attributed ROI Multiple", `${roiMultiple}x`],
    ];
    const csvLines = [
      headers.map(escapeCell).join(","),
      ...rows.map((r) => r.map(escapeCell).join(",")),
      ...summaryRows.map((r) => r.map(escapeCell).join(",")),
    ];
    const blob = new Blob(["\uFEFF" + csvLines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `recallflow-roi-${industry}-${locale}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const funnelStages = [
    {
      label: locale === "ka" ? "გაჩერებული ბაზა" : "Dormant pipeline",
      count: plans.length,
      pct: 100,
    },
    {
      label: locale === "ka" ? "კამპანიაში ჩართული" : "Contacted",
      count: contactedCount,
      pct: plans.length > 0 ? Math.round((contactedCount / plans.length) * 100) : 0,
    },
    {
      label: locale === "ka" ? "დიალოგშია" : "Replied",
      count: repliedOrBookedCount,
      pct: plans.length > 0 ? Math.round((repliedOrBookedCount / plans.length) * 100) : 0,
    },
    {
      label: locale === "ka" ? meta.bookedLabelKa : meta.bookedLabelEn,
      count: bookedPlans.length,
      pct: plans.length > 0 ? Math.round((bookedPlans.length / plans.length) * 100) : 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Editorial Top Summary Bar — Specular Dark Precision, Single-Row Hierarchy */}
      <div className="flex flex-col gap-5 border-b border-white/[0.08] pb-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="font-mono-num text-[11px] font-medium uppercase tracking-[0.08em] text-[#71717A]">
            {locale === "ka"
              ? "ბოლო 30 დღე · დაბრუნებული შემოსავალი"
              : "Last 30 days · Attributed recovery"}
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <h2 className="font-mono-num text-3xl font-semibold tracking-[-0.04em] text-[#FAFAFA] sm:text-4xl">
              <span className="text-emerald-400">
                {cur}
                {recoveredRevenue.toLocaleString()}
              </span>
            </h2>
            <span className="font-mono-num inline-flex items-center gap-1.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
              {roiMultiple}x ROI
            </span>
            <span className="font-mono-num text-xs text-[#71717A]">
              {replyRate}% {locale === "ka" ? "პასუხის მაჩვენებელი" : "reply rate"}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportRoiCsv}
            className="btn-press inline-flex whitespace-nowrap items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111113] px-3 py-2 text-xs font-medium text-[#FAFAFA] hover:border-white/[0.2] hover:bg-[#18181B] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#A1A1AA]" />
            {locale === "ka" ? "ROI CSV" : "Export CSV"}
          </button>
          <button
            onClick={() => onNavigate("approval")}
            className="btn-press inline-flex whitespace-nowrap items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111113] px-3 py-2 text-xs font-medium text-[#FAFAFA] hover:border-white/[0.2] hover:bg-[#18181B] cursor-pointer"
          >
            <ClipboardCheck className="h-3.5 w-3.5 text-amber-400" />
            {locale === "ka"
              ? `დადასტურება (${approvalQueue.length})`
              : `Approvals (${approvalQueue.length})`}
          </button>
          <button
            onClick={() => onNavigate("inbox")}
            className="btn-primary inline-flex whitespace-nowrap items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            {locale === "ka" ? "AI სიმულატორი" : "Live simulator"}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Unified 4-Column Architectural Hairline Metric Grid */}
      <div className="surface-card grid grid-cols-1 divide-y divide-white/[0.08] overflow-hidden rounded-xl sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-5">
          <div className="text-xs font-medium text-[#A1A1AA]">{t.kpi.pipeline}</div>
          <div className="font-mono-num mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">
            {cur}
            {totalPipeline.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#71717A]">
            {plans.length} {locale === "ka" ? meta.planLabelKa : meta.planLabelEn}
          </div>
        </div>

        <div className="p-5 sm:border-l sm:border-white/[0.08] lg:border-l-0">
          <div className="text-xs font-medium text-[#A1A1AA]">{t.kpi.recovered}</div>
          <div className="font-mono-num mt-2 text-2xl font-semibold tracking-[-0.02em] text-emerald-400">
            {cur}
            {recoveredRevenue.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-[#71717A]">
            {recoveryPct}% {t.kpi.recoveredSub}
          </div>
        </div>

        <div className="p-5 sm:border-t sm:border-white/[0.08] lg:border-t-0">
          <div className="text-xs font-medium text-[#A1A1AA]">
            {locale === "ka" ? meta.bookedLabelKa : meta.bookedLabelEn}
          </div>
          <div className="font-mono-num mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#FAFAFA]">
            {bookedPlans.length}
          </div>
          <div className="mt-1 text-xs text-[#71717A]">
            {locale === "ka" ? meta.bookedSubKa : meta.bookedSubEn}
          </div>
        </div>

        <div className="p-5 sm:border-l sm:border-t sm:border-white/[0.08] lg:border-l-0 lg:border-t-0">
          <div className="text-xs font-medium text-[#A1A1AA]">
            {locale === "ka" ? meta.escalationLabelKa : meta.escalationLabelEn}
          </div>
          <div
            className={`font-mono-num mt-2 text-2xl font-semibold tracking-[-0.02em] ${
              escalatedPlans.length > 0 ? "text-rose-400" : "text-[#FAFAFA]"
            }`}
          >
            {escalatedPlans.length}
          </div>
          <div className="mt-1 text-xs text-[#71717A]">
            {locale === "ka" ? meta.escalationSubKa : meta.escalationSubEn}
          </div>
        </div>
      </div>

      {/* Main Asymmetric 8/4 Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* Recovery Funnel */}
          <div className="surface-card rounded-xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <h3 className="text-sm font-semibold text-[#FAFAFA]">
                {locale === "ka" ? "დაბრუნების ფანელი" : "Recovery conversion funnel"}
              </h3>
              <span className="font-mono-num text-xs text-emerald-400">
                {replyRate}% {locale === "ka" ? "პასუხი" : "reply rate"}
              </span>
            </div>

            <div className="grid grid-cols-2 divide-y divide-white/[0.06] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {funnelStages.map((stage, idx) => (
                <div key={stage.label} className="p-4">
                  <div className="text-xs text-[#A1A1AA]">{stage.label}</div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="font-mono-num text-xl font-semibold text-[#FAFAFA]">
                      {stage.count}
                    </span>
                    <span className="font-mono-num text-xs text-[#71717A]">{stage.pct}%</span>
                  </div>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 ${
                        idx === 3 ? "bg-emerald-500" : "bg-white/55"
                      }`}
                      style={{ width: `${Math.max(stage.pct, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="surface-card rounded-xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <h3 className="text-sm font-semibold text-[#FAFAFA]">
                {locale === "ka"
                  ? "შემოსავლის აღდგენა კატეგორიების მიხედვით"
                  : "Revenue recovery by category"}
              </h3>
              <button
                onClick={() => onNavigate("pipeline")}
                className="text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#FAFAFA] cursor-pointer"
              >
                {locale === "ka" ? "ყველა ჩანაწერი" : "View pipeline"}
              </button>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {meta.categories.map((cat) => {
                const catPlans = plans.filter((p) => p.category === cat.key);
                const catTotal = catPlans.reduce((s, p) => s + p.planValue, 0);
                const catRecovered = catPlans
                  .filter((p) => p.status === "booked")
                  .reduce((s, p) => s + p.planValue, 0);
                const pct = catTotal > 0 ? Math.round((catRecovered / catTotal) * 100) : 0;

                return (
                  <div key={cat.key} className="px-5 py-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#FAFAFA]">
                        {locale === "ka" ? cat.labelKa : cat.labelEn}{" "}
                        <span className="font-mono-num text-[#71717A]">({catPlans.length})</span>
                      </span>
                      <span className="font-mono-num">
                        <span className="text-emerald-400">
                          {cur}
                          {catRecovered.toLocaleString()}
                        </span>
                        <span className="text-[#71717A]">
                          {" "}
                          / {cur}
                          {catTotal.toLocaleString()}
                        </span>
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-[width] duration-300"
                        style={{ width: `${catTotal > 0 ? Math.max(pct, catRecovered > 0 ? 4 : 0) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Action Queue + Audit Log */}
        <div className="space-y-6 lg:col-span-4">
          <div className="surface-card overflow-hidden rounded-xl">
            <div className="border-b border-white/[0.08] px-5 py-4">
              <h3 className="text-sm font-semibold text-[#FAFAFA]">
                {locale === "ka" ? "ყურადღებას ითხოვს" : "Action required"}
              </h3>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {escalatedPlans.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onNavigate("inbox", p.id)}
                  className="btn-press block w-full border-l-2 border-l-rose-500 px-5 py-4 text-left hover:bg-[#18181B] cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {locale === "ka" ? meta.escalationLabelKa : meta.escalationLabelEn}
                    </span>
                    <span className="font-mono-num text-xs text-[#A1A1AA]">
                      {cur}
                      {p.planValue.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-[#FAFAFA]">{p.patientName}</div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#71717A]">
                    {p.escalationSummary}
                  </p>
                </button>
              ))}

              {approvalQueue.slice(0, 2).map((p) => (
                <button
                  key={p.id}
                  onClick={() => onNavigate("approval")}
                  className="btn-press block w-full border-l-2 border-l-amber-400/80 px-5 py-4 text-left hover:bg-[#18181B] cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      {locale === "ka" ? "დასადასტურებელია" : "Awaiting approval"}
                    </span>
                    <span className="font-mono-num text-xs text-[#A1A1AA]">
                      {cur}
                      {p.planValue.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-[#FAFAFA]">{p.patientName}</div>
                  <p className="mt-0.5 text-xs text-[#71717A]">{p.procedure}</p>
                </button>
              ))}

              {escalatedPlans.length === 0 && approvalQueue.length === 0 && (
                <div className="flex flex-col items-center justify-center p-8 text-center">
                  <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                  <p className="mt-2 text-xs font-medium text-[#A1A1AA]">
                    {locale === "ka" ? "ყველა ამოცანა დამუშავებულია" : "Queue is clear"}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Audit Log */}
          <div className="surface-card rounded-xl">
            <div className="border-b border-white/[0.08] px-5 py-4">
              <h3 className="text-sm font-semibold text-[#FAFAFA]">
                {locale === "ka" ? "აუდიტის ლოგი" : "Compliance audit log"}
              </h3>
            </div>
            <div className="divide-y divide-white/[0.06]">
              {auditLogs.slice(0, 5).map((entry) => (
                <div key={entry.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#FAFAFA]">{entry.title}</span>
                    <span className="font-mono-num shrink-0 text-[11px] text-[#71717A]">
                      {entry.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#71717A]">{entry.detail}</p>
                  {entry.amountImpact && (
                    <span className="font-mono-num mt-1.5 inline-block text-[11px] font-medium text-emerald-400">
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
