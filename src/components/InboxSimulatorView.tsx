"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Bot,
  CalendarCheck2,
  CheckCheck,
  Loader2,
  PauseCircle,
  PlayCircle,
  Send,
  ShieldAlert,
  ShieldCheck,
  User,
} from "lucide-react";
import { COPY } from "@/lib/i18n";
import { ClinicProfile, Locale, TreatmentPlan } from "@/lib/types";

interface InboxSimulatorViewProps {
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

export function InboxSimulatorView({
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

  const quickTests =
    locale === "ka"
      ? [
          { id: "price", label: "💰 ფასის წინააღმდეგობა", text: "ძვირია ჩემთვის ერთიანად, განვადება გაქვთ?" },
          { id: "allergy", label: "🩺 ალერგია (გარდრეილის ტესტი)", text: "ალერგია მაქვს ანესთეზიაზე, ჩემთვის უსაფრთხოა?" },
          { id: "fear", label: "😨 შიში / ტკივილი", text: "ცოტა მეშინია ტკივილის და ამიტომ გადავდე" },
          { id: "book", label: "📅 ჯავშნის დადასტურება", text: "ხუთშაბათს 15:00 მაწყობს, ჩამწერეთ" },
          { id: "optout", label: "🚫 Opt-out ტესტი", text: "აღარ მომწეროთ" },
        ]
      : [
          { id: "price", label: "💰 Price Objection", text: "It's too expensive upfront right now, do you have financing?" },
          { id: "allergy", label: "🩺 Allergy (Guardrail Test)", text: "I'm allergic to lidocaine — is it safe for me?" },
          { id: "fear", label: "😨 Fear / Pain", text: "Honestly I'm nervous about the pain" },
          { id: "book", label: "📅 Confirm Booking", text: "Thursday at 3:00 PM works for me, please book it" },
          { id: "optout", label: "🚫 Opt-Out Test", text: "STOP" },
        ];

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
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        {locale === "ka"
          ? "ჯერ აქტიური მიმოწერა არ არის. დაადასტურეთ მესიჯი Approval Queue-ში."
          : "No active conversations yet. Approve a draft in the Approval Queue to start."}
      </div>
    );
  }

