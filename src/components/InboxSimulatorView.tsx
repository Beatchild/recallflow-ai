"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BadgeDollarSign,
  Ban,
  Bot,
  CalendarCheck2,
  CheckCheck,
  HeartHandshake,
  Loader2,
  PauseCircle,
  PlayCircle,
  Send,
  ShieldAlert,
  ShieldCheck,
  User,
} from "lucide-react";
import { COPY } from "@/lib/i18n";
import { INDUSTRY_META } from "@/lib/industries";
import type { ClinicProfile, Industry, Locale, TreatmentPlan } from "@/lib/types";

interface InboxSimulatorViewProps {
  industry: Industry;
  locale: Locale;
  clinic: ClinicProfile;
  plans: TreatmentPlan[];
  selectedPlanId: string | null;
  lastEngineLabel: string | null;
  onSelectPlan: (id: string) => void;
  onSimulatePatientMessage: (planId: string, text: string) => Promise<void>;
  onCoordinatorReply: (planId: string, text: string) => void;
  onToggleAiPause: (planId: string) => void;
  onMarkBooked: (planId: string) => void;
}

const TEST_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  price: BadgeDollarSign,
  safety: ShieldAlert,
  fear: HeartHandshake,
  book: CalendarCheck2,
  optout: Ban,
};

