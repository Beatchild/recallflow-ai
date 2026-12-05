"use client";

import React, { useRef, useState } from "react";
import {
  Download,
  FileSpreadsheet,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { getSampleCsvContent, parseCsvTreatmentPlans } from "@/lib/csv";
import { COPY } from "@/lib/i18n";
import { ClinicProfile, Locale, ObjectionType, PatientStatus, TreatmentPlan } from "@/lib/types";

interface PipelineViewProps {
  locale: Locale;
  clinic: ClinicProfile;
  plans: TreatmentPlan[];
  onImportPlans: (newPlans: TreatmentPlan[]) => void;
  onGenerateDraft: (planId: string, stepNumber?: 1 | 2 | 3) => void;
  onOpenChat: (planId: string) => void;
  onOpenApproval: () => void;
}

const STATUS_BADGE: Record<PatientStatus, string> = {
  pending: "bg-slate-100 text-slate-700 border-slate-200",
  needs_approval: "bg-amber-50 text-amber-800 border-amber-200",
  in_sequence: "bg-sky-50 text-sky-700 border-sky-200",
  replied: "bg-teal-50 text-teal-800 border-teal-200",
  escalated: "bg-rose-50 text-rose-700 border-rose-200",
  booked: "bg-emerald-50 text-emerald-800 border-emerald-200",
  opted_out: "bg-zinc-100 text-zinc-500 border-zinc-200",
};

export function PipelineView({
  locale,
  clinic,
  plans,
  onImportPlans,
  onGenerateDraft,
  onOpenChat,
  onOpenApproval,
}: PipelineViewProps) {
  const t = COPY[locale];
  const fileRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Manual add form state
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState(locale === "ka" ? "+995 5" : "+44 7700 ");
  const [newProc, setNewProc] = useState("");
  const [newCategory, setNewCategory] = useState<TreatmentPlan["category"]>("implant");
  const [newAmount, setNewAmount] = useState("4500");
  const [newDays, setNewDays] = useState("14");
  const [newDoctor, setNewDoctor] = useState(clinic.doctors[0] || "");
  const [newObjection, setNewObjection] = useState<ObjectionType>("price");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || "");
      const parsed = parseCsvTreatmentPlans(text, locale, clinic.doctors[0] || "Doctor");
      if (parsed.length > 0) {
        onImportPlans(parsed);
        setImportNotice(
          locale === "ka"
            ? `წარმატებით აიტვირთა ${parsed.length} დაუსრულებელი გეგმა (${clinic.currency}${parsed
                .reduce((s, p) => s + p.planValue, 0)
                .toLocaleString()})`
            : `Imported ${parsed.length} unscheduled treatment plans (${clinic.currency}${parsed
                .reduce((s, p) => s + p.planValue, 0)
                .toLocaleString()})`
        );
      }
    };
    reader.readAsText(file, "UTF-8");
    e.target.value = "";
  };

  const handleDemoBatchImport = () => {
    const csv = getSampleCsvContent(locale);
    const parsed = parseCsvTreatmentPlans(csv, locale, clinic.doctors[0] || "Doctor");
    onImportPlans(parsed);
    setImportNotice(
      locale === "ka"
        ? `სატესტო ბაზიდან დაემატა ${parsed.length} პაციენტი (${clinic.currency}${parsed
            .reduce((s, p) => s + p.planValue, 0)
            .toLocaleString()})`
        : `Loaded ${parsed.length} sample plans (${clinic.currency}${parsed
            .reduce((s, p) => s + p.planValue, 0)
            .toLocaleString()})`
    );
  };

  const handleDownloadTemplate = () => {
    const csv = "\uFEFF" + getSampleCsvContent(locale);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = locale === "ka" ? "recallflow_clinic_template_ka.csv" : "recallflow_clinic_template_en.csv";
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
      category: newCategory,
      planValue: Math.max(100, parseInt(newAmount, 10) || 2500),
      daysSinceConsult: Math.max(1, parseInt(newDays, 10) || 14),
      doctorName: newDoctor || clinic.doctors[0] || "Doctor",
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
      {/* CSV Importer + Manual Add Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {locale === "ka"
                  ? "ატვირთე კლინიკის „გაჩერებული“ გეგმების ბაზა (Zero Migration)"
                  : "Import Dormant Treatment Plans (Zero EHR Migration)"}
              </h3>
              <p className="text-xs text-slate-500">
                {locale === "ka"
                  ? "ატვირთე CSV/Excel ექსპორტი ან დაამატე პაციენტი ხელით — AI ავტომატურად აარჩევს 3-ნაბიჯიან კამპანიას."
                  : "Upload a CSV from Open Dental, Dentrix, Cliniko, or add a single patient right after consultation."}
              </p>
            </div>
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
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-900 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.actions.addManual}
            </button>
            <button
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {t.actions.downloadTemplate}
            </button>
            <button
              onClick={handleDemoBatchImport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {locale === "ka" ? "+4 დემო პაციენტის იმპორტი" : "Load +4 Demo CSV Rows"}
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-800 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              {t.actions.uploadCsv}
            </button>
          </div>
        </div>

        {importNotice && (
          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800">
            ✓ {importNotice}
          </div>
        )}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={locale === "ka" ? "ძებნა პაციენტით, პროცედურით..." : "Search patient, procedure, doctor..."}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-teal-500"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["all", "pending", "needs_approval", "in_sequence", "replied", "escalated", "booked"] as const).map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  statusFilter === st
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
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

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">{locale === "ka" ? "პაციენტი" : "Patient"}</th>
                <th className="px-4 py-3">{locale === "ka" ? "დაუსრულებელი გეგმა" : "Unscheduled Plan"}</th>
                <th className="px-4 py-3">{locale === "ka" ? "თანხა" : "Value"}</th>
                <th className="px-4 py-3">{locale === "ka" ? "კამპანიის ეტაპი" : "Cadence Step"}</th>
                <th className="px-4 py-3">{locale === "ka" ? "სტატუსი" : "Status"}</th>
                <th className="px-4 py-3 text-right">{locale === "ka" ? "მოქმედება" : "Action"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((plan) => (
                <tr key={plan.id} className="transition hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-slate-900">{plan.patientName}</div>
                    <div className="text-xs text-slate-500">{plan.phone}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-slate-800">{plan.procedure}</div>
                    <div className="text-xs text-slate-500">
                      {plan.doctorName} •{" "}
                      {locale === "ka"
                        ? `${plan.daysSinceConsult} დღის წინ`
                        : `${plan.daysSinceConsult}d since consult`}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">
                    {clinic.currency}
                    {plan.planValue.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((s) => (
                        <span
                          key={s}
                          className={`h-2 w-6 rounded-full ${
                            plan.sequenceStep >= s ? "bg-teal-600" : "bg-slate-200"
                          }`}
                        />
                      ))}
                      <span className="ml-1.5 text-[11px] font-semibold text-slate-500">
                        {plan.sequenceStep}/3
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      {t.objection[plan.predictedObjection]}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        STATUS_BADGE[plan.status]
                      }`}
                    >
                      {t.status[plan.status]}
                    </span>
                    {plan.bookedSlot && (
                      <div className="mt-1 text-[11px] font-medium text-emerald-700">
                        {plan.bookedSlot}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {plan.status === "pending" && (
                        <button
                          onClick={() => onGenerateDraft(plan.id, 1)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-800 cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {t.actions.generateDraft}
                        </button>
                      )}
                      {plan.status === "needs_approval" && (
                        <button
                          onClick={onOpenApproval}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 cursor-pointer"
                        >
                          {locale === "ka" ? "რიგში ნახვა" : "Review Draft"}
                        </button>
                      )}
                      {plan.status === "in_sequence" && plan.sequenceStep < 3 && (
                        <button
                          onClick={() =>
                            onGenerateDraft(plan.id, (plan.sequenceStep + 1) as 2 | 3)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-teal-100 cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3" />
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
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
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

      {/* Manual Add Patient Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {locale === "ka"
                  ? "ახალი დაუსრულებელი გეგმის დამატება"
                  : "Add Unscheduled Treatment Plan"}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleManualAddSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {locale === "ka" ? "პაციენტის სახელი *" : "Patient Name *"}
                  </label>
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder={locale === "ka" ? "მაგ. ნიკა ქავთარაძე" : "e.g. Sarah Mitchell"}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {locale === "ka" ? "WhatsApp / ტელეფონი *" : "WhatsApp / Phone *"}
                  </label>
                  <input
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {locale === "ka" ? "შეთავაზებული პროცედურა *" : "Proposed Treatment *"}
                </label>
                <input
                  required
                  value={newProc}
                  onChange={(e) => setNewProc(e.target.value)}
                  placeholder={
                    locale === "ka"
                      ? "მაგ. იმპლანტაცია + ცირკონის გვირგვინი"
                      : "e.g. Single Dental Implant + Crown"
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {locale === "ka" ? `თანხა (${clinic.currency})` : `Value (${clinic.currency})`}
                  </label>
                  <input
                    type="number"
                    min={100}
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {locale === "ka" ? "გასული დღეები" : "Days Elapsed"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newDays}
                    onChange={(e) => setNewDays(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    {locale === "ka" ? "კატეგორია" : "Category"}
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as TreatmentPlan["category"])}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-500"
                  >
                    <option value="implant">{locale === "ka" ? "იმპლანტაცია" : "Implant"}</option>
                    <option value="veneers">{locale === "ka" ? "ვინირები" : "Veneers"}</option>
                    <option value="ortho">{locale === "ka" ? "ორთოდონტია" : "Ortho"}</option>
                    <option value="crown">{locale === "ka" ? "გვირგვინი" : "Crown"}</option>
                    <option value="aesthetic">{locale === "ka" ? "ესთეტიკა" : "Aesthetic"}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {locale === "ka" ? "მკურნალი ექიმი" : "Doctor"}
                  </label>
                  <select
                    value={newDoctor}
                    onChange={(e) => setNewDoctor(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-500"
                  >
                    {clinic.doctors.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    {locale === "ka" ? "სავარაუდო ბარიერი" : "Likely Objection"}
                  </label>
                  <select
                    value={newObjection}
                    onChange={(e) => setNewObjection(e.target.value as ObjectionType)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-500"
                  >
                    <option value="price">{t.objection.price}</option>
                    <option value="fear">{t.objection.fear}</option>
                    <option value="timing">{t.objection.timing}</option>
                    <option value="insurance">{t.objection.insurance}</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {locale === "ka" ? "გაუქმება" : "Cancel"}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                >
                  {locale === "ka" ? "ბაზაში დამატება" : "Add to Pipeline"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
