"use client";

import React, { useState } from "react";
import { Check, CheckCheck, ShieldCheck, Sparkles, X } from "lucide-react";
import { COPY } from "@/lib/i18n";
import { INDUSTRY_META } from "@/lib/industries";
import type { ClinicProfile, Industry, Locale, TreatmentPlan } from "@/lib/types";

interface ApprovalQueueViewProps {
  industry: Industry;
  locale: Locale;
  clinic: ClinicProfile;
  plans: TreatmentPlan[];
  onApproveDraft: (planId: string, editedText: string) => void;
  onSkipDraft: (planId: string) => void;
  onApproveAll: () => void;
  onToggleMode: (mode: ClinicProfile["approvalMode"]) => void;
}

export function ApprovalQueueView({
  industry,
  locale,
  clinic,
  plans,
  onApproveDraft,
  onSkipDraft,
  onApproveAll,
  onToggleMode,
}: ApprovalQueueViewProps) {
  const t = COPY[locale];
  const meta = INDUSTRY_META[industry];
  const queue = plans.filter((p) => p.status === "needs_approval" && p.draftMessage);
  const [edits, setEdits] = useState<Record<string, string>>({});

  return (
    <div className="space-y-5">
      {/* Trust Mode Banner */}
      <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-800">
              <ShieldCheck className="h-4 w-4" />
              {locale === "ka"
                ? "პირველი 7 დღის ნდობის რეჟიმი"
                : "First 7 Days Trust-First Mode"}
            </div>
            <p className="mt-1 text-sm text-teal-950/80">
              {locale === "ka"
                ? "AI არაფერს აგზავნის თქვენი დადასტურების გარეშე, სანამ 100%-ით არ დარწმუნდებით ხარისხში. შემდეგ შეგიძლიათ ჩართოთ ავტოპილოტი."
                : "Nothing is sent without your 1-click sign-off until you trust the tone 100%. Switch to Autopilot anytime."}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-xl border border-teal-200 bg-white p-1">
            <button
              onClick={() => onToggleMode("approval_required")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                clinic.approvalMode === "approval_required"
                  ? "bg-teal-700 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.approvalRequired}
            </button>
            <button
              onClick={() => onToggleMode("autopilot")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                clinic.approvalMode === "autopilot"
                  ? "bg-emerald-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.autopilot}
            </button>
          </div>
        </div>
      </div>

      {/* Header + Approve All */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {t.nav.approval} ({queue.length})
          </h3>
          <p className="text-xs text-slate-500">
            {locale === "ka"
              ? `თითოეული მესიჯი გავლილია ${meta.badgeKa}-ის უსაფრთხოების და ფასის გარდრეილებზე`
              : `Every draft is pre-checked against ${meta.badgeEn} safety & verified pricing guardrails`}
          </p>
        </div>
        {queue.length > 0 && (
          <button
            onClick={onApproveAll}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 cursor-pointer"
          >
            <CheckCheck className="h-4 w-4" />
            {t.actions.approveAll}
          </button>
        )}
      </div>

      {/* Draft Cards */}
      {queue.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Check className="mx-auto h-10 w-10 text-emerald-500" />
          <h4 className="mt-3 text-base font-bold text-slate-800">
            {locale === "ka"
              ? "დასადასტურებელი რიგი ცარიელია"
              : "Approval Queue is Empty"}
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            {locale === "ka"
              ? "გადადით „გაჩერებულ ბაზაში“ ახალი AI მესიჯების შესაქმნელად ან CSV-ის ასატვირთად."
              : "Go to Dormant Pipeline to draft follow-ups or import a CSV."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {queue.map((plan) => {
            const draft = plan.draftMessage!;
            const currentText = edits[plan.id] ?? draft.text;

            return (
              <div
                key={plan.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-slate-900">
                        {plan.patientName}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                        {clinic.currency}
                        {plan.planValue.toLocaleString()}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                        {locale === "ka"
                          ? `ნაბიჯი ${draft.stepNumber || 1}/3`
                          : `Step ${draft.stepNumber || 1}/3`}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {plan.procedure} • {plan.doctorName} • {plan.phone}
                    </p>
                  </div>

                  {/* Industry-Specific Guardrail Badges */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      ✓ {locale === "ka" ? meta.guardrailBadge1Ka : meta.guardrailBadge1En}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-200">
                      ✓ {locale === "ka" ? meta.guardrailBadge2Ka : meta.guardrailBadge2En}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                      ✓ Opt-Out
                    </span>
                  </div>
                </div>

                {/* Why AI chose this angle */}
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                  <span>{draft.angleReason}</span>
                </div>

                {/* Editable Draft */}
                <textarea
                  value={currentText}
                  onChange={(e) => setEdits((prev) => ({ ...prev, [plan.id]: e.target.value }))}
                  rows={3}
                  className="mt-3 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-800 outline-none focus:border-teal-500"
                />

                {/* Buttons */}
                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    onClick={() => onSkipDraft(plan.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t.actions.skip}
                  </button>
                  <button
                    onClick={() => onApproveDraft(plan.id, currentText)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-800 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {t.actions.approveSend}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
