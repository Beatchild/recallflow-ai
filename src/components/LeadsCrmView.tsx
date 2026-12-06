"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Link2,
  MessageCircle,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  buildShareablePitchUrl,
  buildWhatsAppDirectUrl,
  extractPhoneDigits,
  extractWebsiteUrl,
  FounderDeliveryConfig,
  getFounderConfig,
  REAL_GLOBAL_PROSPECTS,
  REAL_TBILISI_PROSPECTS,
  saveFounderConfig,
} from "@/lib/founder-config";
import { INDUSTRY_META } from "@/lib/industries";
import {
  createLeadClient,
  deleteLeadClient,
  fetchLeadsClient,
  updateLeadStageClient,
  upsertSeedProspectsClient,
} from "@/lib/leads-client";
import type { Industry, LeadStage, Locale, PilotLead } from "@/lib/types";

interface LeadsCrmViewProps {
  industry: Industry;
  locale: Locale;
  onLeadsCountChange?: (count: number) => void;
}

const STAGE_STYLES: Record<LeadStage, string> = {
  new: "border-white/[0.12] bg-white/[0.04] text-[#A1A1AA]",
  contacted: "border-white/[0.16] bg-[#18181B] text-[#FAFAFA]",
  demo: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  pilot: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  won: "border-emerald-500/45 bg-emerald-500/20 text-emerald-400",
};

const STAGE_LABELS: Record<Locale, Record<LeadStage, string>> = {
  ka: {
    new: "ახალი",
    contacted: "მიწერილი",
    demo: "დემო",
    pilot: "პილოტი",
    won: "გადამხდელი",
  },
  en: {
    new: "New",
    contacted: "Contacted",
    demo: "Demo",
    pilot: "Pilot",
    won: "Won",
  },
};

function buildColdScript(lead: PilotLead, pitchLink?: string): string {
  const first = lead.contactName.split(" ")[0];
  const linkSuffixKa = pitchLink ? `\n\nROI კალკულატორი და დემო: ${pitchLink}` : "";
  const linkSuffixEn = pitchLink ? `\n\nInteractive ROI demo: ${pitchLink}` : "";

  if (lead.locale === "ka") {
    if (lead.industry === "auto") {
      return `გამარჯობა ${first}, ვნახე ${lead.clinicName}. ერთი კონკრეტული კითხვა: დიაგნოსტიკის მერე რამდენი მძღოლი გადის „მოვიფიქრებ“-ით მაღალჩეკიან რემონტზე (EV/ჰიბრიდი, კოლოფი, ძრავი)? ავაწყვე WhatsApp სისტემა უსაფრთხოების გარდრეილებით, რომელიც ეტაპობრივი განვადებით აბრუნებს ამ შეფასებებს ლიფტზე. 14 დღე უფასოდ ვტესტავთ — თუ 3+ მანქანას ვერ დაგიბრუნებთ, 0 ₾. შემიძლია 5 წუთით გაჩვენოთ?${linkSuffixKa}`;
    }
    if (lead.industry === "realestate") {
      return `გამარჯობა ${first}, ვნახე ${lead.clinicName}. გაყიდვების ბაზაში ალბათ ათობით „გაციებული“ მყიდველია ბოლო 6 თვიდან. ავაწყვე WhatsApp AI სისტემა (იურიდიული გარდრეილებით), რომელიც განახლებული შიდა განვადებით აბრუნებს მათ შოურუმში. 14-დღიანი უფასო პილოტი გვაქვს — შედეგის გარეშე 0 ₾. გაჩვენოთ 5-წუთიანი დემო?${linkSuffixKa}`;
    }
    return `გამარჯობა ${first}, ვნახე ${lead.clinicName} — ძალიან კარგი შეფასებები გაქვთ. კონსულტაციაზე მოსული პაციენტებიდან, ვინც იმპლანტზე/ვინირებზე ამბობს „მოვიფიქრებ“, საშუალოდ რა ნაწილი ბრუნდება? ავაწყვე სისტემა სამედიცინო გარდრეილებით (ალერგიაზე/კლინიკურ კითხვაზე ეგრევე ექიმს აწვდის), რომელიც WhatsApp-ით აბრუნებს ძველ პაციენტებს კალენდარში. 14 დღე უფასო პილოტი — თუ 3+ პაციენტს ვერ დაგიბრუნებთ, 0 ₾. 5 წუთი გექნებათ ამ კვირაში?${linkSuffixKa}`;
  }

  if (lead.industry === "auto") {
    return `Hi ${first}, quick question for ${lead.clinicName}: how many high-margin diagnostic estimates walk out the door unapproved each month? We built a zero-migration WhatsApp/SMS recovery layer with hard vehicle safety guardrails that re-books those bays using your financing & parts tiers. Open to a 5-min look? 14-day zero-risk pilot — fewer than 3 booked bays and you pay $0.${linkSuffixEn}`;
  }
  if (lead.industry === "realestate") {
    return `Hi ${first}, quick question for ${lead.clinicName}: how many high-intent buyers from the last 6 months went quiet in your CRM? We built a WhatsApp revival layer with strict legal/mortgage guardrails that re-books private viewings using your verified payment plans. Open to a 5-min demo? 14-day zero-risk pilot — $0 if we don't book 3+ qualified viewings.${linkSuffixEn}`;
  }
  return `Hi ${first}, most private clinics like ${lead.clinicName} have $150k+ sitting in unscheduled implants, veneers, and aligners because front desks are buried handling today's chairs. We built a zero-migration WhatsApp/SMS recovery layer with deterministic clinical guardrails and a 7-day approval queue. Open to a 5-min look? 14-day pilot — fewer than 3 booked high-value patients and you pay $0.${linkSuffixEn}`;
}

