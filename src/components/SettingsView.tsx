"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Cpu,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Webhook,
  X,
} from "lucide-react";
import { COPY } from "@/lib/i18n";
import { ClinicProfile, Locale } from "@/lib/types";

interface SettingsViewProps {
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

export function SettingsView({ locale, clinic, onSaveClinic, onResetDemo }: SettingsViewProps) {
  const t = COPY[locale];
  const [form, setForm] = useState<ClinicProfile>(clinic);
  const [slotsText, setSlotsText] = useState(clinic.availableSlots.join(", "));
  const [newTopic, setNewTopic] = useState("");
  const [newDoctor, setNewDoctor] = useState("");
  const [saved, setSaved] = useState(false);
  const [sysStatus, setSysStatus] = useState<SystemStatus | null>(null);

  useEffect(() => {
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
      {/* Clinic Identity & Verified Terms */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-teal-50 p-2 text-teal-700">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {locale === "ka"
                ? "კლინიკის ვერიფიცირებული წესები (AI Knowledge & Price Lock)"
                : "Verified Clinic Rules (AI Knowledge & Price Lock)"}
            </h3>
            <p className="text-xs text-slate-500">
              {locale === "ka"
                ? "AI იყენებს მხოლოდ აქ მითითებულ პირობებს — ფასდაკლებას ან სამედიცინო რჩევას არასდროს იგონებს."
                : "AI strictly cites only the verified terms below — zero hallucinated discounts or clinical advice."}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {locale === "ka" ? "კლინიკის დასახელება" : "Clinic Name"}
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {locale === "ka" ? "ქალაქი / მდებარეობა" : "City / Location"}
            </label>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              {locale === "ka"
                ? "ვერიფიცირებული განვადების / გადახდის პირობა"
                : "Verified Financing / Payment Plan Terms"}
            </label>
            <input
              value={form.financingTerms}
              onChange={(e) => setForm({ ...form, financingTerms: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {locale === "ka"
                ? "თავისუფალი ფანჯრები ამ კვირაში (მძიმით)"
                : "Open Chair Slots This Week (comma-separated)"}
            </label>
            <input
              value={slotsText}
              onChange={(e) => setSlotsText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {locale === "ka" ? "AI კომუნიკაციის ტონი" : "AI Communication Tone"}
            </label>
            <select
              value={form.tone || "warm"}
              onChange={(e) => setForm({ ...form, tone: e.target.value as ClinicProfile["tone"] })}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-teal-500"
            >
              <option value="warm">{locale === "ka" ? "თბილი და ზრუნავი" : "Warm & Empathetic"}</option>
              <option value="concise">{locale === "ka" ? "მოკლე და საქმიანი" : "Concise & Direct"}</option>
              <option value="executive">{locale === "ka" ? "პრემიუმ / კონსიერჟი" : "Premium Concierge"}</option>
            </select>
          </div>
        </div>

        {/* Doctors List */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <label className="block text-xs font-semibold text-slate-700">
            {locale === "ka" ? "კლინიკის ექიმები" : "Clinic Providers / Doctors"}
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {form.doctors.map((doc) => (
              <span
                key={doc}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800"
              >
                {doc}
                <button
                  type="button"
                  onClick={() => removeDoctor(doc)}
                  className="text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2.5 flex gap-2">
            <input
              value={newDoctor}
              onChange={(e) => setNewDoctor(e.target.value)}
              placeholder={locale === "ka" ? "დაამატე ექიმი (მაგ. დრ. დავით აბაშიძე)" : "Add doctor (e.g. Dr. Alex Patel)"}
              className="max-w-xs flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-teal-500"
            />
            <button
              type="button"
              onClick={addDoctor}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {locale === "ka" ? "დამატება" : "Add"}
            </button>
          </div>
        </div>
      </div>

      {/* 3-Step Cadence Overview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h4 className="text-sm font-bold text-slate-900">
          {locale === "ka"
            ? "3-ნაბიჯიანი ავტომატური კადენსი (დღე 1 → დღე 4 → დღე 10)"
            : "3-Step Automated Follow-Up Cadence (Day 1 → Day 4 → Day 10)"}
        </h4>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(form.sequenceCadence || []).map((step) => (
            <div key={step.step} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="text-xs font-bold text-teal-800">
                {locale === "ka" ? step.labelKa : step.labelEn}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {locale === "ka" ? step.goalKa : step.goalEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Hard Medical Guardrails (Dynamic) */}
      <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-6">
        <h4 className="text-sm font-bold text-rose-900">
          {locale === "ka"
            ? "მკაცრი აკრძალვები (ავტომატური ესკალაცია ექიმთან)"
            : "Hard Clinical Guardrails (Mandatory Clinician Escalation)"}
        </h4>
        <p className="mt-1 text-xs text-rose-800/80">
          {locale === "ka"
            ? "ამ თემებზე პაციენტის ნებისმიერი კითხვა მყისიერად აჩერებს AI-ს და უგზავნის შეტყობინებას კოორდინატორს:"
            : "Any patient message touching these topics deterministically blocks AI advice and alerts the coordinator:"}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {form.forbiddenTopics.map((topic) => (
            <span
              key={topic}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800"
            >
              ✕ {topic}
              <button
                type="button"
                onClick={() => removeTopic(topic)}
                className="text-rose-400 hover:text-rose-700 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            placeholder={
              locale === "ka"
                ? "დაამატე აკრძალული თემა (მაგ. ორსულობის დროს რენტგენი)..."
                : "Add forbidden topic (e.g. X-ray during pregnancy)..."
            }
            className="max-w-md flex-1 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-rose-400"
          />
          <button
            type="button"
            onClick={addTopic}
            className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {locale === "ka" ? "დამატება" : "Add Rule"}
          </button>
        </div>
      </div>

      {/* Live Infrastructure & Integrations Hub */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h4 className="text-sm font-bold text-slate-900">
          {locale === "ka" ? "ინტეგრაციები და სისტემის სტატუსი" : "Live Integrations & System Status"}
        </h4>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Smartphone className="h-4 w-4 text-emerald-600" />
              WhatsApp Cloud API
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {sysStatus?.whatsappConfigured
                ? locale === "ka"
                  ? "დაკავშირებულია (Live Meta)"
                  : "Connected (Live Meta)"
                : locale === "ka"
                ? "სიმულაციის რეჟიმი (.env-ით ჩართვადი)"
                : "Sandbox Mode (ready via .env)"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Cpu className="h-4 w-4 text-teal-600" />
              AI Guardrail Engine
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              {sysStatus?.geminiConfigured
                ? "Live Gemini 2.5 Flash"
                : sysStatus?.openaiConfigured
                ? "Live OpenAI GPT-4o-mini"
                : locale === "ka"
                ? "ჩაშენებული გარდრეილ ძრავა"
                : "Built-In Deterministic Guardrails"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Webhook className="h-4 w-4 text-indigo-600" />
              Inbound Webhook
            </div>
            <p className="mt-1 font-mono text-[11px] text-slate-600">
              {sysStatus?.webhookPath || "/api/whatsapp/webhook"}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          <span>
            {locale === "ka"
              ? "სერვერული ბაზა აქტიურია — ყველა ცვლილება და ჩატი ინახება სერვერზე."
              : "Server-side persistence active — all plans, chats, and audit logs persist across sessions."}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {locale === "ka" ? "დემო მონაცემების განულება" : "Reset Demo Data"}
        </button>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 cursor-pointer"
        >
          <Save className="h-4 w-4" />
          {saved ? t.actions.saved : t.actions.saveSettings}
        </button>
      </div>
    </form>
  );
}
