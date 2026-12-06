"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Building2,
  Calculator,
  Car,
  ClipboardCheck,
  FileSpreadsheet,
  Globe,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { ApprovalQueueView } from "@/components/ApprovalQueueView";
import { DashboardView } from "@/components/DashboardView";
import { InboxSimulatorView } from "@/components/InboxSimulatorView";
import { PipelineView } from "@/components/PipelineView";
import { SettingsView } from "@/components/SettingsView";
import { generateDraftForStep, ReplyEngineResult } from "@/lib/guardrail-engine";
import { COPY } from "@/lib/i18n";
import {
  getIndustryAuditLogs,
  getIndustryClinic,
  getIndustryPlans,
  INDUSTRY_META,
  makeWorkspaceKey,
} from "@/lib/industries";
import type {
  AuditLogEntry,
  ClinicProfile,
  Industry,
  Locale,
  TreatmentPlan,
  WorkspaceDatabase,
  WorkspaceKey,
} from "@/lib/types";

type TabKey = "dashboard" | "pipeline" | "approval" | "inbox" | "settings";

function buildClientDefaultWorkspaces(): WorkspaceDatabase["workspaces"] {
  const keys: WorkspaceKey[] = [
    "clinic_ka",
    "clinic_en",
    "auto_ka",
    "auto_en",
    "realestate_ka",
    "realestate_en",
  ];
  const map = {} as WorkspaceDatabase["workspaces"];
  for (const k of keys) {
    const [ind, loc] = k.split("_") as [Industry, Locale];
    map[k] = {
      clinic: getIndustryClinic(ind, loc),
      plans: getIndustryPlans(ind, loc),
      auditLogs: getIndustryAuditLogs(ind, loc),
    };
  }
  return map;
}