export function InboxSimulatorView({
  industry,
  locale,
  clinic,
  plans,
  selectedPlanId,
  lastEngineLabel,
  onSelectPlan,
  onSimulatePatientMessage,
  onCoordinatorReply,
  onToggleAiPause,
  onMarkBooked,
}: InboxSimulatorViewProps) {
  const t = COPY[locale];
  const meta = INDUSTRY_META[industry];
  const activeConversations = plans.filter((p) => p.status !== "pending");
  const selected =
    activeConversations.find((p) => p.id === selectedPlanId) || activeConversations[0] || null;

  const [input, setInput] = useState("");
  const [composeAs, setComposeAs] = useState<"patient" | "coordinator">("patient");
  const [sending, setSending] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [selected?.messages.length, selected?.id]);

  const quickTests = locale === "ka" ? meta.quickTestsKa : meta.quickTestsEn;

  const handleSubmit = async (textToSend?: string) => {
    if (!selected) return;
    const msg = (textToSend ?? input).trim();
    if (!msg || sending) return;

    setInput("");
    if (composeAs === "coordinator" && !textToSend) {
      onCoordinatorReply(selected.id, msg);
      return;
    }

    setSending(true);
    try {
      await onSimulatePatientMessage(selected.id, msg);
    } finally {
      setSending(false);
    }
  };

  if (!selected) {
    return (
      <div className="rounded-xl border border-dashed border-white/[0.12] bg-[#111113] p-12 text-center text-xs text-[#71717A]">
        {locale === "ka"
          ? "ჯერ აქტიური მიმოწერა არ არის. დაადასტურეთ მესიჯი დადასტურების რიგში."
          : "No active conversations yet. Approve a draft in the approval queue to start."}
      </div>
    );
  }

  return (
    <div className="surface-card grid h-[calc(100vh-8.5rem)] min-h-[620px] grid-cols-1 overflow-hidden rounded-xl lg:grid-cols-12">
      {/* Left Conversation List */}
      <div className="flex min-h-0 flex-col border-b border-white/[0.08] lg:col-span-4 lg:border-b-0 lg:border-r">
        <div className="shrink-0 border-b border-white/[0.08] bg-[#09090B]/60 px-4 py-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#FAFAFA]">
              {locale === "ka" ? "აქტიური WhatsApp ჩატები" : "Active WhatsApp threads"}
            </h3>
            <span className="font-mono-num text-[11px] text-[#71717A]">
              {activeConversations.length}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-[#71717A]">
            {locale === "ka"
              ? `აირჩიე ${meta.entitySingularKa} და გამოსცადე AI გარდრეილები`
              : `Select a ${meta.entitySingularEn.toLowerCase()} to test AI guardrails`}
          </p>
        </div>

        <div className="min-h-0 flex-1 divide-y divide-white/[0.06] overflow-y-auto">
          {activeConversations.map((p) => {
            const isSelected = p.id === selected.id;
            const lastMsg = p.messages[p.messages.length - 1];
            return (
              <button
                key={p.id}
                onClick={() => onSelectPlan(p.id)}
                className={`relative w-full border-l-2 px-4 py-3 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "border-l-emerald-400 bg-[#18181B]"
                    : "border-l-transparent hover:bg-white/[0.025]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-[#FAFAFA]">
                    {p.patientName}
                  </span>
                  <span className="font-mono-num shrink-0 text-xs text-[#A1A1AA]">
                    {clinic.currency}
                    {p.planValue.toLocaleString()}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] text-[#71717A]">{p.procedure}</span>
                  <span
                    className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                      p.status === "escalated"
                        ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
                        : p.status === "booked"
                        ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                        : p.status === "opted_out"
                        ? "border-white/[0.08] text-[#71717A]"
                        : "border-white/[0.1] bg-white/[0.04] text-[#A1A1AA]"
                    }`}
                  >
                    {t.status[p.status]}
                  </span>
                </div>
                {lastMsg && (
                  <p className="mt-1.5 line-clamp-1 text-[11px] text-[#71717A]">{lastMsg.text}</p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Chat Workspace */}
      <div className="flex min-h-0 flex-col bg-[#09090B] lg:col-span-8">
        {/* Chat Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#111113] px-5 py-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-semibold text-[#FAFAFA]">{selected.patientName}</h4>
              <span className="font-mono-num rounded border border-white/[0.1] bg-[#18181B] px-2 py-0.5 text-xs text-[#FAFAFA]">
                {clinic.currency}
                {selected.planValue.toLocaleString()}
              </span>
              <span className="font-mono-num rounded border border-white/[0.08] bg-[#09090B] px-2 py-0.5 text-[11px] text-[#A1A1AA]">
                {locale === "ka" ? `ნაბიჯი ${selected.sequenceStep}/3` : `Step ${selected.sequenceStep}/3`}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#71717A]">
              {selected.procedure} — {selected.doctorName} —{" "}
              <span className="font-mono-num">{selected.phone}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            {selected.status !== "booked" && selected.status !== "opted_out" && (
              <button
                onClick={() => onMarkBooked(selected.id)}
                className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-[#09090B] hover:bg-emerald-400 cursor-pointer"
              >
                <CalendarCheck2 className="h-3.5 w-3.5" />
                {locale === "ka" ? "ჩაწერილად მონიშვნა" : "Mark booked"}
              </button>
            )}
            <button
              onClick={() => onToggleAiPause(selected.id)}
              className={`btn-press inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                selected.aiPaused
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                  : "border-white/[0.1] bg-[#18181B] text-[#A1A1AA] hover:border-white/[0.2] hover:text-[#FAFAFA]"
              }`}
            >
              {selected.aiPaused ? (
                <>
                  <PlayCircle className="h-3.5 w-3.5" />
                  {locale === "ka" ? "AI-ის ჩართვა" : "Resume AI"}
                </>
              ) : (
                <>
                  <PauseCircle className="h-3.5 w-3.5" />
                  {locale === "ka" ? "ხელით გადაბარება" : "Human takeover"}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Guardrail Telemetry Strip */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#111113]/60 px-5 py-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-[#A1A1AA]">
            <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              {locale === "ka" ? "გარდრეილები:" : "Guardrails:"}
            </span>
            <span className="rounded border border-white/[0.08] bg-[#18181B] px-1.5 py-0.5 text-[#A1A1AA]">
              {locale === "ka" ? meta.privacyRuleKa : meta.privacyRuleEn}
            </span>
            <span className="rounded border border-white/[0.08] bg-[#18181B] px-1.5 py-0.5 text-[#A1A1AA]">
              {locale === "ka" ? "ფასის ლოქი" : "Price lock"}
            </span>
            <span className="rounded border border-white/[0.08] bg-[#18181B] px-1.5 py-0.5 text-[#A1A1AA]">
              Opt-out
            </span>
          </div>
          {lastEngineLabel && (
            <span className="font-mono-num text-[10px] text-emerald-400">{lastEngineLabel}</span>
          )}
        </div>

        {/* Escalation Alert Banner */}
        {selected.status === "escalated" && (
          <div className="shrink-0 flex items-start gap-2.5 border-b border-rose-500/30 bg-rose-500/10 px-5 py-3">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div className="text-xs text-rose-200">
              <span className="font-semibold text-rose-300">
                {locale === "ka"
                  ? "უსაფრთხოების გარდრეილი გააქტიურდა — AI შეჩერებულია:"
                  : "Safety guardrail triggered — AI paused:"}
              </span>{" "}
              {selected.escalationSummary}
            </div>
          </div>
        )}

        {/* Messages Thread */}
        <div
          ref={messagesContainerRef}
          className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-5"
        >
          {selected.messages.length === 0 && (
            <div className="mx-auto max-w-md rounded-xl border border-white/[0.08] bg-[#111113] p-4 text-center text-xs text-[#71717A]">
              {locale === "ka"
                ? "მესიჯების ისტორია ცარიელია — აირჩიე ქვემოთ სწრაფი ტესტი ან ჩაწერე კლიენტის პასუხი."
                : "No messages yet — trigger a quick test below or type as the client."}
            </div>
          )}

          {selected.messages.map((msg) => {
            const isPatient = msg.sender === "patient";
            const isCoordinator = msg.sender === "coordinator";
            return (
              <div
                key={msg.id}
                className={`flex ${isPatient ? "justify-start" : "justify-end"}`}
              >
                <div
                  className={`max-w-[82%] rounded-xl border px-4 py-3 ${
                    isPatient
                      ? "rounded-tl-sm border-white/[0.1] bg-[#18181B] text-[#FAFAFA]"
                      : isCoordinator
                      ? "rounded-tr-sm border-white/[0.16] bg-[#27272A] text-[#FAFAFA]"
                      : "rounded-tr-sm border-emerald-500/25 bg-emerald-950/50 text-[#FAFAFA]"
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px] text-[#A1A1AA]">
                    <span className="flex items-center gap-1.5 font-medium">
                      {isPatient ? (
                        <>
                          <User className="h-3 w-3 text-[#71717A]" /> {selected.patientName}
                        </>
                      ) : isCoordinator ? (
                        <>
                          <User className="h-3 w-3 text-[#A1A1AA]" />{" "}
                          {locale === "ka" ? "მენეჯერი" : "Manager"}
                        </>
                      ) : (
                        <>
                          <Bot className="h-3 w-3 text-emerald-400" /> RecallFlow AI
                        </>
                      )}
                      <span className="font-mono-num text-[10px] text-[#71717A]">
                        {msg.timestamp}
                      </span>
                    </span>
                    {!isPatient && <CheckCheck className="h-3 w-3 text-emerald-400" />}
                  </div>
                  <p className="text-[13px] leading-relaxed text-[#FAFAFA]">{msg.text}</p>
                  {msg.guardrails && !isPatient && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-white/[0.08] pt-2 text-[10px]">
                      {msg.guardrails.clinicalEscalationNeeded ? (
                        <span className="inline-flex items-center gap-1 rounded border border-rose-500/40 bg-rose-500/20 px-1.5 py-0.5 font-semibold text-rose-300">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          {locale === "ka" ? meta.escalationLabelKa : meta.escalationLabelEn}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-400/90">
                          <ShieldCheck className="h-3 w-3" />
                          {locale === "ka" ? "გარდრეილები დაცულია" : "Guardrails verified"}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex justify-end">
              <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-950/40 px-4 py-2 text-xs text-emerald-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {locale === "ka" ? "გარდრეილების შემოწმება..." : "Evaluating guardrails..."}
              </div>
            </div>
          )}
        </div>

        {/* Fixed Bottom Interactive Test Bar */}
        <div className="shrink-0 border-t border-white/[0.08] bg-[#111113] p-3.5">
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#71717A]">
              {locale === "ka" ? "სწრაფი ტესტი:" : "Simulate:"}
            </span>
            {quickTests.map((qt) => {
              const Icon = TEST_ICONS[qt.id] || ShieldAlert;
              const isSafety = qt.id === "safety";
              const isBook = qt.id === "book";
              return (
                <button
                  key={qt.id}
                  data-testid={`quick-test-${qt.id}`}
                  disabled={sending}
                  onClick={() => {
                    setComposeAs("patient");
                    void handleSubmit(qt.text);
                  }}
                  className={`btn-press inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium disabled:opacity-40 cursor-pointer ${
                    isSafety
                      ? "border-rose-500/25 bg-rose-500/10 text-rose-300 hover:border-rose-500/40"
                      : isBook
                      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:border-emerald-500/40"
                      : "border-white/[0.08] bg-[#18181B] text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#FAFAFA]"
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {qt.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex shrink-0 rounded-lg border border-white/[0.08] bg-[#09090B] p-0.5 text-[11px] font-medium">
              <button
                onClick={() => setComposeAs("patient")}
                className={`rounded-md px-2.5 py-1.5 transition-colors cursor-pointer ${
                  composeAs === "patient"
                    ? "bg-[#18181B] text-[#FAFAFA]"
                    : "text-[#71717A] hover:text-[#A1A1AA]"
                }`}
              >
                {locale === "ka" ? meta.entitySingularKa : meta.entitySingularEn}
              </button>
              <button
                onClick={() => setComposeAs("coordinator")}
                className={`rounded-md px-2.5 py-1.5 transition-colors cursor-pointer ${
                  composeAs === "coordinator"
                    ? "bg-[#18181B] text-[#FAFAFA]"
                    : "text-[#71717A] hover:text-[#A1A1AA]"
                }`}
              >
                {locale === "ka" ? "მენეჯერი" : "Manager"}
              </button>
            </div>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void handleSubmit();
              }}
              placeholder={
                composeAs === "patient"
                  ? locale === "ka"
                    ? "ჩაწერე კლიენტის პასუხი გარდრეილის ტესტისთვის..."
                    : "Type any client message to test AI guardrails..."
                  : locale === "ka"
                  ? "მიწერე კლიენტს როგორც მენეჯერი..."
                  : "Send direct message as manager..."
              }
              className="flex-1 rounded-lg border border-white/[0.1] bg-[#09090B] px-3.5 py-2 text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:border-emerald-500/60 focus:outline-none"
            />
            <button
              disabled={sending || !input.trim()}
              onClick={() => void handleSubmit()}
              className="btn-press inline-flex items-center justify-center rounded-lg bg-emerald-500 px-3.5 py-2 text-[#09090B] hover:bg-emerald-400 disabled:opacity-35 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
