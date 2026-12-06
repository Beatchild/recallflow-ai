import fs from "fs";
import os from "os";
import path from "path";
import {
  getIndustryAuditLogs,
  getIndustryClinic,
  getIndustryPlans,
  makeWorkspaceKey,
} from "./industries";
import type {
  AuditLogEntry,
  ClinicProfile,
  Industry,
  LeadStage,
  Locale,
  PilotLead,
  TreatmentPlan,
  WorkspaceDatabase,
  WorkspaceKey,
} from "./types";

const IS_SERVERLESS = Boolean(
  process.env.VERCEL ||
    process.env.NETLIFY ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.K_SERVICE
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "recallflow-data")
  : path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "recallflow-db-v2.json");

let memoryCache: WorkspaceDatabase | null = null;

const ALL_KEYS: WorkspaceKey[] = [
  "clinic_ka",
  "clinic_en",
  "auto_ka",
  "auto_en",
  "realestate_ka",
  "realestate_en",
];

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

function buildDefaultDatabase(): WorkspaceDatabase {
  const workspaces = {} as WorkspaceDatabase["workspaces"];
  for (const key of ALL_KEYS) {
    const [ind, loc] = key.split("_") as [Industry, Locale];
    workspaces[key] = {
      clinic: getIndustryClinic(ind, loc),
      plans: getIndustryPlans(ind, loc),
      auditLogs: getIndustryAuditLogs(ind, loc),
    };
  }
  return {
    workspaces,
    pilotLeads: buildStarterLeads(),
    updatedAt: new Date().toISOString(),
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readDatabase(): WorkspaceDatabase {
  try {
    ensureDataDir();
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(raw) as Partial<WorkspaceDatabase>;
      const defaults = buildDefaultDatabase();
      const merged = {} as WorkspaceDatabase["workspaces"];

      for (const key of ALL_KEYS) {
        const saved = parsed.workspaces?.[key];
        merged[key] = {
          clinic: { ...defaults.workspaces[key].clinic, ...(saved?.clinic || {}) },
          plans: Array.isArray(saved?.plans) ? saved.plans : defaults.workspaces[key].plans,
          auditLogs: Array.isArray(saved?.auditLogs)
            ? saved.auditLogs
            : defaults.workspaces[key].auditLogs,
        };
      }

      const hydrated: WorkspaceDatabase = {
        workspaces: merged,
        pilotLeads:
          Array.isArray(parsed.pilotLeads) && parsed.pilotLeads.length > 0
            ? parsed.pilotLeads
            : defaults.pilotLeads,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
      memoryCache = hydrated;
      return hydrated;
    }

    const initial = memoryCache || buildDefaultDatabase();
    memoryCache = initial;
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
    } catch {
      // Safe in-memory fallback
    }
    return initial;
  } catch {
    if (!memoryCache) {
      memoryCache = buildDefaultDatabase();
    }
    return memoryCache;
  }
}

export function writeDatabase(db: WorkspaceDatabase): WorkspaceDatabase {
  const next = { ...db, updatedAt: new Date().toISOString() };
  memoryCache = next;
  try {
    ensureDataDir();
    fs.writeFileSync(DB_FILE, JSON.stringify(next, null, 2), "utf-8");
  } catch (err) {
    console.warn("Filesystem persistence unavailable, using in-memory store:", err);
  }
  return next;
}

export function resetDatabase(): WorkspaceDatabase {
  const fresh = buildDefaultDatabase();
  return writeDatabase(fresh);
}

export function saveWorkspaceSlice(
  industry: Industry,
  locale: Locale,
  updates: {
    clinic?: ClinicProfile;
    plans?: TreatmentPlan[];
    auditLog?: AuditLogEntry;
  }
): WorkspaceDatabase {
  const db = readDatabase();
  const key = makeWorkspaceKey(industry, locale);
  if (updates.clinic) {
    db.workspaces[key].clinic = updates.clinic;
  }
  if (updates.plans) {
    db.workspaces[key].plans = updates.plans;
  }
  if (updates.auditLog) {
    db.workspaces[key].auditLogs = [updates.auditLog, ...db.workspaces[key].auditLogs].slice(0, 50);
  }
  return writeDatabase(db);
}

export function addPilotLead(lead: Omit<PilotLead, "id" | "createdAt">): PilotLead {
  const db = readDatabase();
  const created: PilotLead = {
    ...lead,
    stage: lead.stage || "new",
    source: lead.source || "pitch_page",
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  db.pilotLeads = [created, ...db.pilotLeads];
  writeDatabase(db);
  return created;
}

export function updatePilotLeadStage(id: string, stage: LeadStage): PilotLead[] {
  const db = readDatabase();
  db.pilotLeads = db.pilotLeads.map((l) => (l.id === id ? { ...l, stage } : l));
  writeDatabase(db);
  return db.pilotLeads;
}

export function deletePilotLead(id: string): PilotLead[] {
  const db = readDatabase();
  db.pilotLeads = db.pilotLeads.filter((l) => l.id !== id);
  writeDatabase(db);
  return db.pilotLeads;
}