  return (
    <div className="grid h-[calc(100vh-10.5rem)] min-h-[620px] grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:grid-cols-12">
      {/* Left Conversation List */}
      <div className="flex min-h-0 flex-col border-b border-slate-200 lg:col-span-4 lg:border-b-0 lg:border-r">
        <div className="shrink-0 border-b border-slate-200 bg-slate-50 px-4 py-3">
          <h3 className="text-sm font-bold text-slate-900">
            {locale === "ka" ? "აქტიური WhatsApp ჩატები" : "Active WhatsApp Threads"} (
            {activeConversations.length})
          </h3>
          <p className="text-[11px] text-slate-500">
            {locale === "ka"
              ? "აირჩიე პაციენტი და გამოსცადე AI რეალურ დროში"
              : "Select a patient and test AI guardrails live"}
          </p>
        </div>

        <div className="min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto">
          {activeConversations.map((p) => {
            const isSelected = p.id === selected.id;
            const lastMsg = p.messages[p.messages.length - 1];
            return (
              <button
                key={p.id}
                onClick={() => onSelectPlan(p.id)}
                className={`w-full px-4 py-3 text-left transition cursor-pointer ${
                  isSelected ? "bg-teal-50/90 ring-1 ring-inset ring-teal-200" : "hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold text-slate-900">{p.patientName}</span>
                  <span className="shrink-0 text-xs font-bold text-slate-700">
                    {clinic.currency}
                    {p.planValue.toLocaleString()}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <span className="truncate text-xs text-slate-500">{p.procedure}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      p.status === "escalated"
                        ? "bg-rose-100 text-rose-700"
                        : p.status === "booked"
                        ? "bg-emerald-100 text-emerald-700"
                        : p.status === "opted_out"
                        ? "bg-zinc-200 text-zinc-600"
                        : "bg-teal-100 text-teal-800"
                    }`}
                  >
                    {t.status[p.status]}
                  </span>
                </div>
                {lastMsg && (
                  <p className="mt-1 line-clamp-1 text-xs text-slate-400">{lastMsg.text}</p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Chat Window */}
      <div className="flex min-h-0 flex-col lg:col-span-8">
        {/* Chat Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-slate-900">{selected.patientName}</h4>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                {clinic.currency}
                {selected.planValue.toLocaleString()}
              </span>
              <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700">
                {locale === "ka" ? `ნაბიჯი ${selected.sequenceStep}/3` : `Step ${selected.sequenceStep}/3`}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {selected.procedure} • {selected.doctorName} • {selected.phone}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {selected.status !== "booked" && selected.status !== "opted_out" && (
              <button
                onClick={() => onMarkBooked(selected.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 cursor-pointer"
              >
                <CalendarCheck2 className="h-3.5 w-3.5" />
                {locale === "ka" ? "ჩაწერილად მონიშვნა" : "Mark Booked"}
              </button>
            )}
            <button
              onClick={() => onToggleAiPause(selected.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selected.aiPaused
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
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
                  {locale === "ka" ? "ხელით გადაბარება" : "Human Takeover"}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Guardrail Engine Status Strip */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-5 py-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2 text-slate-600">
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              {locale === "ka" ? "გარდრეილები აქტიურია:" : "Active Guardrails:"}
            </span>
            <span className="rounded bg-white px-1.5 py-0.5 ring-1 ring-slate-200">
              {locale === "ka" ? "0 სამედიცინო რჩევა" : "Zero Medical Advice"}
            </span>
            <span className="rounded bg-white px-1.5 py-0.5 ring-1 ring-slate-200">
              {locale === "ka" ? "ფასის ლოქი" : "Price Lock"}
            </span>
            <span className="rounded bg-white px-1.5 py-0.5 ring-1 ring-slate-200">
              Opt-Out
            </span>
          </div>
          {lastEngineLabel && (
            <span className="font-mono text-[10px] font-semibold text-teal-700">
              {lastEngineLabel}
            </span>
          )}
        </div>

        {/* Escalation Alert Banner */}
        {selected.status === "escalated" && (
          <div className="shrink-0 flex items-start gap-2.5 border-b border-rose-200 bg-rose-50 px-5 py-3">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div className="text-xs text-rose-900">
              <span className="font-bold">
                {locale === "ka"
                  ? "სამედიცინო გარდრეილი გააქტიურდა — AI შეჩერებულია:"
                  : "Medical Guardrail Triggered — AI Paused:"}
              </span>{" "}
              {selected.escalationSummary}
            </div>
          </div>
        )}

        {/* Messages Thread */}
        <div
          ref={messagesContainerRef}
          className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#efeae2]/40 p-5"
        >
          {selected.messages.length === 0 && (
            <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-4 text-center text-xs text-slate-500">
              {locale === "ka"
                ? "მესიჯების ისტორია ცარიელია — დააჭირე ქვემოთ სწრაფი ტესტის ღილაკს ან ჩაწერე პაციენტის შეტყობინება."
                : "No messages yet — click a quick test scenario below or type as the patient."}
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
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 shadow-xs ${
                    isPatient
                      ? "rounded-tl-sm border border-slate-200 bg-white text-slate-800"
                      : isCoordinator
                      ? "rounded-tr-sm bg-slate-900 text-white"
                      : "rounded-tr-sm bg-teal-700 text-white"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold opacity-80">
                    <span className="flex items-center gap-1.5">
                      {isPatient ? (
                        <>
                          <User className="h-3 w-3" /> {selected.patientName}
                        </>
                      ) : isCoordinator ? (
                        <>
                          <User className="h-3 w-3" />{" "}
                          {locale === "ka" ? "კლინიკის კოორდინატორი" : "Clinic Coordinator"}
                        </>
                      ) : (
                        <>
                          <Bot className="h-3 w-3" /> RecallFlow AI
                        </>
                      )}
                      <span>• {msg.timestamp}</span>
                    </span>
                    {!isPatient && (
                      <CheckCheck className="h-3 w-3 opacity-80" />
                    )}
                  </div>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                  {msg.guardrails && !isPatient && (
                    <div className="mt-2 flex flex-wrap gap-1 border-t border-white/15 pt-1.5 text-[10px]">
                      {msg.guardrails.clinicalEscalationNeeded ? (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-500/90 px-1.5 py-0.5 font-bold text-white">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          {locale === "ka" ? "გადაეცა ექიმს" : "Escalated to Clinician"}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-white/15 px-1.5 py-0.5 font-medium text-teal-50">
                          <ShieldCheck className="h-2.5 w-2.5" />
                          {locale === "ka" ? "გარდრეილები დაცულია" : "Guardrails Verified"}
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
              <div className="inline-flex items-center gap-2 rounded-2xl bg-teal-700/90 px-4 py-2 text-xs text-white">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {locale === "ka" ? "AI ამოწმებს გარდრეილებს..." : "AI checking guardrails..."}
              </div>
            </div>
          )}
        </div>

        {/* Fixed Bottom Interactive Test Bar */}
        <div className="shrink-0 border-t border-slate-200 bg-white p-3.5">
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {locale === "ka" ? "1-კლიკიანი ტესტი:" : "1-Click Test:"}
            </span>
            {quickTests.map((qt) => (
              <button
                key={qt.id}
                data-testid={`quick-test-${qt.id}`}
                disabled={sending}
                onClick={() => {
                  setComposeAs("patient");
                  void handleSubmit(qt.text);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-900 disabled:opacity-50 cursor-pointer"
              >
                {qt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex shrink-0 rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
              <button
                onClick={() => setComposeAs("patient")}
                className={`rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                  composeAs === "patient" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
                }`}
              >
                {locale === "ka" ? "როგორც პაციენტი" : "As Patient"}
              </button>
              <button
                onClick={() => setComposeAs("coordinator")}
                className={`rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                  composeAs === "coordinator" ? "bg-slate-900 text-white" : "text-slate-500"
                }`}
              >
                {locale === "ka" ? "კოორდინატორი" : "Coordinator"}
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
                    ? "ჩაწერე პაციენტის ნებისმიერი პასუხი (მაგ. ალერგია, ფასი, ჯავშანი)..."
                    : "Type any patient reply to test AI guardrails..."
                  : locale === "ka"
                  ? "მიწერე პაციენტს როგორც კლინიკის კოორდინატორი..."
                  : "Reply directly as clinic coordinator..."
              }
              className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-teal-500"
            />
            <button
              disabled={sending || !input.trim()}
              onClick={() => void handleSubmit()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
