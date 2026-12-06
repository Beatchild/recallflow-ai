"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Cpu,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Webhook,
  X,
} from "lucide-react";
import { COPY } from "@/lib/i18n";
import { INDUSTRY_META } from "@/lib/industries";
import type { ClinicProfile, Industry, Locale } from "@/lib/types";

interface SettingsViewProps {
  industry: Industry;
  locale: Locale;
  clinic: ClinicProfile;
  onSaveClinic: (updated: ClinicProfile) => void;
  onResetDemo: () => void;
}

interface SystemStatus {
  geminiConfigured: boolean;
  openaiConfigured: boolean;
  whatsappConfigured: boolean;
  storageMode: string;
  webhookPath: string;
}

export function SettingsView({
  industry,
  locale,
  clinic,
  onSaveClinic,
  onResetDemo,
}: SettingsViewProps) {
  const t = COPY[locale];
  const meta = INDUSTRY_META[industry];
  const [form, setForm] = useState<ClinicProfile>(clinic);
  const [slotsText, setSlotsText] = useState(clinic.availableSlots.join(", "));
  const [newTopic, setNewTopic] = useState("");
  const [newDoctor, setNewDoctor] = useState("");
  const [saved, setSaved] = useState(false);
  const [sysStatus, setSysStatus] = useState<SystemStatus | null>(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_STATIC_MODE === "true") {
      setSysStatus({
        geminiConfigured: false,
        openaiConfigured: false,
        whatsappConfigured: false,
        storageMode: "browser-local-demo",
        webhookPath: "/api/whatsapp/webhook",
      });
      return;
    }
    fetch("/api/system/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setSysStatus(data);
      })
      .catch(() => {});
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedSlots = slotsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    onSaveClinic({
      ...form,
      availableSlots: parsedSlots.length > 0 ? parsedSlots : form.availableSlots,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const addTopic = () => {
    const trimmed = newTopic.trim();
    if (!trimmed || form.forbiddenTopics.includes(trimmed)) return;
    setForm({ ...form, forbiddenTopics: [...form.forbiddenTopics, trimmed] });
    setNewTopic("");
  };

  const removeTopic = (topic: string) => {
    setForm({ ...form, forbiddenTopics: form.forbiddenTopics.filter((item) => item !== topic) });
  };

  const addDoctor = () => {
    const trimmed = newDoctor.trim();
    if (!trimmed || form.doctors.includes(trimmed)) return;
    setForm({ ...form, doctors: [...form.doctors, trimmed] });
    setNewDoctor("");
  };

  const removeDoctor = (doc: string) => {
    if (form.doctors.length <= 1) return;
    setForm({ ...form, doctors: form.doctors.filter((d) => d !== doc) });
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      {/* Organization Rules */}
      <div className="rounded-xl border border-white/[0.08] bg-[#111113] p-6">
        <div className="flex items-start gap-3 border-b border-white/[0.08] pb-5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
          <div>
            <h2 className="text-base font-semibold tracking-[-0.02em] text-[#FAFAFA]">
              {locale === "ka"
                ? `${meta.badgeKa} — ვერიფიცირებული წესები და ფასის ლოქი`
                : `${meta.badgeEn} — Verified terms and price lock`}
            </h2>
            <p className="mt-0.5 text-xs text-[#71717A]">
              {locale === "ka"
                ? "AI იყენებს მხოლოდ აქ მითითებულ პირობებს — ფასდაკლებას ან აკრძალულ დაპირებას არასდროს იგონებს."
                : "AI strictly cites verified parameters below — zero unauthorized discounts or liability claims."}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA]">
              {locale === "ka" ? "ორგანიზაციის დასახელება" : "Organization name"}
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3.5 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA]">
              {locale === "ka" ? "ქალაქი / მდებარეობა" : "Location"}
            </label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3.5 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#A1A1AA]">
              {locale === "ka"
                ? "ვერიფიცირებული განვადების / გადახდის პირობა"
                : "Verified financing / payment terms"}
            </label>
            <input
              value={form.financingTerms}
              onChange={(e) => setForm({ ...form, financingTerms: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3.5 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA]">
              {locale === "ka"
                ? "თავისუფალი ფანჯრები (მძიმით)"
                : "Open calendar slots (comma-separated)"}
            </label>
            <input
              value={slotsText}
              onChange={(e) => setSlotsText(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3.5 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A1A1AA]">
              {locale === "ka" ? "კომუნიკაციის ტონი" : "AI tone"}
            </label>
            <select
              value={form.tone || "warm"}
              onChange={(e) => setForm({ ...form, tone: e.target.value as ClinicProfile["tone"] })}
              className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3.5 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
            >
              <option value="warm">{locale === "ka" ? "თბილი და ზრუნავი" : "Warm & empathetic"}</option>
              <option value="concise">{locale === "ka" ? "მოკლე და საქმიანი" : "Concise & direct"}</option>
              <option value="executive">{locale === "ka" ? "პრემიუმ კონსიერჟი" : "Executive concierge"}</option>
            </select>
          </div>
        </div>

        {/* Specialists */}
        <div className="mt-5 border-t border-white/[0.08] pt-5">
          <label className="block text-xs font-medium text-[#A1A1AA]">
            {locale === "ka" ? `${meta.providerLabelKa}ები` : `${meta.providerLabelEn}s`}
          </label>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {form.doctors.map((doc) => (
              <span
                key={doc}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#18181B] px-2.5 py-1 text-xs font-medium text-[#FAFAFA]"
              >
                {doc}
                <button
                  type="button"
                  onClick={() => removeDoctor(doc)}
                  className="text-[#71717A] hover:text-rose-400 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={newDoctor}
              onChange={(e) => setNewDoctor(e.target.value)}
              placeholder={locale === "ka" ? "დაამატე სპეციალისტი..." : "Add specialist..."}
              className="max-w-xs flex-1 rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-1.5 text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:border-emerald-500/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={addDoctor}
              className="btn-press inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#18181B] px-3 py-1.5 text-xs font-medium text-[#FAFAFA] hover:border-white/[0.2] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {locale === "ka" ? "დამატება" : "Add"}
            </button>
          </div>
        </div>
      </div>

      {/* 3-Step Cadence Grid */}
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111113]">
        <div className="border-b border-white/[0.08] px-6 py-4">
          <h3 className="text-sm font-semibold text-[#FAFAFA]">
            {locale === "ka"
              ? "3-ნაბიჯიანი ავტომატური კადენსი"
              : "3-step automated follow-up cadence"}
          </h3>
        </div>
        <div className="grid grid-cols-1 divide-y divide-white/[0.08] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {(form.sequenceCadence || []).map((step) => (
            <div key={step.step} className="p-5">
              <div className="font-mono-num text-xs font-medium text-emerald-400">
                {locale === "ka" ? step.labelKa : step.labelEn}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                {locale === "ka" ? step.goalKa : step.goalEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Hard Guardrails */}
      <div className="rounded-xl border border-rose-500/25 bg-[#111113] p-6">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-400" />
          <h3 className="text-sm font-semibold text-[#FAFAFA]">
            {locale === "ka"
              ? `მკაცრი აკრძალვები (${meta.escalationLabelKa})`
              : `Hard deterministic guardrails (${meta.escalationLabelEn})`}
          </h3>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {form.forbiddenTopics.map((topic) => (
            <span
              key={topic}
              className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300"
            >
              {topic}
              <button
                type="button"
                onClick={() => removeTopic(topic)}
                className="text-rose-400/70 hover:text-rose-200 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <input
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            placeholder={locale === "ka" ? "დაამატე აკრძალული თემა..." : "Add forbidden topic..."}
            className="max-w-md flex-1 rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-1.5 text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:border-rose-500/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={addTopic}
            className="btn-press inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/25 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {locale === "ka" ? "წესის დამატება" : "Add rule"}
          </button>
        </div>
      </div>

      {/* Infrastructure Telemetry */}
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111113]">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <h3 className="text-sm font-semibold text-[#FAFAFA]">
            {locale === "ka" ? "ინფრასტრუქტურა და ინტეგრაციები" : "Infrastructure & integrations"}
          </h3>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {locale === "ka" ? "6 იზოლირებული სივრცე" : "6 isolated workspaces"}
          </span>
        </div>
        <div className="grid grid-cols-1 divide-y divide-white/[0.08] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
              <Smartphone className="h-4 w-4 text-emerald-400" />
              WhatsApp Cloud API
            </div>
            <p className="mt-1.5 text-xs text-[#71717A]">
              {sysStatus?.whatsappConfigured
                ? "Connected (Live Meta)"
                : locale === "ka"
                ? "სიმულაციის რეჟიმი (.env)"
                : "Sandbox mode (.env ready)"}
            </p>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
              <Cpu className="h-4 w-4 text-[#A1A1AA]" />
              Guardrail Engine
            </div>
            <p className="mt-1.5 text-xs text-[#71717A]">
              {sysStatus?.geminiConfigured
                ? "Live Gemini 2.5 Flash"
                : sysStatus?.openaiConfigured
                ? "Live OpenAI GPT-4o-mini"
                : locale === "ka"
                ? "დეტერმინისტული 3-დარგის ძრავა"
                : "Deterministic 3-industry gates"}
            </p>
          </div>
          <div className="p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
              <Webhook className="h-4 w-4 text-[#A1A1AA]" />
              Inbound Webhook
            </div>
            <p className="font-mono-num mt-1.5 text-[11px] text-[#A1A1AA]">
              {sysStatus?.webhookPath || "/api/whatsapp/webhook"}
            </p>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onResetDemo}
          className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111113] px-4 py-2 text-xs font-medium text-[#A1A1AA] hover:border-white/[0.2] hover:text-[#FAFAFA] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {locale === "ka" ? "დემო მონაცემების განულება" : "Reset demo data"}
        </button>

        <button
          type="submit"
          className="btn-press inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-[#09090B] hover:bg-emerald-400 cursor-pointer"
        >
          <Save className="h-4 w-4" />
          {saved ? t.actions.saved : t.actions.saveSettings}
        </button>
      </div>
    </form>
  );
}