export default function HomePage() {
  const [industry, setIndustry] = useState<Industry>("clinic");
  const [locale, setLocale] = useState<Locale>("ka");
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [lastEngineLabel, setLastEngineLabel] = useState<string | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceDatabase["workspaces"]>(() =>
    buildClientDefaultWorkspaces()
  );
  const [toast, setToast] = useState<{ text: string; tone: "success" | "alert" } | null>(null);

  useEffect(() => {
    try {
      const localRaw = localStorage.getItem("recallflow_cache_v3");
      if (localRaw) {
        const parsed = JSON.parse(localRaw) as WorkspaceDatabase["workspaces"];
        if (parsed?.clinic_ka && parsed?.auto_ka && parsed?.realestate_ka) {
          setWorkspaces(parsed);
        }
      }
    } catch {
      // ignore
    }

    fetch("/api/workspace")
      .then((res) => (res.ok ? res.json() : null))
      .then((db: WorkspaceDatabase | null) => {
        if (db?.workspaces?.clinic_ka) {
          const hasLocal = Boolean(localStorage.getItem("recallflow_cache_v3"));
          if (!hasLocal) {
            setWorkspaces(db.workspaces);
          }
        }
      })
      .catch(() => {});
  }, []);

  const currentKey = makeWorkspaceKey(industry, locale);
  const currentSlice = workspaces[currentKey];
  const clinic = currentSlice.clinic;
  const plans = currentSlice.plans;
  const auditLogs = currentSlice.auditLogs;
  const t = COPY[locale];
  const meta = INDUSTRY_META[industry];

  const nowTime = () =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const showToast = (text: string, tone: "success" | "alert" = "success") => {
    setToast({ text, tone });
    setTimeout(() => setToast(null), 4000);
  };

  const syncToServer = (
    nextWorkspaces: WorkspaceDatabase["workspaces"],
    payload: {
      clinic?: ClinicProfile;
      plans?: TreatmentPlan[];
      auditLog?: AuditLogEntry;
    }
  ) => {
    try {
      localStorage.setItem("recallflow_cache_v3", JSON.stringify(nextWorkspaces));
    } catch {
      // ignore
    }
    fetch("/api/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ industry, locale, ...payload }),
    }).catch(() => {});
  };

  const updatePlans = (
    updater: (prev: TreatmentPlan[]) => TreatmentPlan[],
    auditLog?: Omit<AuditLogEntry, "id" | "timestamp">
  ) => {
    const entry: AuditLogEntry | undefined = auditLog
      ? { ...auditLog, id: `log-${Date.now()}`, timestamp: nowTime() }
      : undefined;

    setWorkspaces((prev) => {
      const slice = prev[currentKey];
      const updatedPlans = updater(slice.plans);
      const updatedLogs = entry ? [entry, ...slice.auditLogs].slice(0, 50) : slice.auditLogs;
      const next: WorkspaceDatabase["workspaces"] = {
        ...prev,
        [currentKey]: {
          ...slice,
          plans: updatedPlans,
          auditLogs: updatedLogs,
        },
      };
      syncToServer(next, { plans: updatedPlans, auditLog: entry });
      return next;
    });
  };

  const updateClinic = (updated: ClinicProfile) => {
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: nowTime(),
      type: "settings",
      title: locale === "ka" ? "გარდრეილები განახლდა" : "Guardrails Updated",
      detail: `${updated.name} • ${updated.approvalMode}`,
    };

    setWorkspaces((prev) => {
      const slice = prev[currentKey];
      const next: WorkspaceDatabase["workspaces"] = {
        ...prev,
        [currentKey]: {
          ...slice,
          clinic: updated,
          auditLogs: [entry, ...slice.auditLogs].slice(0, 50),
        },
      };
      syncToServer(next, { clinic: updated, auditLog: entry });
      return next;
    });
  };

  const dispatchWhatsAppSend = async (to: string, text: string) => {
    try {
      const res = await fetch("/api/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, text }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.deliveryStatus as "simulated" | "sent_via_meta";
      }
    } catch {
      // ignore
    }
    return "simulated" as const;
  };

  const handleImportPlans = (newPlans: TreatmentPlan[]) => {
    const totalVal = newPlans.reduce((s, p) => s + p.planValue, 0);
    updatePlans((prev) => [...newPlans, ...prev], {
      type: "imported",
      title:
        locale === "ka"
          ? `დაემატა ${newPlans.length} ჩანაწერი`
          : `Imported ${newPlans.length} Dormant Record(s)`,
      detail: `${clinic.currency}${totalVal.toLocaleString()} ${
        locale === "ka" ? "ჯამური პოტენციალი" : "pipeline added"
      }`,
    });
    showToast(
      locale === "ka"
        ? `დაემატა ${newPlans.length} ჩანაწერი ბაზაში`
        : `Imported ${newPlans.length} record(s)`
    );
  };

  const handleGenerateDraft = (planId: string, stepNumber: 1 | 2 | 3 = 1) => {
    const target = plans.find((p) => p.id === planId);
    if (!target) return;
    const draft = generateDraftForStep(target, clinic, locale, stepNumber, industry);

    if (clinic.approvalMode === "autopilot") {
      void dispatchWhatsAppSend(target.phone, draft.text);
      updatePlans(
        (prev) =>
          prev.map((p) =>
            p.id !== planId
              ? p
              : {
                  ...p,
                  status: "in_sequence",
                  sequenceStep: stepNumber,
                  draftMessage: undefined,
                  messages: [
                    ...p.messages,
                    {
                      id: `ai-${Date.now()}`,
                      sender: "ai",
                      text: draft.text,
                      timestamp: nowTime(),
                      channel: "whatsapp",
                      deliveryStatus: "simulated",
                      guardrails: draft.guardrails,
                    },
                  ],
                }
          ),
        {
          type: "sent",
          title:
            locale === "ka"
              ? `ავტოპილოტი: ნაბიჯი ${stepNumber}/3 გაიგზავნა`
              : `Autopilot: Step ${stepNumber}/3 Sent`,
          detail: `${target.patientName} (${clinic.currency}${target.planValue.toLocaleString()})`,
        }
      );
      showToast(
        locale === "ka"
          ? "ავტოპილოტი: მესიჯი გაიგზავნა WhatsApp-ში"
          : "Autopilot: Message sent via WhatsApp"
      );
      return;
    }

    updatePlans((prev) =>
      prev.map((p) =>
        p.id !== planId
          ? p
          : {
              ...p,
              status: "needs_approval",
              sequenceStep: stepNumber,
              draftMessage: draft,
            }
      )
    );
    showToast(
      locale === "ka"
        ? `ნაბიჯი ${stepNumber}/3 დაემატა დადასტურების რიგში`
        : `Step ${stepNumber}/3 draft added to Approval Queue`
    );
  };

  const handleApproveDraft = async (planId: string, editedText: string) => {
    const target = plans.find((p) => p.id === planId);
    if (!target) return;
    const deliveryStatus = await dispatchWhatsAppSend(target.phone, editedText);

    updatePlans(
      (prev) =>
        prev.map((p) => {
          if (p.id !== planId) return p;
          return {
            ...p,
            status: "in_sequence",
            draftMessage: undefined,
            messages: [
              ...p.messages,
              {
                id: `ai-${Date.now()}`,
                sender: "ai",
                text: editedText,
                timestamp: nowTime(),
                channel: "whatsapp",
                deliveryStatus,
                guardrails: p.draftMessage?.guardrails,
              },
            ],
          };
        }),
      {
        type: "approved",
        title: locale === "ka" ? "მესიჯი დადასტურდა და გაიგზავნა" : "Draft Approved & Sent",
        detail: `${target.patientName} • ${target.procedure}`,
      }
    );
    setSelectedPlanId(planId);
    showToast(
      locale === "ka"
        ? "დადასტურებულია და გაიგზავნა WhatsApp-ში!"
        : "Approved & sent via WhatsApp!"
    );
  };

  const handleApproveAll = () => {
    const count = plans.filter((p) => p.status === "needs_approval" && p.draftMessage).length;
    updatePlans(
      (prev) =>
        prev.map((p) => {
          if (p.status !== "needs_approval" || !p.draftMessage) return p;
          void dispatchWhatsAppSend(p.phone, p.draftMessage.text);
          return {
            ...p,
            status: "in_sequence",
            draftMessage: undefined,
            messages: [
              ...p.messages,
              {
                id: `ai-${Date.now()}-${p.id}`,
                sender: "ai",
                text: p.draftMessage.text,
                timestamp: nowTime(),
                channel: "whatsapp",
                deliveryStatus: "simulated",
                guardrails: p.draftMessage.guardrails,
              },
            ],
          };
        }),
      {
        type: "approved",
        title:
          locale === "ka"
            ? `რიგის ${count} მესიჯი დადასტურდა`
            : `Bulk Approved ${count} Drafts`,
        detail: locale === "ka" ? "გაიგზავნა WhatsApp-ით" : "Dispatched via WhatsApp",
      }
    );
    showToast(
      locale === "ka"
        ? "რიგის ყველა მესიჯი გაიგზავნა!"
        : "All queued drafts approved & sent!"
    );
  };

  const handleSkipDraft = (planId: string) => {
    updatePlans((prev) =>
      prev.map((p) =>
        p.id === planId ? { ...p, status: "pending", draftMessage: undefined, sequenceStep: 0 } : p
      )
    );
  };

  const handleSimulatePatientMessage = async (planId: string, text: string) => {
    const targetPlan = plans.find((p) => p.id === planId);
    if (!targetPlan) return;

    const patientMsg = {
      id: `pat-${Date.now()}`,
      sender: "patient" as const,
      text,
      timestamp: nowTime(),
      channel: "whatsapp" as const,
      deliveryStatus: "received" as const,
    };

    const planWithPatientMsg: TreatmentPlan = {
      ...targetPlan,
      messages: [...targetPlan.messages, patientMsg],
    };

    updatePlans((prev) => prev.map((p) => (p.id === planId ? planWithPatientMsg : p)));

    if (targetPlan.aiPaused) return;

    const res = await fetch("/api/ai/reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientText: text,
        plan: planWithPatientMsg,
        clinic,
        locale,
        industry,
      }),
    });

    if (!res.ok) return;
    const data = (await res.json()) as ReplyEngineResult;
    setLastEngineLabel(data.engineLabel || null);

    const auditEntry: Omit<AuditLogEntry, "id" | "timestamp"> | undefined =
      data.newStatus === "booked"
        ? {
            type: "booked",
            title: locale === "ka" ? "ჯავშანი დაბრუნდა კალენდარში" : "Booking Confirmed",
            detail: `${targetPlan.patientName} — ${data.bookedSlot || clinic.availableSlots[0]}`,
            amountImpact: targetPlan.planValue,
          }
        : data.newStatus === "escalated"
        ? {
            type: "escalated",
            title:
              locale === "ka"
                ? `${meta.escalationLabelKa} გააქტიურდა`
                : `${meta.escalationLabelEn} Triggered`,
            detail: data.escalationSummary || targetPlan.patientName,
          }
        : data.newStatus === "opted_out"
        ? {
            type: "opted_out",
            title: locale === "ka" ? "შეტყობინებები შეწყდა (Opt-Out)" : "Opt-Out Processed",
            detail: targetPlan.patientName,
          }
        : undefined;

    updatePlans(
      (prev) =>
        prev.map((p) => {
          if (p.id !== planId) return p;
          return {
            ...p,
            status: data.newStatus,
            bookedSlot: data.bookedSlot || p.bookedSlot,
            escalationSummary: data.escalationSummary || p.escalationSummary,
            aiPaused: data.newStatus === "escalated" ? true : p.aiPaused,
            messages: [
              ...p.messages,
              {
                id: `ai-${Date.now() + 1}`,
                sender: "ai",
                text: data.replyText,
                timestamp: nowTime(),
                channel: "whatsapp",
                deliveryStatus: "simulated",
                guardrails: data.guardrails,
                escalationReason: data.escalationSummary,
              },
            ],
          };
        }),
      auditEntry
    );

    if (data.newStatus === "booked") {
      showToast(
        locale === "ka"
          ? `🎉 დაიჯავშნა! +${clinic.currency}${targetPlan.planValue.toLocaleString()} დაემატა დაბრუნებულ შემოსავალს`
          : `🎉 Booked! +${clinic.currency}${targetPlan.planValue.toLocaleString()} added to Recovered Revenue`,
        "success"
      );
    } else if (data.newStatus === "escalated") {
      showToast(
        locale === "ka"
          ? `🚨 გარდრეილი: AI შეჩერდა და გადაეცა ${targetPlan.doctorName}-ს`
          : `🚨 Guardrail: AI paused & escalated to ${targetPlan.doctorName}`,
        "alert"
      );
    }
  };

  const handleCoordinatorReply = (planId: string, text: string) => {
    const target = plans.find((p) => p.id === planId);
    if (target) void dispatchWhatsAppSend(target.phone, text);
    updatePlans((prev) =>
      prev.map((p) =>
        p.id === planId
          ? {
              ...p,
              status: p.status === "escalated" ? "replied" : p.status,
              messages: [
                ...p.messages,
                {
                  id: `coord-${Date.now()}`,
                  sender: "coordinator",
                  text,
                  timestamp: nowTime(),
                  channel: "whatsapp",
                  deliveryStatus: "simulated",
                },
              ],
            }
          : p
      )
    );
  };

  const handleToggleAiPause = (planId: string) => {
    updatePlans((prev) =>
      prev.map((p) => (p.id === planId ? { ...p, aiPaused: !p.aiPaused } : p))
    );
  };

  const handleMarkBooked = (planId: string) => {
    const target = plans.find((p) => p.id === planId);
    updatePlans(
      (prev) =>
        prev.map((p) =>
          p.id === planId
            ? {
                ...p,
                status: "booked",
                bookedSlot: p.bookedSlot || clinic.availableSlots[0],
              }
            : p
        ),
      target
        ? {
            type: "booked",
            title: locale === "ka" ? "ჯავშანი დადასტურდა" : "Booking Confirmed",
            detail: `${target.patientName} — ${target.procedure}`,
            amountImpact: target.planValue,
          }
        : undefined
    );
    if (target) {
      showToast(
        locale === "ka"
          ? `ჩაწერილია! +${clinic.currency}${target.planValue.toLocaleString()} დაემატა ROI-ს`
          : `Marked booked! +${clinic.currency}${target.planValue.toLocaleString()} added to ROI`
      );
    }
  };

  const handleResetDemo = async () => {
    try {
      localStorage.removeItem("recallflow_cache_v3");
    } catch {
      // ignore
    }
    const res = await fetch("/api/workspace", { method: "DELETE" });
    if (res.ok) {
      const fresh = (await res.json()) as WorkspaceDatabase;
      setWorkspaces(fresh.workspaces);
    } else {
      setWorkspaces(buildClientDefaultWorkspaces());
    }
    showToast(locale === "ka" ? "დემო მონაცემები განულდა" : "Demo workspace reset");
  };

  const approvalCount = plans.filter((p) => p.status === "needs_approval").length;
  const escalationCount = plans.filter((p) => p.status === "escalated").length;

  const industryOptions: {
    key: Industry;
    labelKa: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { key: "clinic", labelKa: "მედიცინა", labelEn: "Medical", icon: Stethoscope },
    { key: "auto", labelKa: "ავტო / EV", labelEn: "Auto / EV", icon: Car },
    { key: "realestate", labelKa: "უძრავი ქონ.", labelEn: "Real Estate", icon: Building2 },
  ];

  const navItems: {
    key: TabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeTone?: "amber" | "rose";
  }[] = [
    { key: "dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    {
      key: "pipeline",
      label: locale === "ka" ? "გაჩერებული ბაზა" : "Dormant Pipeline",
      icon: FileSpreadsheet,
    },
    {
      key: "approval",
      label: t.nav.approval,
      icon: ClipboardCheck,
      badge: approvalCount || undefined,
      badgeTone: "amber",
    },
    {
      key: "inbox",
      label: t.nav.inbox,
      icon: MessageSquareText,
      badge: escalationCount || undefined,
      badgeTone: "rose",
    },
    {
      key: "settings",
      label: locale === "ka" ? "გარდრეილები" : "Guardrails",
      icon: Settings,
    },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-extrabold tracking-tight text-slate-900">
              RecallFlow <span className="text-teal-700">AI</span>
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              {locale === "ka" ? meta.brandSubtitleKa : meta.brandSubtitleEn}
            </div>
          </div>
        </div>

        {/* 3-Industry Switcher */}
        <div className="border-b border-slate-100 px-3 py-3">
          <div className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {locale === "ka" ? "ინდუსტრიის რეჟიმი (3-in-1)" : "Industry Vertical (3-in-1)"}
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {industryOptions.map((opt) => {
              const Icon = opt.icon;
              const active = industry === opt.key;
              return (
                <button
                  key={opt.key}
                  data-testid={`industry-${opt.key}`}
                  onClick={() => {
                    setIndustry(opt.key);
                    setSelectedPlanId(null);
                    setLastEngineLabel(null);
                  }}
                  className={`flex flex-col items-center gap-1 rounded-lg px-1.5 py-2 text-[10px] font-bold transition cursor-pointer ${
                    active
                      ? "bg-teal-700 text-white shadow-xs"
                      : "text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="truncate">{locale === "ka" ? opt.labelKa : opt.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  active
                    ? "bg-teal-50 text-teal-900"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${active ? "text-teal-700" : "text-slate-400"}`} />
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      item.badgeTone === "rose"
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-3">
            <Link
              href={`/pitch?industry=${industry}&lang=${locale}`}
              className="flex w-full items-center gap-2.5 rounded-xl border border-dashed border-teal-300 bg-teal-50/50 px-3.5 py-2.5 text-xs font-bold text-teal-900 transition hover:bg-teal-100/70"
            >
              <Calculator className="h-4 w-4 text-teal-700" />
              {t.actions.pitchPage}
            </Link>
          </div>
        </nav>

        {/* Bottom Mode & Locale Switcher */}
        <div className="space-y-3 border-t border-slate-100 p-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>{t.modeLabel}</span>
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
            </div>
            <div className="mt-1 text-xs font-bold text-slate-800">
              {clinic.approvalMode === "approval_required" ? t.approvalRequired : t.autopilot}
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              onClick={() => {
                setLocale("ka");
                setSelectedPlanId(null);
              }}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                locale === "ka" ? "bg-white text-teal-900 shadow-xs" : "text-slate-500"
              }`}
            >
              <Globe className="h-3.5 w-3.5" /> ქართული (₾)
            </button>
            <button
              onClick={() => {
                setLocale("en");
                setSelectedPlanId(null);
              }}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                locale === "en" ? "bg-white text-teal-900 shadow-xs" : "text-slate-500"
              }`}
            >
              <Globe className="h-3.5 w-3.5" /> Global ($)
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-5 py-3.5 backdrop-blur-md">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">{clinic.name}</h1>
              <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800 ring-1 ring-teal-200">
                {locale === "ka" ? meta.badgeKa : meta.badgeEn}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {clinic.city} • {navItems.find((i) => i.key === activeTab)?.label}
            </p>
          </div>

          {/* Mobile Industry & Locale Controls */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <select
              value={industry}
              onChange={(e) => {
                setIndustry(e.target.value as Industry);
                setSelectedPlanId(null);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-bold text-slate-700"
            >
              {industryOptions.map((o) => (
                <option key={o.key} value={o.key}>
                  {locale === "ka" ? o.labelKa : o.labelEn}
                </option>
              ))}
            </select>
            <button
              onClick={() => setLocale(locale === "ka" ? "en" : "ka")}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700"
            >
              {locale === "ka" ? "EN ($)" : "KA (₾)"}
            </button>
          </div>

          <div className="hidden items-center gap-2.5 sm:flex">
            <Link
              href={`/pitch?industry=${industry}&lang=${locale}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Calculator className="h-3.5 w-3.5 text-teal-700" />
              {locale === "ka" ? "ROI კალკულატორი" : "ROI Calculator"}
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {locale === "ka" ? "WhatsApp API აქტიურია" : "WhatsApp API Live"}
            </span>
          </div>
        </header>

        {/* Mobile Tabs Bar */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 lg:hidden">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                activeTab === item.key ? "bg-teal-700 text-white" : "text-slate-600"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 max-w-md">
            <div
              className={`rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${
                toast.tone === "alert" ? "bg-rose-600" : "bg-slate-900"
              }`}
            >
              {toast.text}
            </div>
          </div>
        )}

        {/* Active View */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-5 sm:p-6">
          {activeTab === "dashboard" && (
            <DashboardView
              industry={industry}
              locale={locale}
              clinic={clinic}
              plans={plans}
              auditLogs={auditLogs}
              onNavigate={(tab, patientId) => {
                if (patientId) setSelectedPlanId(patientId);
                setActiveTab(tab);
              }}
            />
          )}

          {activeTab === "pipeline" && (
            <PipelineView
              key={currentKey}
              industry={industry}
              locale={locale}
              clinic={clinic}
              plans={plans}
              onImportPlans={handleImportPlans}
              onGenerateDraft={handleGenerateDraft}
              onOpenChat={(id) => {
                setSelectedPlanId(id);
                setActiveTab("inbox");
              }}
              onOpenApproval={() => setActiveTab("approval")}
            />
          )}

          {activeTab === "approval" && (
            <ApprovalQueueView
              industry={industry}
              locale={locale}
              clinic={clinic}
              plans={plans}
              onApproveDraft={(id, text) => void handleApproveDraft(id, text)}
              onSkipDraft={handleSkipDraft}
              onApproveAll={handleApproveAll}
              onToggleMode={(mode) => updateClinic({ ...clinic, approvalMode: mode })}
            />
          )}

          {activeTab === "inbox" && (
            <InboxSimulatorView
              industry={industry}
              locale={locale}
              clinic={clinic}
              plans={plans}
              selectedPlanId={selectedPlanId}
              lastEngineLabel={lastEngineLabel}
              onSelectPlan={setSelectedPlanId}
              onSimulatePatientMessage={handleSimulatePatientMessage}
              onCoordinatorReply={handleCoordinatorReply}
              onToggleAiPause={handleToggleAiPause}
              onMarkBooked={handleMarkBooked}
            />
          )}

          {activeTab === "settings" && (
            <SettingsView
              key={currentKey}
              industry={industry}
              locale={locale}
              clinic={clinic}
              onSaveClinic={updateClinic}
              onResetDemo={() => void handleResetDemo()}
            />
          )}
        </main>
      </div>
    </div>
  );
}
