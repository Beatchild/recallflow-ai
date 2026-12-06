export type Locale = "ka" | "en";

export type Industry = "clinic" | "auto" | "realestate";

export type WorkspaceKey = `${Industry}_${Locale}`;

export type PatientStatus =
  | "pending"
  | "needs_approval"
  | "in_sequence"
  | "replied"
  | "escalated"
  | "booked"
  | "opted_out";

export type ObjectionType = "price" | "fear" | "timing" | "insurance" | "unknown";

export type MessageSender = "ai" | "patient" | "coordinator";

export interface GuardrailChecks {
  noDiagnosisExposed: boolean;
  verifiedPriceOnly: boolean;
  optOutIncluded: boolean;
  clinicalEscalationNeeded: boolean;
}

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  text: string;
  timestamp: string;
  channel: "whatsapp" | "sms";
  deliveryStatus?: "simulated" | "sent_via_meta" | "received";
  guardrails?: GuardrailChecks;
  escalationReason?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  type: "approved" | "sent" | "escalated" | "booked" | "imported" | "opted_out" | "settings";
  title: string;
  detail: string;
  amountImpact?: number;
}

export interface SequenceStepConfig {
  step: 1 | 2 | 3;
  dayOffset: number;
  labelKa: string;
  labelEn: string;
  goalKa: string;
  goalEn: string;
}

export interface TreatmentPlan {
  id: string;
  patientName: string;
  phone: string;
  procedure: string;
  category: string;
  planValue: number;
  daysSinceConsult: number;
  doctorName: string;
  status: PatientStatus;
  predictedObjection: ObjectionType;
  sequenceStep: number; // 0 = not started, 1..3
  bookedSlot?: string;
  escalationSummary?: string;
  aiPaused?: boolean;
  draftMessage?: {
    text: string;
    angleReason: string;
    channel: "whatsapp" | "sms";
    stepNumber: number;
    guardrails: GuardrailChecks;
  };
  messages: ChatMessage[];
}

export interface ClinicProfile {
  name: string;
  city: string;
  currency: "₾" | "$";
  financingTerms: string;
  insuranceReminderEnabled: boolean;
  availableSlots: string[];
  doctors: string[];
  forbiddenTopics: string[];
  approvalMode: "approval_required" | "autopilot";
  tone: "warm" | "concise" | "executive";
  whatsappConnected: boolean;
  whatsappPhoneDisplay: string;
  verifiedPricingNote: string;
  sequenceCadence: SequenceStepConfig[];
}

export type LeadStage = "new" | "contacted" | "demo" | "pilot" | "won";

export interface PilotLead {
  id: string;
  createdAt: string;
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

export interface WorkspaceDatabase {
  workspaces: Record<
    WorkspaceKey,
    {
      clinic: ClinicProfile;
      plans: TreatmentPlan[];
      auditLogs: AuditLogEntry[];
    }
  >;
  pilotLeads: PilotLead[];
  updatedAt: string;
}
