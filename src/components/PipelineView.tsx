"use client";

import React, { useRef, useState } from "react";
import {
  Download,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { getSampleCsvContent, parseCsvTreatmentPlans } from "@/lib/csv";
import { COPY } from "@/lib/i18n";
import { INDUSTRY_META } from "@/lib/industries";
import type { ClinicProfile, Industry, Locale, ObjectionType, PatientStatus, TreatmentPlan } from "@/lib/types";

interface PipelineViewProps {
  industry: Industry;
  locale: Locale;
  clinic: ClinicProfile;
  plans: TreatmentPlan[];
  onImportPlans: (newPlans: TreatmentPlan[]) => void;
  onGenerateDraft: (planId: string, stepNumber?: 1 | 2 | 3) => void;
  onOpenChat: (planId: string) => void;
  onOpenApproval: () => void;
}

const STATUS_BADGE: Record<PatientStatus, string> = {
  pending: "border-white/[0.1] bg-white/[0.04] text-[#A1A1AA]",
  needs_approval: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  in_sequence: "border-white/[0.14] bg-white/[0.06] text-[#FAFAFA]",
  replied: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  escalated: "border-rose-500/30 bg-rose-500/10 text-rose-400",
  booked: "border-emerald-500/40 bg-emerald-500/15 text-emerald-400",
  opted_out: "border-white/[0.06] bg-transparent text-[#71717A]",
};

export function PipelineView({
  industry,
  locale,
  clinic,
  plans,
  onImportPlans,
  onGenerateDraft,
  onOpenChat,
  onOpenApproval,
}: PipelineViewProps) {
  const t = COPY[locale];
  const meta = INDUSTRY_META[industry];
  const fileRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState(locale === "ka" ? "+995 5" : "+44 7700 ");
  const [newProc, setNewProc] = useState("");
  const [newCategory, setNewCategory] = useState<string>(meta.categories[0].key);
  const [newAmount, setNewAmount] = useState(industry === "realestate" ? "24000" : "4200");
  const [newDays, setNewDays] = useState("14");
  const [newDoctor, setNewDoctor] = useState(clinic.doctors[0] || "");
  const [newObjection, setNewObjection] = useState<ObjectionType>("price");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || "");
      const parsed = parseCsvTreatmentPlans(text, locale, clinic.doctors[0] || "Specialist", industry);
      if (parsed.length > 0) {
        onImportPlans(parsed);
        setImportNotice(
          locale === "ka"
            ? `აიტვირთა ${parsed.length} ჩანაწერი (${clinic.currency}${parsed
                .reduce((s, p) => s + p.planValue, 0)
                .toLocaleString()})`
            : `Imported ${parsed.length} dormant records (${clinic.currency}${parsed
                .reduce((s, p) => s + p.planValue, 0)
                .toLocaleString()})`
        );
      }
    };
    reader.readAsText(file, "UTF-8");
    e.target.value = "";
  };

  const handleDemoBatchImport = () => {
    const csv = getSampleCsvContent(locale, industry);
    const parsed = parseCsvTreatmentPlans(csv, locale, clinic.doctors[0] || "Specialist", industry);
    onImportPlans(parsed);
    setImportNotice(
      locale === "ka"
        ? `სატესტო ბაზიდან დაემატა ${parsed.length} ჩანაწერი (${clinic.currency}${parsed
            .reduce((s, p) => s + p.planValue, 0)
            .toLocaleString()})`
        : `Loaded ${parsed.length} sample rows (${clinic.currency}${parsed
            .reduce((s, p) => s + p.planValue, 0)
            .toLocaleString()})`
    );
  };

  const handleDownloadTemplate = () => {
    const csv = "\uFEFF" + getSampleCsvContent(locale, industry);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `recallflow_${industry}_template_${locale}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleManualAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newProc.trim()) return;
    const plan: TreatmentPlan = {
      id: `manual-${Date.now()}`,
      patientName: newName.trim(),
      phone: newPhone.trim() || (locale === "ka" ? "+995 599 00 00 00" : "+44 7700 900000"),
      procedure: newProc.trim(),
      category: newCategory || meta.categories[0].key,
      planValue: Math.max(100, parseInt(newAmount, 10) || 2500),
      daysSinceConsult: Math.max(1, parseInt(newDays, 10) || 14),
      doctorName: newDoctor || clinic.doctors[0] || "Specialist",
      status: "pending",
      predictedObjection: newObjection,
      sequenceStep: 0,
      messages: [],
    };
    onImportPlans([plan]);
    setNewName("");
    setNewProc("");
    setShowAddModal(false);
  };

  const filtered = plans.filter((p) => {
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      p.patientName.toLowerCase().includes(q) ||
      p.procedure.toLowerCase().includes(q) ||
      p.doctorName.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-5">
      {/* Header Action Strip */}
      <div className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-[#111113] p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-[-0.02em] text-[#FAFAFA]">
            {locale === "ka"
              ? `${meta.badgeKa} — გაჩერებული ბაზის იმპორტი`
              : `${meta.badgeEn} — Dormant pipeline import`}
          </h2>
          <p className="mt-1 text-xs text-[#71717A]">
            {locale === "ka"
              ? "ატვირთე CSV/Excel ექსპორტი არსებული სისტემიდან ან დაამატე ჩანაწერი ხელით."
              : "Import a CSV export from your existing CRM/EHR or add an unscheduled record manually."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={() => {
              setNewCategory(meta.categories[0].key);
              setNewDoctor(clinic.doctors[0] || "");
              setShowAddModal(true);
            }}
            className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#18181B] px-3 py-2 text-xs font-medium text-[#FAFAFA] hover:border-white/[0.22] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {locale === "ka" ? meta.entitySingularKa : `Add ${meta.entitySingularEn.toLowerCase()}`}
          </button>
          <button
            onClick={handleDownloadTemplate}
            className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-transparent px-3 py-2 text-xs font-medium text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#FAFAFA] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {t.actions.downloadTemplate}
          </button>
          <button
            onClick={handleDemoBatchImport}
            className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-transparent px-3 py-2 text-xs font-medium text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#FAFAFA] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            {locale === "ka" ? "+4 დემო ჩანაწერი" : "Load +4 demo rows"}
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-[#09090B] hover:bg-emerald-400 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            {t.actions.uploadCsv}
          </button>
        </div>
      </div>

      {importNotice && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
          {importNotice}
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={locale === "ka" ? "ძებნა სახელით, შეთავაზებით..." : "Search name, item, specialist..."}
            className="w-full rounded-lg border border-white/[0.08] bg-[#111113] py-2 pl-9 pr-3 text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:border-white/[0.2] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {(["all", "pending", "needs_approval", "in_sequence", "replied", "escalated", "booked"] as const).map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`btn-press rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  statusFilter === st
                    ? "border border-white/[0.16] bg-[#18181B] text-[#FAFAFA]"
                    : "border border-transparent text-[#71717A] hover:text-[#A1A1AA]"
                }`}
              >
                {st === "all"
                  ? locale === "ka"
                    ? `ყველა (${plans.length})`
                    : `All (${plans.length})`
                  : t.status[st]}
              </button>
            )
          )}
        </div>
      </div>

      {/* Hairline Data Table */}
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111113]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#09090B]/60 text-[#71717A]">
              <tr>
                <th className="px-4 py-3 font-medium">
                  {locale === "ka" ? meta.entitySingularKa : meta.entitySingularEn}
                </th>
                <th className="px-4 py-3 font-medium">
                  {locale === "ka" ? meta.planLabelKa : meta.planLabelEn}
                </th>
                <th className="px-4 py-3 font-medium">{locale === "ka" ? "თანხა" : "Value"}</th>
                <th className="px-4 py-3 font-medium">{locale === "ka" ? "ეტაპი" : "Cadence"}</th>
                <th className="px-4 py-3 font-medium">{locale === "ka" ? "სტატუსი" : "Status"}</th>
                <th className="px-4 py-3 text-right font-medium">
                  {locale === "ka" ? "მოქმედება" : "Action"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.map((plan) => (
                <tr key={plan.id} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-[#FAFAFA]">{plan.patientName}</div>
                    <div className="font-mono-num mt-0.5 text-[11px] text-[#71717A]">{plan.phone}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="text-[#FAFAFA]">{plan.procedure}</div>
                    <div className="mt-0.5 text-[11px] text-[#71717A]">
                      {plan.doctorName} —{" "}
                      {locale === "ka"
                        ? `${plan.daysSinceConsult} დღის წინ`
                        : `${plan.daysSinceConsult}d elapsed`}
                    </div>
                  </td>
                  <td className="font-mono-num px-4 py-3.5 font-semibold text-[#FAFAFA]">
                    {clinic.currency}
                    {plan.planValue.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((s) => (
                        <span
                          key={s}
                          className={`h-1 w-5 rounded-full ${
                            plan.sequenceStep >= s ? "bg-emerald-500" : "bg-white/[0.1]"
                          }`}
                        />
                      ))}
                      <span className="font-mono-num ml-1.5 text-[11px] text-[#71717A]">
                        {plan.sequenceStep}/3
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#71717A]">
                      {t.objection[plan.predictedObjection]}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        STATUS_BADGE[plan.status]
                      }`}
                    >
                      {t.status[plan.status]}
                    </span>
                    {plan.bookedSlot && (
                      <div className="mt-1 text-[11px] text-emerald-400">{plan.bookedSlot}</div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {plan.status === "pending" && (
                        <button
                          onClick={() => onGenerateDraft(plan.id, 1)}
                          className="btn-press inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-2.5 py-1.5 text-[11px] font-semibold text-[#09090B] hover:bg-emerald-400 cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3" />
                          {t.actions.generateDraft}
                        </button>
                      )}
                      {plan.status === "needs_approval" && (
                        <button
                          onClick={onOpenApproval}
                          className="btn-press inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-400 hover:bg-amber-500/20 cursor-pointer"
                        >
                          {locale === "ka" ? "რიგში ნახვა" : "Review draft"}
                        </button>
                      )}
                      {plan.status === "in_sequence" && plan.sequenceStep < 3 && (
                        <button
                          onClick={() =>
                            onGenerateDraft(plan.id, (plan.sequenceStep + 1) as 2 | 3)
                          }
                          className="btn-press inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#18181B] px-2.5 py-1.5 text-[11px] font-medium text-[#FAFAFA] hover:border-white/[0.2] cursor-pointer"
                        >
                          {locale === "ka"
                            ? `ნაბიჯი ${plan.sequenceStep + 1}`
                            : `Step ${plan.sequenceStep + 1}`}
                        </button>
                      )}
                      {["in_sequence", "replied", "escalated", "booked", "opted_out"].includes(
                        plan.status
                      ) && (
                        <button
                          onClick={() => onOpenChat(plan.id)}
                          className="btn-press inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#18181B] px-2.5 py-1.5 text-[11px] font-medium text-[#A1A1AA] hover:border-white/[0.2] hover:text-[#FAFAFA] cursor-pointer"
                        >
                          <MessageSquare className="h-3 w-3" />
                          {t.actions.openChat}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dark Precision Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-xl border border-white/[0.12] bg-[#111113] p-6">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h3 className="text-sm font-semibold text-[#FAFAFA]">
                {locale === "ka"
                  ? `ახალი ჩანაწერის დამატება (${meta.badgeKa})`
                  : `Add dormant ${meta.entitySingularEn.toLowerCase()} (${meta.badgeEn})`}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-md p-1 text-[#71717A] hover:bg-white/[0.06] hover:text-[#FAFAFA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleManualAddSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA]">
                    {locale === "ka" ? `${meta.entitySingularKa} *` : `${meta.entitySingularEn} name *`}
                  </label>
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA]">
                    {locale === "ka" ? "WhatsApp / ტელეფონი *" : "WhatsApp / Phone *"}
                  </label>
                  <input
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="font-mono-num mt-1 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A1A1AA]">
                  {locale === "ka" ? `${meta.planLabelKa} *` : `${meta.planLabelEn} *`}
                </label>
                <input
                  required
                  value={newProc}
                  onChange={(e) => setNewProc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA]">
                    {locale === "ka" ? `თანხა (${clinic.currency})` : `Value (${clinic.currency})`}
                  </label>
                  <input
                    type="number"
                    min={100}
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="font-mono-num mt-1 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA]">
                    {locale === "ka" ? "გასული დღეები" : "Days elapsed"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newDays}
                    onChange={(e) => setNewDays(e.target.value)}
                    className="font-mono-num mt-1 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-medium text-[#A1A1AA]">
                    {locale === "ka" ? "კატეგორია" : "Category"}
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
                  >
                    {meta.categories.map((cat) => (
                      <option key={cat.key} value={cat.key}>
                        {locale === "ka" ? cat.labelKa : cat.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA]">
                    {locale === "ka" ? meta.providerLabelKa : meta.providerLabelEn}
                  </label>
                  <select
                    value={newDoctor}
                    onChange={(e) => setNewDoctor(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
                  >
                    {clinic.doctors.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#A1A1AA]">
                    {locale === "ka" ? "სავარაუდო ბარიერი" : "Likely objection"}
                  </label>
                  <select
                    value={newObjection}
                    onChange={(e) => setNewObjection(e.target.value as ObjectionType)}
                    className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-sm text-[#FAFAFA] focus:border-emerald-500/60 focus:outline-none"
                  >
                    <option value="price">{t.objection.price}</option>
                    <option value="fear">{t.objection.fear}</option>
                    <option value="timing">{t.objection.timing}</option>
                    <option value="insurance">{t.objection.insurance}</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-press rounded-lg border border-white/[0.1] px-4 py-2 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
                >
                  {locale === "ka" ? "გაუქმება" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="btn-press rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-emerald-400 cursor-pointer"
                >
                  {locale === "ka" ? "ბაზაში დამატება" : "Add to pipeline"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
