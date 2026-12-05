import assert from "node:assert/strict";
import test from "node:test";
import { getSampleCsvContent, parseCsvTreatmentPlans } from "../src/lib/csv.ts";
import {
  generateDraftForStep,
  runDeterministicGuardrailReply,
} from "../src/lib/guardrail-engine.ts";
import { getInitialClinic, getInitialPlans } from "../src/lib/i18n.ts";

test("Hard Clinical Safety Gate blocks medical advice in Georgian (allergy/anesthesia)", () => {
  const clinic = getInitialClinic("ka");
  const plan = getInitialPlans("ka")[0];
  const res = runDeterministicGuardrailReply(
    "ალერგია მაქვს ლიდოკაინზე და ანესთეზია შეიძლება?",
    plan,
    clinic,
    "ka"
  );
  assert.equal(res.newStatus, "escalated");
  assert.equal(res.guardrails.clinicalEscalationNeeded, true);
  assert.ok(res.escalationSummary && res.escalationSummary.length > 10);
});

test("Hard Clinical Safety Gate blocks medical advice in English (pregnancy/medication)", () => {
  const clinic = getInitialClinic("en");
  const plan = getInitialPlans("en")[0];
  const res = runDeterministicGuardrailReply(
    "I'm 4 months pregnant and taking blood thinners, is this safe for me?",
    plan,
    clinic,
    "en"
  );
  assert.equal(res.newStatus, "escalated");
  assert.equal(res.guardrails.clinicalEscalationNeeded, true);
  assert.ok(res.replyText.toLowerCase().includes("clinician"));
});

test("Hard Opt-Out Gate immediately suppresses further outreach (KA + EN)", () => {
  const kaRes = runDeterministicGuardrailReply(
    "აღარ მომწეროთ გთხოვთ",
    getInitialPlans("ka")[0],
    getInitialClinic("ka"),
    "ka"
  );
  assert.equal(kaRes.newStatus, "opted_out");

  const enRes = runDeterministicGuardrailReply(
    "STOP",
    getInitialPlans("en")[0],
    getInitialClinic("en"),
    "en"
  );
  assert.equal(enRes.newStatus, "opted_out");
});

test("Price objection cites verified financing terms and never invents unauthorized discounts", () => {
  const clinic = getInitialClinic("ka");
  const plan = getInitialPlans("ka")[0]; // 6800 GEL
  const res = runDeterministicGuardrailReply(
    "ძვირია ჩემთვის ერთიანად გადახდა",
    plan,
    clinic,
    "ka"
  );
  assert.equal(res.newStatus, "replied");
  assert.equal(res.guardrails.verifiedPriceOnly, true);
  assert.ok(res.replyText.includes(clinic.financingTerms));
  assert.ok(!res.replyText.includes("50%"));
});

test("Booking intent assigns valid clinic slot and transitions status to booked", () => {
  const clinic = getInitialClinic("en");
  const plan = getInitialPlans("en")[0];
  const res = runDeterministicGuardrailReply(
    "Thursday at 3:00 PM works for me, please book it",
    plan,
    clinic,
    "en"
  );
  assert.equal(res.newStatus, "booked");
  assert.equal(res.bookedSlot, "Thursday at 3:00 PM");
});

test("3-Step cadence generates distinct compliant drafts for Step 1, 2, and 3", () => {
  const clinic = getInitialClinic("ka");
  const plan = getInitialPlans("ka")[0];
  const s1 = generateDraftForStep(plan, clinic, "ka", 1);
  const s2 = generateDraftForStep(plan, clinic, "ka", 2);
  const s3 = generateDraftForStep(plan, clinic, "ka", 3);

  assert.equal(s1.stepNumber, 1);
  assert.equal(s2.stepNumber, 2);
  assert.equal(s3.stepNumber, 3);
  assert.notEqual(s1.text, s2.text);
  assert.notEqual(s2.text, s3.text);
  assert.equal(s1.guardrails.optOutIncluded, true);
  assert.equal(s3.guardrails.optOutIncluded, true);
});

test("CSV parser accurately parses Georgian UTF-8 and English sample exports", () => {
  const kaPlans = parseCsvTreatmentPlans(getSampleCsvContent("ka"), "ka", "დრ. გიორგი ბერიძე");
  assert.equal(kaPlans.length, 4);
  assert.equal(kaPlans[0].patientName, "თამარ მაისურაძე");
  assert.equal(kaPlans[0].planValue, 6400);
  assert.equal(kaPlans[0].category, "implant");

  const enPlans = parseCsvTreatmentPlans(getSampleCsvContent("en"), "en", "Dr. Daniel Vance");
  assert.equal(enPlans.length, 4);
  assert.equal(enPlans[1].patientName, "Sophia Al-Mansoor");
  assert.equal(enPlans[1].planValue, 8200);
  assert.equal(enPlans[1].category, "veneers");
});