export function LeadsCrmView({ industry, locale, onLeadsCountChange }: LeadsCrmViewProps) {
  const [leads, setLeads] = useState<PilotLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [agreementLead, setAgreementLead] = useState<PilotLead | null>(null);

  // Add outbound lead state
  const [orgName, setOrgName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [adding, setAdding] = useState(false);

  // Founder delivery config & shareable link
  const [founderCfg, setFounderCfg] = useState<FounderDeliveryConfig>({
    whatsapp: "",
    webhookUrl: "",
  });
  const [copiedLink, setCopiedLink] = useState(false);
  const [seedingPack, setSeedingPack] = useState<"tbilisi" | "global" | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [marketFilter, setMarketFilter] = useState<"all" | "ka" | "en">("all");
  const [industryFilter, setIndustryFilter] = useState<"all" | Industry>("all");

  useEffect(() => {
    setFounderCfg(getFounderConfig());
  }, []);

  const updateFounderCfg = (patch: Partial<FounderDeliveryConfig>) => {
    setFounderCfg((prev) => {
      const next = { ...prev, ...patch };
      saveFounderConfig(next);
      return next;
    });
  };

  const getOriginAndBase = () => {
    if (typeof window === "undefined") {
      return { origin: "https://beatchild.github.io", basePath: "/recallflow-ai" };
    }
    const basePath = window.location.pathname.startsWith("/recallflow-ai")
      ? "/recallflow-ai"
      : "";
    return { origin: window.location.origin, basePath };
  };

  const getShareLink = (
    targetIndustry: Industry = industry,
    targetLocale: Locale = locale,
    targetOrg?: string
  ) => {
    const { origin, basePath } = getOriginAndBase();
    return buildShareablePitchUrl(
      origin,
      basePath,
      targetIndustry,
      targetLocale,
      founderCfg,
      targetOrg
    );
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareLink());
    } catch {
      // ignore
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleSeedPack = async (pack: "tbilisi" | "global") => {
    setSeedingPack(pack);
    try {
      const source = pack === "tbilisi" ? REAL_TBILISI_PROSPECTS : REAL_GLOBAL_PROSPECTS;
      const updated = await upsertSeedProspectsClient(source);
      setLeads(updated);
      onLeadsCountChange?.(updated.length);
    } finally {
      setSeedingPack(null);
    }
  };

  const loadLeads = async () => {
    try {
      const list = await fetchLeadsClient();
      setLeads(list);
      onLeadsCountChange?.(list.length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLeads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddOutbound = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !contactName.trim() || !contactInfo.trim()) return;
    setAdding(true);
    try {
      await createLeadClient({
        industry,
        locale,
        clinicName: orgName.trim(),
        contactName: contactName.trim(),
        phoneOrEmail: contactInfo.trim(),
        monthlyConsults: 45,
        estimatedDormantRevenue: locale === "ka" ? 90000 : 120000,
        stage: "new",
        source: "outbound",
      });
      setOrgName("");
      setContactName("");
      setContactInfo("");
      await loadLeads();
    } finally {
      setAdding(false);
    }
  };

  const handleStageChange = async (id: string, stage: LeadStage) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage } : l)));
    await updateLeadStageClient(id, stage);
  };

  const handleDelete = async (id: string) => {
    const next = leads.filter((l) => l.id !== id);
    setLeads(next);
    onLeadsCountChange?.(next.length);
    await deleteLeadClient(id);
  };

  const handleCopyScript = async (lead: PilotLead) => {
    const link = getShareLink(lead.industry || "clinic", lead.locale || "ka", lead.clinicName);
    const script = buildColdScript(lead, link);
    try {
      await navigator.clipboard.writeText(script);
    } catch {
      // ignore
    }
    setCopiedId(lead.id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  const handleExportLeadsCsv = () => {
    const headers = [
      "Account",
      "Contact",
      "Details",
      "Vertical",
      "Market",
      "Stage",
      "Source",
      "Personalized Pitch URL",
    ];
    const esc = (v: string) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = filteredLeads.map((l) => [
      l.clinicName,
      l.contactName,
      l.phoneOrEmail,
      l.industry || "clinic",
      l.locale === "ka" ? "Georgia (GEL)" : "Global (USD)",
      l.stage || "new",
      l.source || "outbound",
      getShareLink(l.industry || "clinic", l.locale || "ka", l.clinicName),
    ]);
    const csv = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `recallflow-pilot-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredLeads = leads.filter((lead) => {
    if (marketFilter !== "all" && (lead.locale || "ka") !== marketFilter) return false;
    if (industryFilter !== "all" && (lead.industry || "clinic") !== industryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${lead.clinicName} ${lead.contactName} ${lead.phoneOrEmail}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const activePilots = leads.filter((l) => l.stage === "pilot").length;
  const bookedDemos = leads.filter((l) => l.stage === "demo").length;
  const payingClients = leads.filter((l) => l.stage === "won").length;
  const projectedMrrUsd = leads.reduce((sum, l) => {
    if (l.stage !== "pilot" && l.stage !== "won") return sum;
    const meta = INDUSTRY_META[l.industry || "clinic"];
    return sum + (l.locale === "ka" ? Math.round(meta.monthlySubKa / 2.7) : meta.monthlySubEn);
  }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-[-0.03em] text-[#FAFAFA]">
            {locale === "ka"
              ? "პილოტის ლიდები და გაყიდვების CRM"
              : "Pilot leads & founder outreach CRM"}
          </h2>
          <p className="mt-1 text-xs text-[#71717A]">
            {locale === "ka"
              ? "პერსონალური Pitch ბმული თითოეული კომპანიისთვის (?org=), 1-კლიკიანი სკრიპტი და დასაბეჭდი პილოტის შეთანხმება."
              : "Per-account personalized pitch links (?org=), 1-click cold scripts, and printable zero-risk pilot agreements."}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={seedingPack !== null}
            onClick={() => void handleSeedPack("tbilisi")}
            className="btn-press inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#18181B] px-3 py-2 text-xs font-medium text-[#FAFAFA] hover:border-white/[0.22] disabled:opacity-50 cursor-pointer"
          >
            <Database className="h-3.5 w-3.5 text-emerald-400" />
            {seedingPack === "tbilisi"
              ? locale === "ka"
                ? "იტვირთება..."
                : "Loading..."
              : locale === "ka"
              ? "+22 საქართველო (₾)"
              : "+22 Georgia (₾)"}
          </button>
          <button
            type="button"
            disabled={seedingPack !== null}
            onClick={() => void handleSeedPack("global")}
            className="btn-press inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#18181B] px-3 py-2 text-xs font-medium text-[#FAFAFA] hover:border-white/[0.22] disabled:opacity-50 cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-emerald-400" />
            {seedingPack === "global"
              ? locale === "ka"
                ? "იტვირთება..."
                : "Loading..."
              : locale === "ka"
              ? "+22 UK / UAE ($)"
              : "+22 UK / UAE ($)"}
          </button>
          <button
            type="button"
            onClick={handleExportLeadsCsv}
            className="btn-press inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111113] px-3 py-2 text-xs font-medium text-[#A1A1AA] hover:border-white/[0.2] hover:text-[#FAFAFA] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
        </div>
      </div>

      {/* Shareable Pitch Link & Direct Lead Delivery Config */}
      <div className="surface-card rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
            <Link2 className="h-3.5 w-3.5 text-emerald-400" />
            {locale === "ka"
              ? "გაზიარების პერსონალური ბმული (კლიენტის ლიდი პირდაპირ შენს WhatsApp-ზე)"
              : "Personal pitch link (routes pilot requests straight to your WhatsApp)"}
          </div>
          <button
            type="button"
            onClick={() => void handleCopyShareLink()}
            className="btn-press inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-1.5 text-[11px] font-semibold text-[#09090B] hover:bg-emerald-400 cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="h-3 w-3" />
                {locale === "ka" ? "ბმული დაკოპირდა" : "Link copied"}
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                {locale === "ka" ? "დააკოპირე Pitch ბმული" : "Copy pitch link"}
              </>
            )}
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="block text-[11px] text-[#71717A]">
              {locale === "ka" ? "შენი WhatsApp ნომერი (მაგ: 995599...)" : "Your WhatsApp number"}
            </label>
            <input
              value={founderCfg.whatsapp}
              onChange={(e) => updateFounderCfg({ whatsapp: e.target.value })}
              placeholder="995599123456"
              className="font-mono-num mt-1 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-1.5 text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:border-emerald-500/60 focus:outline-none"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-[11px] text-[#71717A]">
              {locale === "ka"
                ? "Formspree / Webhook URL (არასავალდებულო)"
                : "Formspree / Webhook URL (optional)"}
            </label>
            <input
              value={founderCfg.webhookUrl}
              onChange={(e) => updateFounderCfg({ webhookUrl: e.target.value })}
              placeholder="https://formspree.io/f/..."
              className="font-mono-num mt-1 w-full rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-1.5 text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:border-emerald-500/60 focus:outline-none"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-[11px] text-[#71717A]">
              {locale === "ka" ? "მზა ბმული (ავტომატურად ემატება სკრიპტს)" : "Live share URL (auto-included in scripts)"}
            </label>
            <div className="font-mono-num mt-1 truncate rounded-lg border border-white/[0.06] bg-[#09090B] px-3 py-1.5 text-[11px] text-emerald-400">
              {getShareLink()}
            </div>
          </div>
        </div>
      </div>

      {/* Hairline 4-Column Pipeline Metrics */}
      <div className="surface-card grid grid-cols-2 divide-y divide-white/[0.08] overflow-hidden rounded-xl lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        <div className="p-5">
          <div className="text-xs text-[#A1A1AA]">
            {locale === "ka" ? "სულ მიზნობრივი ლიდები" : "Total pipeline leads"}
          </div>
          <div className="font-mono-num mt-2 text-2xl font-semibold text-[#FAFAFA]">
            {leads.length}
          </div>
        </div>
        <div className="border-l border-white/[0.08] p-5 lg:border-l-0">
          <div className="text-xs text-[#A1A1AA]">
            {locale === "ka" ? "ჩანიშნული დემოები" : "Demos booked"}
          </div>
          <div className="font-mono-num mt-2 text-2xl font-semibold text-amber-400">
            {bookedDemos}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#A1A1AA]">
            {locale === "ka" ? "აქტიური 14-დღიანი პილოტი" : "Active 14-day pilots"}
          </div>
          <div className="font-mono-num mt-2 text-2xl font-semibold text-emerald-400">
            {activePilots}
          </div>
        </div>
        <div className="border-l border-white/[0.08] p-5 lg:border-l-0">
          <div className="text-xs text-[#A1A1AA]">
            {locale === "ka" ? "პილოტი + გადამხდელი MRR" : "Pilot + Won MRR"}
          </div>
          <div className="font-mono-num mt-2 text-2xl font-semibold text-emerald-400">
            ${projectedMrrUsd.toLocaleString()}
            <span className="ml-1 text-xs font-normal text-[#71717A]">
              ({payingClients} {locale === "ka" ? "გადამხდ." : "won"})
            </span>
          </div>
        </div>
      </div>

      {/* Inline Add Outbound Prospect Form */}
      <form
        onSubmit={handleAddOutbound}
        className="surface-card grid grid-cols-1 gap-2.5 rounded-xl p-4 md:grid-cols-12"
      >
        <input
          required
          value={orgName}
          onChange={(e) => setOrgName(e.target.value)}
          placeholder={locale === "ka" ? "კომპანია / კლინიკა *" : "Clinic / Company name *"}
          className="rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:border-emerald-500/60 focus:outline-none md:col-span-4"
        />
        <input
          required
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
          placeholder={locale === "ka" ? "მფლობელი / მენეჯერი *" : "Owner / Manager *"}
          className="rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:border-emerald-500/60 focus:outline-none md:col-span-3"
        />
        <input
          required
          value={contactInfo}
          onChange={(e) => setContactInfo(e.target.value)}
          placeholder={locale === "ka" ? "WhatsApp / Instagram / Email *" : "WhatsApp / Email *"}
          className="font-mono-num rounded-lg border border-white/[0.1] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:border-emerald-500/60 focus:outline-none md:col-span-3"
        />
        <button
          type="submit"
          disabled={adding}
          className="btn-press inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-[#09090B] hover:bg-emerald-400 disabled:opacity-50 md:col-span-2 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          {locale === "ka" ? "დამატება" : "Add target"}
        </button>
      </form>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-white/[0.08] bg-[#111113] p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              locale === "ka"
                ? "ძიება კომპანიით, დომენით ან ნომრით..."
                : "Search accounts, domains, or contacts..."
            }
            className="w-full rounded-lg border border-white/[0.08] bg-[#09090B] py-1.5 pl-8 pr-3 text-xs text-[#FAFAFA] placeholder:text-[#71717A] focus:border-emerald-500/60 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090B] p-0.5 text-[11px]">
            {(
              [
                { k: "all", ka: "ყველა", en: "All" },
                { k: "ka", ka: "საქართველო (₾)", en: "Georgia (₾)" },
                { k: "en", ka: "Global ($)", en: "Global ($)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.k}
                type="button"
                onClick={() => setMarketFilter(opt.k)}
                className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                  marketFilter === opt.k
                    ? "bg-[#18181B] text-[#FAFAFA]"
                    : "text-[#71717A] hover:text-[#A1A1AA]"
                }`}
              >
                {locale === "ka" ? opt.ka : opt.en}
              </button>
            ))}
          </div>

          <select
            value={industryFilter}
            onChange={(e) => setIndustryFilter(e.target.value as "all" | Industry)}
            className="rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 py-1.5 text-[11px] font-medium text-[#A1A1AA] focus:outline-none cursor-pointer"
          >
            <option value="all">{locale === "ka" ? "ყველა სფერო" : "All verticals"}</option>
            <option value="clinic">{locale === "ka" ? "მედიცინა" : "Medical"}</option>
            <option value="auto">{locale === "ka" ? "ავტო / EV" : "Auto / EV"}</option>
            <option value="realestate">{locale === "ka" ? "უძრავი ქონება" : "Real Estate"}</option>
          </select>

          <span className="font-mono-num px-1 text-[11px] text-[#71717A]">
            {filteredLeads.length}/{leads.length}
          </span>
        </div>
      </div>

      {/* Leads Hairline Table — 4-Column Zero-Overflow Layout */}
      <div className="surface-card overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#09090B]/60 text-[#71717A]">
              <tr>
                <th className="px-4 py-3 font-medium">
                  {locale === "ka" ? "ორგანიზაცია და კონტაქტი" : "Account & contact"}
                </th>
                <th className="whitespace-nowrap px-3 py-3 font-medium">
                  {locale === "ka" ? "სფერო" : "Vertical"}
                </th>
                <th className="whitespace-nowrap px-3 py-3 font-medium">
                  {locale === "ka" ? "ეტაპი" : "Stage"}
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-right font-medium">
                  {locale === "ka" ? "გაყიდვის იარაღები" : "Sales actions"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[#71717A]">
                    {locale === "ka" ? "იტვირთება..." : "Loading leads..."}
                  </td>
                </tr>
              ) : filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[#71717A]">
                    {locale === "ka" ? "ფილტრით ჩანაწერი არ მოიძებნა" : "No matching accounts"}
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const stage: LeadStage = lead.stage || "new";
                  const websiteUrl = extractWebsiteUrl(lead.phoneOrEmail);
                  const phoneDigits = extractPhoneDigits(lead.phoneOrEmail);
                  const personalPitchUrl = getShareLink(
                    lead.industry || "clinic",
                    lead.locale || "ka",
                    lead.clinicName
                  );
                  const scriptText = buildColdScript(lead, personalPitchUrl);

                  return (
                    <tr key={lead.id} className="transition-colors hover:bg-white/[0.025]">
                      <td className="max-w-[260px] px-3.5 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-medium text-[#FAFAFA]">
                            {lead.clinicName}
                          </span>
                          {websiteUrl && (
                            <a
                              href={websiteUrl}
                              target="_blank"
                              rel="noreferrer"
                              title={websiteUrl}
                              className="shrink-0 text-[#71717A] transition-colors hover:text-emerald-400"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                          {lead.source === "pitch_page" && (
                            <span className="shrink-0 rounded border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                              /pitch
                            </span>
                          )}
                        </div>
                        <div className="font-mono-num mt-0.5 truncate text-[11px] text-[#71717A]">
                          <span className="font-sans text-[#A1A1AA]">{lead.contactName}</span> ·{" "}
                          {lead.phoneOrEmail}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3">
                        <span className="inline-flex items-center gap-1 rounded border border-white/[0.08] bg-[#18181B] px-2 py-0.5 text-[11px] text-[#A1A1AA]">
                          {lead.industry === "auto"
                            ? "EV"
                            : lead.industry === "realestate"
                            ? locale === "ka"
                              ? "უძრავი"
                              : "Realty"
                            : locale === "ka"
                            ? "მედიცინა"
                            : "Medical"}
                          <span className="text-[#52525B]">·</span>
                          <span className="font-mono-num text-[#FAFAFA]">
                            {lead.locale === "ka" ? "₾" : "$"}
                          </span>
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-3">
                        <select
                          value={stage}
                          onChange={(e) => void handleStageChange(lead.id, e.target.value as LeadStage)}
                          className={`rounded-md border px-2 py-1 text-[11px] font-medium focus:outline-none cursor-pointer ${STAGE_STYLES[stage]}`}
                        >
                          {(["new", "contacted", "demo", "pilot", "won"] as LeadStage[]).map((s) => (
                            <option key={s} value={s} className="bg-[#111113] text-[#FAFAFA]">
                              {STAGE_LABELS[locale][s]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {phoneDigits && (
                            <a
                              href={buildWhatsAppDirectUrl(phoneDigits, scriptText)}
                              target="_blank"
                              rel="noreferrer"
                              title={locale === "ka" ? "პირდაპირ WhatsApp-ში გახსნა" : "Open in WhatsApp"}
                              className="btn-press inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/15 px-2 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                            >
                              <MessageCircle className="h-3 w-3" />
                              WA
                            </a>
                          )}
                          <a
                            href={personalPitchUrl}
                            target="_blank"
                            rel="noreferrer"
                            title={
                              locale === "ka"
                                ? "პერსონალიზებული Pitch გვერდის ნახვა"
                                : "Preview personalized pitch page"
                            }
                            className="btn-press inline-flex items-center gap-0.5 rounded-md border border-white/[0.1] bg-[#09090B] px-2 py-1 text-[11px] font-medium text-[#A1A1AA] hover:border-white/[0.2] hover:text-[#FAFAFA]"
                          >
                            Pitch
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                          <button
                            onClick={() => void handleCopyScript(lead)}
                            className="btn-press inline-flex items-center gap-1 rounded-md border border-white/[0.1] bg-[#18181B] px-2 py-1 text-[11px] font-medium text-[#FAFAFA] hover:border-white/[0.2] cursor-pointer"
                          >
                            {copiedId === lead.id ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-400" />
                                {locale === "ka" ? "მზადაა" : "Copied"}
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3 text-[#A1A1AA]" />
                                {locale === "ka" ? "სკრიპტი" : "Script"}
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => setAgreementLead(lead)}
                            title={locale === "ka" ? "პილოტის შეთანხმება / PDF" : "Pilot Agreement PDF"}
                            className="btn-press inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                          >
                            <FileText className="h-3 w-3" />
                            PDF
                          </button>
                          <button
                            onClick={() => void handleDelete(lead.id)}
                            aria-label="Delete lead"
                            className="rounded-md p-1 text-[#71717A] hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable 1-Page Pilot Agreement Modal */}
      {agreementLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="animate-modal-in surface-card max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl p-6">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div>
                <h3 className="text-sm font-semibold text-[#FAFAFA]">
                  {agreementLead.locale === "ka"
                    ? "14-დღიანი „0 რისკის“ პილოტის შეთანხმება"
                    : "14-Day Zero-Risk Pilot Agreement"}
                </h3>
                <p className="mt-0.5 text-xs text-[#71717A]">{agreementLead.clinicName}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-[#09090B] hover:bg-emerald-400 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  {locale === "ka" ? "ბეჭდვა / PDF" : "Print / Save PDF"}
                </button>
                <button
                  onClick={() => setAgreementLead(null)}
                  className="rounded-md p-1 text-[#71717A] hover:bg-white/[0.06] hover:text-[#FAFAFA] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-4 rounded-lg border border-white/[0.08] bg-[#09090B] p-6 text-xs leading-relaxed text-[#A1A1AA]">
              {agreementLead.locale === "ka" ? (
                <>
                  <div className="flex justify-between border-b border-white/[0.08] pb-3 text-[#FAFAFA]">
                    <span className="font-semibold">RecallFlow AI — საპილოტო შეთანხმება</span>
                    <span className="font-mono-num text-[#71717A]">
                      {new Date().toLocaleDateString()}
                    </span>
                  </div>
                  <p>
                    <strong className="text-[#FAFAFA]">კლიენტი:</strong> {agreementLead.clinicName} (
                    {agreementLead.contactName}, {agreementLead.phoneOrEmail})
                  </p>
                  <p>
                    <strong className="text-[#FAFAFA]">1. პილოტის არსი:</strong> 14 კალენდარული დღის
                    განმავლობაში RecallFlow AI გაეშვება კლიენტის „გაჩერებულ“ ბაზაზე (50–300 კონტაქტი)
                    WhatsApp-ით ჯავშნების დასაბრუნებლად.
                  </p>
                  <p>
                    <strong className="text-[#FAFAFA]">2. უსაფრთხოება და კონტროლი:</strong> პირველი 7
                    დღე მუშაობს Approval Queue (არცერთი მესიჯი არ გადის მენეჯერის დადასტურების
                    გარეშე). მოქმედებს დეტერმინისტული უსაფრთხოების გარდრეილები და 1-კლიკიანი Opt-Out.
                  </p>
                  <p>
                    <strong className="text-[#FAFAFA]">3. „0 რისკის“ პირობა:</strong> გაშვება 0 ₾. თუ
                    14 დღეში ვერ დაბრუნდება მინიმუმ 3 დადასტურებული ჯავშანი — კლიენტი იხდის 0 ₾-ს.
                    შედეგის შემთხვევაში პილოტი შეადგენს 500 ₾-ს, შემდეგ თვიური გამოწერა —{" "}
                    {INDUSTRY_META[agreementLead.industry || "clinic"].monthlySubKa} ₾/თვე (გაუქმება
                    ნებისმიერ დროს).
                  </p>
                </>
              ) : (
                <>
                  <div className="flex justify-between border-b border-white/[0.08] pb-3 text-[#FAFAFA]">
                    <span className="font-semibold">RecallFlow AI — 14-Day Pilot Agreement</span>
                    <span className="font-mono-num text-[#71717A]">
                      {new Date().toLocaleDateString()}
                    </span>
                  </div>
                  <p>
                    <strong className="text-[#FAFAFA]">Client:</strong> {agreementLead.clinicName} (
                    {agreementLead.contactName}, {agreementLead.phoneOrEmail})
                  </p>
                  <p>
                    <strong className="text-[#FAFAFA]">1. Scope:</strong> Provider deploys RecallFlow
                    AI for 14 calendar days on Client&apos;s dormant pipeline (50–300 existing contacts)
                    to re-book high-value appointments via WhatsApp/SMS.
                  </p>
                  <p>
                    <strong className="text-[#FAFAFA]">2. Brand Control & Guardrails:</strong> First 7
                    days run in 1-click Approval Queue mode. Hard deterministic safety guardrails block
                    prohibited advice and escalate immediately to Client&apos;s staff.
                  </p>
                  <p>
                    <strong className="text-[#FAFAFA]">3. Zero-Risk Guarantee:</strong> $0 setup fee. If
                    fewer than 3 confirmed bookings are generated within 14 days, Client owes $0. Upon
                    success, continuation is month-to-month at $
                    {INDUSTRY_META[agreementLead.industry || "clinic"].monthlySubEn}/month (cancel
                    anytime).
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
