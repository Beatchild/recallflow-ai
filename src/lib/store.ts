import fs from "fs";
import os from "os";
import path from "path";
import { getInitialAuditLogs, getInitialClinic, getInitialPlans } from "./i18n";
import type {
  AuditLogEntry,
  ClinicProfile,
  Locale,
  PilotLead,
  TreatmentPlan,
  WorkspaceDatabase,
} from "./types";

const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.K_SERVICE
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "recallflow-data")
  : path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "recallflow-db.json");

// In-memory warm cache for serverless environments
let memoryCache: WorkspaceDatabase | null = null;

function buildDefaultDatabase(): WorkspaceDatabase {
  return {
    clinics: {
      ka: getInitialClinic("ka"),
      en: getInitialClinic("en"),
    },
    plans: {
      ka: getInitialPlans("ka"),
      en: getInitialPlans("en"),
    },
    auditLogs: {
      ka: getInitialAuditLogs("ka"),
      en: getInitialAuditLogs("en"),
    },
    pilotLeads: [],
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
      const hydrated: WorkspaceDatabase = {
        clinics: {
          ka: { ...defaults.clinics.ka, ...(parsed.clinics?.ka || {}) },
          en: { ...defaults.clinics.en, ...(parsed.clinics?.en || {}) },
        },
        plans: {
          ka: Array.isArray(parsed.plans?.ka) ? parsed.plans.ka : defaults.plans.ka,
          en: Array.isArray(parsed.plans?.en) ? parsed.plans.en : defaults.plans.en,
        },
        auditLogs: {
          ka: Array.isArray(parsed.auditLogs?.ka) ? parsed.auditLogs.ka : defaults.auditLogs.ka,
          en: Array.isArray(parsed.auditLogs?.en) ? parsed.auditLogs.en : defaults.auditLogs.en,
        },
        pilotLeads: Array.isArray(parsed.pilotLeads) ? parsed.pilotLeads : [],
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
      // Safe fallback to in-memory cache if filesystem is restricted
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

export function saveLocaleWorkspace(
  locale: Locale,
  updates: {
    clinic?: ClinicProfile;
    plans?: TreatmentPlan[];
    auditLog?: AuditLogEntry;
  }
): WorkspaceDatabase {
  const db = readDatabase();
  if (updates.clinic) {
    db.clinics[locale] = updates.clinic;
  }
  if (updates.plans) {
    db.plans[locale] = updates.plans;
  }
  if (updates.auditLog) {
    db.auditLogs[locale] = [updates.auditLog, ...db.auditLogs[locale]].slice(0, 50);
  }
  return writeDatabase(db);
}

export function addPilotLead(lead: Omit<PilotLead, "id" | "createdAt">): PilotLead {
  const db = readDatabase();
  const created: PilotLead = {
    ...lead,
    id: `lead-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  db.pilotLeads = [created, ...db.pilotLeads];
  writeDatabase(db);
  return created;
}
