# RecallFlow AI — Dormant Pipeline Recovery Platform

A 3-in-1 WhatsApp & SMS dormant-pipeline recovery platform built for **Medical Clinics**, **Auto & EV Service Centers**, and **Real Estate Developers/Brokerages** across Local (Georgia — ₾ GEL) and Global (UK / UAE / EU — $ USD) markets.

- **Live Demo App:** https://beatchild.github.io/recallflow-ai/
- **Public ROI Calculator & Pilot Page:** https://beatchild.github.io/recallflow-ai/pitch/

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Beatchild/recallflow-ai)

---

## Core Architecture

- **6 Isolated Workspaces:** 3 industries (`clinic`, `auto`, `realestate`) × 2 markets (`ka` ₾ / `en` $).
- **Deterministic Safety Guardrails (Pre-LLM):** Hard domain safety gates evaluate every inbound message *before* any LLM call:
  - **Medical:** Blocks allergy, anesthesia, pregnancy, and medication advice → pauses AI and escalates to clinician.
  - **Auto / EV:** Blocks brake, steering, and high-voltage EV driveability advice → pauses AI and escalates to Master Technician.
  - **Real Estate:** Blocks title deed, lien, Golden Visa, and mortgage approval promises → pauses AI and escalates to Senior Broker.
  - **Compliance:** Instant opt-out suppression (`STOP` / `აღარ მომწეროთ`) and strict verified financing/price lock.
- **Trust-First 7-Day Approval Queue:** Review, edit, and approve WhatsApp drafts with 1 click before enabling Autopilot.
- **Founder Sales & ABM CRM:** Per-account personalized pitch URLs (`?org=<Company>&wa=<WhatsApp>`), direct WhatsApp/Webhook lead delivery, CSV export, and printable 1-page Zero-Risk Pilot Agreements.

---

## Local Development & Verification

```bash
npm install
cp .env.example .env.local
npm run dev
```

Run deterministic guardrail unit tests (9/9):

```bash
node --test tests/guardrails.test.ts
```

Run production build:

```bash
npm run build
```

---

## Production Deployment

1. **Static Demo & Pitch Site (GitHub Pages):** Automatically deploys on every push to `main` via `.github/workflows/deploy-pages.yml`.
2. **Live WhatsApp Cloud API + Gemini 2.5 Flash Server (Render):** Click **Deploy to Render** above (uses `render.yaml` with `/api/health` checks) and set `GEMINI_API_KEY`, `WHATSAPP_ACCESS_TOKEN`, and `WHATSAPP_PHONE_NUMBER_ID`.
