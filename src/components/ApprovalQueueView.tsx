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
    <div className="space-y-6">
      {/* Trust Mode Control Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-[#111113] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <h2 className="text-sm font-semibold text-[#FAFAFA]">
              {locale === "ka"
                ? "პირველი 7 დღის ნდობის რეჟიმი"
                : "First 7 days human-in-the-loop mode"}
            </h2>
            <p className="mt-0.5 text-xs text-[#71717A]">
              {locale === "ka"
                ? "AI არაფერს აგზავნის თქვენი დადასტურების გარეშე, სანამ 100%-ით არ დარწმუნდებით ხარისხში."
                : "Nothing sends without your 1-click approval until you trust the tone completely."}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090B] p-1">
          <button
            onClick={() => onToggleMode("approval_required")}
            className={`btn-press rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              clinic.approvalMode === "approval_required"
                ? "border border-white/[0.14] bg-[#18181B] text-[#FAFAFA]"
                : "border border-transparent text-[#71717A] hover:text-[#A1A1AA]"
            }`}
          >
            {t.approvalRequired}
          </button>
          <button
            onClick={() => onToggleMode("autopilot")}
            className={`btn-press rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              clinic.approvalMode === "autopilot"
                ? "bg-emerald-500 text-[#09090B] font-semibold"
                : "border border-transparent text-[#71717A] hover:text-[#A1A1AA]"
            }`}
          >
            {t.autopilot}
          </button>
        </div>
      </div>

      {/* Queue Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold tracking-[-0.02em] text-[#FAFAFA]">
            {t.nav.approval}{" "}
            <span className="font-mono-num text-sm font-normal text-[#71717A]">({queue.length})</span>
          </h3>
          <p className="mt-0.5 text-xs text-[#71717A]">
            {locale === "ka"
              ? `თითოეული მესიჯი გავლილია ${meta.badgeKa}-ის უსაფრთხოების და ფასის გარდრეილებზე`
              : `Every draft pre-verified against ${meta.badgeEn} safety and price-lock rules`}
          </p>
        </div>
        {queue.length > 0 && (
          <button
            onClick={onApproveAll}
            className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-[#09090B] hover:bg-emerald-400 cursor-pointer"
          >
            <CheckCheck className="h-4 w-4" />
            {t.actions.approveAll}
          </button>
        )}
      </div>

      {/* Draft List */}
      {queue.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/[0.12] bg-[#111113] p-12 text-center">
          <Check className="mx-auto h-7 w-7 text-emerald-400" />
          <h4 className="mt-3 text-sm font-semibold text-[#FAFAFA]">
            {locale === "ka" ? "დასადასტურებელი რიგი ცარიელია" : "Approval queue is empty"}
          </h4>
          <p className="mt-1 text-xs text-[#71717A]">
            {locale === "ka"
              ? "გადადით გაჩერებულ ბაზაში ახალი AI მესიჯების შესაქმნელად."
              : "Open Dormant pipeline to generate new AI follow-up drafts."}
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
                className="rounded-xl border border-white/[0.08] bg-[#111113] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#FAFAFA]">
                        {plan.patientName}
                      </span>
                      <span className="font-mono-num rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
                        {clinic.currency}
                        {plan.planValue.toLocaleString()}
                      </span>
                      <span className="font-mono-num rounded border border-white/[0.08] bg-[#09090B] px-2 py-0.5 text-[11px] text-[#A1A1AA]">
                        {locale === "ka"
                          ? `ნაბიჯი ${draft.stepNumber || 1}/3`
                          : `Step ${draft.stepNumber || 1}/3`}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#71717A]">
                      {plan.procedure} — {plan.doctorName} —{" "}
                      <span className="font-mono-num">{plan.phone}</span>
                    </p>
                  </div>

                  {/* Guardrail Badges */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-400">
                      <Check className="h-3 w-3" />
                      {locale === "ka" ? meta.guardrailBadge1Ka : meta.guardrailBadge1En}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-white/[0.1] bg-[#18181B] px-2 py-1 text-[11px] font-medium text-[#A1A1AA]">
                      <Check className="h-3 w-3 text-emerald-400" />
                      {locale === "ka" ? meta.guardrailBadge2Ka : meta.guardrailBadge2En}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-white/[0.08] bg-[#18181B] px-2 py-1 text-[11px] font-medium text-[#71717A]">
                      Opt-Out
                    </span>
                  </div>
                </div>

                {/* Strategy Note */}
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-[#09090B] px-3 py-2 text-xs text-[#A1A1AA]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{draft.angleReason}</span>
                </div>

                {/* Editable Message */}
                <textarea
                  value={currentText}
                  onChange={(e) => setEdits((prev) => ({ ...prev, [plan.id]: e.target.value }))}
                  rows={3}
                  className="mt-3 w-full rounded-lg border border-white/[0.1] bg-[#09090B] p-3.5 text-sm leading-relaxed text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
                />

                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    onClick={() => onSkipDraft(plan.id)}
                    className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-3.5 py-2 text-xs font-medium text-[#A1A1AA] hover:border-white/[0.2] hover:text-[#FAFAFA] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t.actions.skip}
                  </button>
                  <button
                    onClick={() => onApproveDraft(plan.id, currentText)}
                    className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-emerald-400 cursor-pointer"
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
