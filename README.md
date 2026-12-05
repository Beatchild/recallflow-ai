# RecallFlow AI — Clinic Treatment Plan Recovery Platform

Turn unscheduled dental & aesthetic treatment plans into booked appointments using **zero-hallucination medical guardrails**, a **trust-first approval queue**, **3-step automated cadences**, and **direct ROI attribution**.

Built to run **Local (Georgia — ₾ GEL)** and **Global (UK / UAE / EU / US — $ USD)** from a single codebase.

## Quick Start

```bash
npm install
npm run dev
```

- **Main Clinic App:** [http://localhost:3000](http://localhost:3000)
- **Bilingual Sales Page & Interactive ROI Calculator:** [http://localhost:3000/pitch](http://localhost:3000/pitch)

## Automated Safety Guardrail Tests

```bash
node --test tests/guardrails.test.ts
```

## Core Architecture & Features

- **Persistent Server Storage (`/api/workspace`):** File-backed JSON workspace database (`.data/recallflow-db.json`) keeping plans, messages, clinic guardrails, compliance audit logs, and pilot leads across reloads (cleanly swappable to Supabase/PostgreSQL).
- **1-Click Local ↔ Global Switcher (`ქართული ₾` / `Global $`):** Demo to a Tbilisi clinic and a London/Dubai clinic from the exact same interface.
- **Zero-Migration CSV Importer + Manual Patient Entry:** Import from Excel, Open Dental, Dentrix, or Cliniko, or add high-ticket patients right after consultation.
- **Trust-First Approval Queue + 3-Step Cadence (Day 1 → Day 4 → Day 10):** Review/edit every draft during the clinic's first 7 days, then flip to Autopilot.
- **Live 2-Way WhatsApp Simulator & Meta Cloud API Webhook (`/api/whatsapp/send`, `/api/whatsapp/webhook`):** Deterministic hard gates block medical advice on allergies/pregnancy/medications, pause AI, and alert the clinician immediately.
- **Executive ROI Dashboard & CSV Export (`/api/export/roi-report`):** Recovery funnel, category breakdown, live compliance audit trail, and downloadable monthly ROI report.
- **Sales Pitch & Interactive ROI Calculator (`/pitch` + `/api/leads`):** Bilingual clinic leakage calculator that saves 14-day pilot requests directly to the backend.

## Live Production Keys (`.env.local`)

Copy `.env.example` to `.env.local` to enable live Gemini/OpenAI replies and real Meta WhatsApp Cloud API delivery. Without keys, the built-in medical guardrail engine runs reliably out of the box.
