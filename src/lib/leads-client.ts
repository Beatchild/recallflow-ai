import type { Industry, LeadStage, Locale, PilotLead } from "./types";

export const IS_STATIC_MODE = process.env.NEXT_PUBLIC_STATIC_MODE === "true";
const LEADS_STORAGE_KEY = "recallflow_leads_v1";

function buildStarterLeads(): PilotLead[] {
  return [
    {
      id: "lead-seed-1",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      industry: "clinic",
      locale: "ka",
      clinicName: "დენტალ სტუდიო ვაკე",
      contactName: "ნინო კახიძე",
      phoneOrEmail: "+995 599 12 45 78",
      monthlyConsults: 55,
      estimatedDormantRevenue: 110000,
      stage: "demo",
      source: "outbound",
    },
    {
      id: "lead-seed-2",
      createdAt: new Date(Date.now() - 43200000).toISOString(),
      industry: "clinic",
      locale: "en",
      clinicName: "Mayfair Implant & Veneer Clinic",
      contactName: "Dr. Hannah Patel",
      phoneOrEmail: "hannah@mayfairsmile.co.uk",
      monthlyConsults: 70,
      estimatedDormantRevenue: 157500,
      stage: "contacted",
      source: "pitch_page",
    },
    {
      id: "lead-seed-3",
      createdAt: new Date(Date.now() - 21600000).toISOString(),
      industry: "auto",
      locale: "ka",
      clinicName: "თბილისი EV & ჰიბრიდ ცენტრი",
      contactName: "გიორგი ლომიძე",
      phoneOrEmail: "+995 577 88 21 09",
      monthlyConsults: 65,
      estimatedDormantRevenue: 82500,
      stage: "pilot",
      source: "outbound",
    },
  ];
}

let leadSeq = 0;

function generateUniqueLeadId(): string {
  leadSeq += 1;
  return `lead-${Date.now()}-${leadSeq}-${Math.random().toString(36).slice(2, 7)}`;
}

function ensureUniqueLeadIds(list: PilotLead[]): { leads: PilotLead[]; repaired: boolean } {
  const seen = new Set<string>();
  let repaired = false;
  const fixed = list.map((item) => {
    if (!item.id || seen.has(item.id)) {
      repaired = true;
      const freshId = generateUniqueLeadId();
      seen.add(freshId);
      return { ...item, id: freshId };
    }
    seen.add(item.id);
    return item;
  });
  return { leads: fixed, repaired };
}

export function getLocalLeads(): PilotLead[] {
  try {
    const raw = localStorage.getItem(LEADS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PilotLead[];
      if (Array.isArray(parsed)) {
        const { leads, repaired } = ensureUniqueLeadIds(parsed);
        if (repaired) saveLocalLeads(leads);
        return leads;
      }
    }
  } catch {
    // ignore
  }
  const starter = buildStarterLeads();
  saveLocalLeads(starter);
  return starter;
}

export function saveLocalLeads(leads: PilotLead[]) {
  try {
    localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads));
  } catch {
    // ignore
  }
}

export async function fetchLeadsClient(): Promise<PilotLead[]> {
  if (IS_STATIC_MODE) {
    return getLocalLeads();
  }
  try {
    const res = await fetch("/api/leads");
    if (res.ok) {
      const data = (await res.json()) as { leads?: PilotLead[] };
      if (Array.isArray(data.leads)) {
        saveLocalLeads(data.leads);
        return data.leads;
      }
    }
  } catch {
    // fall back to local storage
  }
  return getLocalLeads();
}

export interface CreateLeadInput {
  industry: Industry;
  locale: Locale;
  clinicName: string;
  contactName: string;
  phoneOrEmail: string;
  monthlyConsults: number;
  estimatedDormantRevenue: number;
  stage?: LeadStage;
  source?: "pitch_page" | "outbound";
}

export async function createLeadClient(input: CreateLeadInput): Promise<PilotLead> {
  const newLead: PilotLead = {
    id: generateUniqueLeadId(),
    createdAt: new Date().toISOString(),
    industry: input.industry,
    locale: input.locale,
    clinicName: input.clinicName.trim(),
    contactName: input.contactName.trim(),
    phoneOrEmail: input.phoneOrEmail.trim(),
    monthlyConsults: input.monthlyConsults,
    estimatedDormantRevenue: input.estimatedDormantRevenue,
    stage: input.stage || "new",
    source: input.source || "pitch_page",
  };

  if (IS_STATIC_MODE) {
    const current = getLocalLeads();
    saveLocalLeads([newLead, ...current]);
    return newLead;
  }

  try {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (res.ok) {
      const data = (await res.json()) as { lead?: PilotLead };
      const saved = data.lead || newLead;
      const current = getLocalLeads().filter((l) => l.id !== saved.id);
      saveLocalLeads([saved, ...current]);
      return saved;
    }
  } catch {
    // fall back cleanly
  }

  const current = getLocalLeads();
  saveLocalLeads([newLead, ...current]);
  return newLead;
}

export async function updateLeadStageClient(id: string, stage: LeadStage): Promise<void> {
  const updated = getLocalLeads().map((l) => (l.id === id ? { ...l, stage } : l));
  saveLocalLeads(updated);

  if (IS_STATIC_MODE) return;
  try {
    await fetch("/api/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, stage }),
    });
  } catch {
    // ignore
  }
}

export async function upsertSeedProspectsClient(
  prospects: CreateLeadInput[]
): Promise<PilotLead[]> {
  const existing = getLocalLeads();
  const byName = new Map<string, PilotLead>();
  for (const lead of existing) {
    byName.set(lead.clinicName.toLowerCase(), lead);
  }

  let changed = false;
  const newlyCreated: PilotLead[] = [];

  for (const item of prospects) {
    const key = item.clinicName.toLowerCase();
    const match = byName.get(key);
    if (match) {
      if (match.phoneOrEmail !== item.phoneOrEmail && item.phoneOrEmail.includes("+")) {
        match.phoneOrEmail = item.phoneOrEmail;
        changed = true;
      }
    } else {
      const created = await createLeadClient(item);
      newlyCreated.push(created);
      changed = true;
    }
  }

  if (changed && newlyCreated.length === 0) {
    saveLocalLeads([...existing]);
  } else if (changed) {
    // Ensure updated phone numbers on existing entries persist alongside newly created ones
    const fresh = getLocalLeads().map((l) => {
      const updated = byName.get(l.clinicName.toLowerCase());
      return updated ? { ...l, phoneOrEmail: updated.phoneOrEmail } : l;
    });
    saveLocalLeads(fresh);
  }
  return getLocalLeads();
}

export async function deleteLeadClient(id: string): Promise<void> {
  const filtered = getLocalLeads().filter((l) => l.id !== id);
  saveLocalLeads(filtered);

  if (IS_STATIC_MODE) return;
  try {
    await fetch(`/api/leads?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch {
    // ignore
  }
}
