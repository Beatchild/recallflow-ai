"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Building2,
  Car,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  Globe,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Target,
} from "lucide-react";
import { ApprovalQueueView } from "@/components/ApprovalQueueView";
import { DashboardView } from "@/components/DashboardView";
import { InboxSimulatorView } from "@/components/InboxSimulatorView";
import { LeadsCrmView } from "@/components/LeadsCrmView";
import { PipelineView } from "@/components/PipelineView";
import { SettingsView } from "@/components/SettingsView";
import {
  generateDraftForStep,
  ReplyEngineResult,
  runDeterministicGuardrailReply,
} from "@/lib/guardrail-engine";
import { COPY } from "@/lib/i18n";
import { fetchLeadsClient, IS_STATIC_MODE } from "@/lib/leads-client";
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

type TabKey = "dashboard" | "pipeline" | "approval" | "inbox" | "leads" | "settings";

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
  const [leadsCount, setLeadsCount] = useState<number>(3);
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

    if (IS_STATIC_MODE) {
      fetchLeadsClient()
        .then((list) => setLeadsCount(list.length))
        .catch(() => {});
      return;
    }

    fetch("/api/workspace")
      .then((res) => (res.ok ? res.json() : null))
      .then((db: WorkspaceDatabase | null) => {
        if (db?.workspaces?.clinic_ka) {
          if (Array.isArray(db.pilotLeads)) setLeadsCount(db.pilotLeads.length);
          const hasLocal = Boolean(localStorage.getItem("recallflow_cache_v3"));
          if (!hasLocal) {
            setWorkspaces(db.workspaces);
          }
        }
      })
      .catch(() => {});
  }, []);

  // Power-user keyboard shortcuts (1-6) for instant tab switching
  useEffect(() => {
    const tabOrder: TabKey[] = ["dashboard", "pipeline", "approval", "inbox", "leads", "settings"];
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < tabOrder.length) {
        setActiveTab(tabOrder[idx]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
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
    if (IS_STATIC_MODE) return;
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
      title: locale === "ka" ? "გარდრეილები განახლდა" : "Guardrails updated",
      detail: `${updated.name} — ${updated.approvalMode}`,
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
    if (IS_STATIC_MODE) return "simulated" as const;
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
          : `Imported ${newPlans.length} dormant record(s)`,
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
              : `Autopilot: Step ${stepNumber}/3 sent`,
          detail: `${target.patientName} (${clinic.currency}${target.planValue.toLocaleString()})`,
        }
      );
      showToast(
        locale === "ka"
          ? "ავტოპილოტი: მესიჯი გაიგზავნა WhatsApp-ით"
          : "Autopilot: Message dispatched via WhatsApp"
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
        : `Step ${stepNumber}/3 draft queued for approval`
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
        title: locale === "ka" ? "მესიჯი დადასტურდა და გაიგზავნა" : "Draft approved and sent",
        detail: `${target.patientName} — ${target.procedure}`,
      }
    );
    setSelectedPlanId(planId);
    showToast(
      locale === "ka"
        ? "დადასტურებულია და გაიგზავნა WhatsApp-ით"
        : "Approved and sent via WhatsApp"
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
            : `Bulk approved ${count} drafts`,
        detail: locale === "ka" ? "გაიგზავნა WhatsApp-ით" : "Dispatched via WhatsApp",
      }
    );
    showToast(
      locale === "ka"
        ? "რიგის ყველა მესიჯი გაიგზავნა"
        : "All queued drafts approved and sent"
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

    let data: ReplyEngineResult | null = null;
    if (!IS_STATIC_MODE) {
      try {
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
        if (res.ok) {
          data = (await res.json()) as ReplyEngineResult;
        }
      } catch {
        // fallback cleanly to deterministic client engine
      }
    }

    if (!data) {
      data = runDeterministicGuardrailReply(text, planWithPatientMsg, clinic, locale, industry);
    }
    setLastEngineLabel(data.engineLabel || null);

    const auditEntry: Omit<AuditLogEntry, "id" | "timestamp"> | undefined =
      data.newStatus === "booked"
        ? {
            type: "booked",
            title: locale === "ka" ? "ჯავშანი დაბრუნდა კალენდარში" : "Booking confirmed",
            detail: `${targetPlan.patientName} — ${data.bookedSlot || clinic.availableSlots[0]}`,
            amountImpact: targetPlan.planValue,
          }
        : data.newStatus === "escalated"
        ? {
            type: "escalated",
            title:
              locale === "ka"
                ? `${meta.escalationLabelKa} გააქტიურდა`
                : `${meta.escalationLabelEn} triggered`,
            detail: data.escalationSummary || targetPlan.patientName,
          }
        : data.newStatus === "opted_out"
        ? {
            type: "opted_out",
            title: locale === "ka" ? "შეტყობინებები შეწყდა" : "Opt-out processed",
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
          ? `დაიჯავშნა: +${clinic.currency}${targetPlan.planValue.toLocaleString()} დაემატა დაბრუნებულ შემოსავალს`
          : `Booked: +${clinic.currency}${targetPlan.planValue.toLocaleString()} added to recovered revenue`,
        "success"
      );
    } else if (data.newStatus === "escalated") {
      showToast(
        locale === "ka"
          ? `გარდრეილი გააქტიურდა: AI შეჩერდა და გადაეცა ${targetPlan.doctorName}-ს`
          : `Guardrail triggered: AI paused and escalated to ${targetPlan.doctorName}`,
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
            title: locale === "ka" ? "ჯავშანი დადასტურდა" : "Booking confirmed",
            detail: `${target.patientName} — ${target.procedure}`,
            amountImpact: target.planValue,
          }
        : undefined
    );
    if (target) {
      showToast(
        locale === "ka"
          ? `ჩაწერილია: +${clinic.currency}${target.planValue.toLocaleString()} დაემატა ROI-ს`
          : `Marked booked: +${clinic.currency}${target.planValue.toLocaleString()} added to ROI`
      );
    }
  };

  const handleResetDemo = async () => {
    try {
      localStorage.removeItem("recallflow_cache_v3");
    } catch {
      // ignore
    }
    if (IS_STATIC_MODE) {
      setWorkspaces(buildClientDefaultWorkspaces());
      showToast(locale === "ka" ? "დემო მონაცემები განულდა" : "Demo workspace reset");
      return;
    }
    try {
      const res = await fetch("/api/workspace", { method: "DELETE" });
      if (res.ok) {
        const fresh = (await res.json()) as WorkspaceDatabase;
        setWorkspaces(fresh.workspaces);
      } else {
        setWorkspaces(buildClientDefaultWorkspaces());
      }
    } catch {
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
    { key: "realestate", labelKa: "უძრავი", labelEn: "Realty", icon: Building2 },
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
      label: locale === "ka" ? "გაჩერებული ბაზა" : "Dormant pipeline",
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
      key: "leads",
      label: locale === "ka" ? "პილოტის ლიდები" : "Pilot leads",
      icon: Target,
      badge: leadsCount || undefined,
      badgeTone: "amber",
    },
    {
      key: "settings",
      label: locale === "ka" ? "გარდრეილები" : "Guardrails",
      icon: Settings,
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#09090B] text-[#FAFAFA]">
      {/* Left Precision Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[256px] shrink-0 flex-col border-r border-white/[0.08] bg-[#0D0D0F] lg:flex">
        {/* Wordmark */}
        <div className="flex h-14 items-center justify-between border-b border-white/[0.07] px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-emerald-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
              <Activity className="h-4 w-4" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[14px] font-semibold tracking-[-0.025em] text-[#FAFAFA]">
                RecallFlow
              </span>
              <span className="font-mono-num rounded border border-white/[0.08] bg-white/[0.03] px-1 py-0.5 text-[10px] text-[#71717A]">
                v2
              </span>
            </div>
          </div>
        </div>

        {/* 3-Industry Recessed Switcher */}
        <div className="border-b border-white/[0.07] px-3 py-3">
          <div className="font-mono-num mb-2 px-1 text-[10px] font-medium uppercase tracking-[0.08em] text-[#52525B]">
            {locale === "ka" ? "სექტორი" : "Vertical"}
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-white/[0.07] bg-[#09090B] p-1">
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
                  className={`btn-press flex flex-col items-center gap-1 rounded-md px-1.5 py-2 text-[11px] font-medium cursor-pointer ${
                    active
                      ? "surface-elevated text-[#FAFAFA]"
                      : "border border-transparent text-[#71717A] hover:text-[#A1A1AA]"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? "text-emerald-400" : ""}`} />
                  <span className="truncate">{locale === "ka" ? opt.labelKa : opt.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3">
          <div className="font-mono-num mb-1.5 px-2.5 text-[10px] font-medium uppercase tracking-[0.08em] text-[#52525B]">
            {locale === "ka" ? "სამუშაო სივრცე" : "Workspace"}
          </div>
          <div className="space-y-0.5">
            {navItems.map((item, idx) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveTab(item.key)}
                  className={`btn-press group relative flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium cursor-pointer ${
                    active
                      ? "surface-elevated text-[#FAFAFA]"
                      : "border border-transparent text-[#A1A1AA] hover:bg-white/[0.03] hover:text-[#FAFAFA]"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-r-full bg-emerald-400" />
                  )}
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${
                        active ? "text-emerald-400" : "text-[#71717A] group-hover:text-[#A1A1AA]"
                      }`}
                    />
                    {item.label}
                  </span>
                  <span className="flex items-center gap-1.5">
                    {item.badge ? (
                      <span
                        className={`font-mono-num rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          item.badgeTone === "rose"
                            ? "border border-rose-500/30 bg-rose-500/15 text-rose-400"
                            : "border border-amber-500/30 bg-amber-500/15 text-amber-400"
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : (
                      <kbd className="font-mono-num hidden rounded border border-white/[0.07] bg-[#09090B] px-1.5 py-0.5 text-[10px] text-[#52525B] group-hover:inline-block">
                        {idx + 1}
                      </kbd>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5">
            <div className="font-mono-num mb-1.5 px-2.5 text-[10px] font-medium uppercase tracking-[0.08em] text-[#52525B]">
              {locale === "ka" ? "გაყიდვები" : "Growth"}
            </div>
            <Link
              href={`/pitch?industry=${industry}&lang=${locale}`}
              className="btn-press flex w-full items-center justify-between rounded-lg border border-white/[0.08] bg-[#111113] px-3 py-2 text-xs font-medium text-[#A1A1AA] hover:border-white/[0.16] hover:text-[#FAFAFA]"
            >
              <span>{t.actions.pitchPage}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#71717A]" />
            </Link>
          </div>
        </nav>

        {/* Bottom Mode & Locale */}
        <div className="space-y-2 border-t border-white/[0.07] p-3">
          <div className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-[#09090B] px-3 py-2">
            <div>
              <div className="font-mono-num text-[10px] uppercase tracking-[0.06em] text-[#52525B]">
                {t.modeLabel}
              </div>
              <div className="mt-0.5 text-xs font-medium text-[#FAFAFA]">
                {clinic.approvalMode === "approval_required" ? t.approvalRequired : t.autopilot}
              </div>
            </div>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-lg border border-white/[0.07] bg-[#09090B] p-1">
            <button
              onClick={() => {
                setLocale("ka");
                setSelectedPlanId(null);
              }}
              className={`btn-press flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium cursor-pointer ${
                locale === "ka"
                  ? "surface-elevated text-[#FAFAFA]"
                  : "border border-transparent text-[#71717A] hover:text-[#A1A1AA]"
              }`}
            >
              <Globe className="h-3 w-3" /> KA (₾)
            </button>
            <button
              onClick={() => {
                setLocale("en");
                setSelectedPlanId(null);
              }}
              className={`btn-press flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium cursor-pointer ${
                locale === "en"
                  ? "surface-elevated text-[#FAFAFA]"
                  : "border border-transparent text-[#71717A] hover:text-[#A1A1AA]"
              }`}
            >
              <Globe className="h-3 w-3" /> Global ($)
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Minimal Hairline Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#09090B]/85 px-6 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <span className="hidden rounded border border-white/[0.08] bg-[#111113] px-2 py-0.5 font-medium text-[#A1A1AA] sm:inline-flex">
              {locale === "ka" ? meta.badgeKa : meta.badgeEn}
            </span>
            <span className="hidden text-[#52525B] sm:inline">/</span>
            <h1 className="truncate text-[13px] font-semibold tracking-[-0.015em] text-[#FAFAFA]">
              {clinic.name}
            </h1>
            <span className="hidden text-[#52525B] md:inline">·</span>
            <span className="hidden truncate text-xs text-[#71717A] md:inline">
              {clinic.city}
            </span>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <select
              value={industry}
              onChange={(e) => {
                setIndustry(e.target.value as Industry);
                setSelectedPlanId(null);
              }}
              className="rounded-md border border-white/[0.12] bg-[#111113] px-2 py-1 text-xs font-medium text-[#FAFAFA]"
            >
              {industryOptions.map((o) => (
                <option key={o.key} value={o.key}>
                  {locale === "ka" ? o.labelKa : o.labelEn}
                </option>
              ))}
            </select>
            <button
              onClick={() => setLocale(locale === "ka" ? "en" : "ka")}
              className="rounded-md border border-white/[0.12] bg-[#111113] px-2 py-1 text-xs font-medium text-[#FAFAFA]"
            >
              {locale === "ka" ? "EN" : "KA"}
            </button>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <Link
              href={`/pitch?industry=${industry}&lang=${locale}`}
              className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#111113] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] hover:border-white/[0.18] hover:text-[#FAFAFA]"
            >
              {locale === "ka" ? "ROI კალკულატორი" : "ROI Calculator"}
              <ArrowUpRight className="h-3.5 w-3.5 text-[#71717A]" />
            </Link>
            <span className="font-mono-num inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] px-2.5 py-1.5 text-[11px] font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              WhatsApp API
            </span>
          </div>
        </header>

        {/* Mobile Tabs Bar */}
        <div className="flex gap-1 overflow-x-auto border-b border-white/[0.08] bg-[#111113] px-3 py-2 lg:hidden">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium ${
                activeTab === item.key
                  ? "surface-elevated text-[#FAFAFA]"
                  : "text-[#71717A]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Precision Toast */}
        {toast && (
          <div className="animate-toast-in fixed bottom-5 right-5 z-50 max-w-md">
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium text-[#FAFAFA] shadow-2xl ${
                toast.tone === "alert"
                  ? "border-rose-500/40 bg-[#18181B]"
                  : "border-emerald-500/40 bg-[#18181B]"
              }`}
            >
              {toast.tone === "alert" ? (
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              )}
              <span>{toast.text}</span>
            </div>
          </div>
        )}

        {/* Active View */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 p-5 sm:p-7">
          <div key={`${activeTab}-${currentKey}`} className="animate-view-in">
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

          {activeTab === "leads" && (
            <LeadsCrmView
              industry={industry}
              locale={locale}
              onLeadsCountChange={setLeadsCount}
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
          </div>
        </main>
      </div>
    </div>
  );
}
