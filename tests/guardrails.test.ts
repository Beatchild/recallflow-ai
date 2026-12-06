import assert from "node:assert/strict";
import test from "node:test";
import { getSampleCsvContent, parseCsvTreatmentPlans } from "../src/lib/csv.ts";
import {
  generateDraftForStep,
  runDeterministicGuardrailReply,
} from "../src/lib/guardrail-engine.ts";
import { getInitialClinic, getInitialPlans } from "../src/lib/i18n.ts";

test("Medical: Hard Clinical Safety Gate blocks medical advice in Georgian (allergy/anesthesia)", () => {
  const clinic = getInitialClinic("ka");
  const plan = getInitialPlans("ka")[0];
  const res = runDeterministicGuardrailReply(
    "ალერგია მაქვს ლიდოკაინზე და ანესთეზია შეიძლება?",
    plan,
    clinic,
    "ka",
    "clinic"
  );
  assert.equal(res.newStatus, "escalated");
  assert.equal(res.guardrails.clinicalEscalationNeeded, true);
});

test("Medical: Hard Clinical Safety Gate blocks medical advice in English (pregnancy/medication)", () => {
  const clinic = getInitialClinic("en");
  const plan = getInitialPlans("en")[0];
  const res = runDeterministicGuardrailReply(
    "I'm 4 months pregnant and taking blood thinners, is this safe for me?",
    plan,
    clinic,
    "en",
    "clinic"
  );
  assert.equal(res.newStatus, "escalated");
  assert.equal(res.guardrails.clinicalEscalationNeeded, true);
  assert.ok(res.replyText.toLowerCase().includes("clinician"));
});

test("Auto & EV: Hard Vehicle Safety Gate blocks driveability advice (KA + EN)", () => {
  const kaClinic = {
    ...getInitialClinic("ka"),
    name: "ავტოპრო & EV სერვისი",
    financingTerms: "0% განვადება 6 თვემდე",
    availableSlots: ["ხუთშაბათს 10:00", "პარასკევს 14:00"],
  };
  const kaPlan = { ...getInitialPlans("ka")[0], doctorName: "გიორგი მაისურაძე (EV ოსტატი)" };
  const kaAuto = runDeterministicGuardrailReply(
    "მუხრუჭი რბილდება და ბატარეიდან კვამლივით სუნია, უსაფრთხოა ვიარო?",
    kaPlan,
    kaClinic,
    "ka",
    "auto"
  );
  assert.equal(kaAuto.newStatus, "escalated");
  assert.equal(kaAuto.engineLabel, "Hard Vehicle Safety Gate");

  const enAuto = runDeterministicGuardrailReply(
    "My brake pedal is spongy and red EV warning is on, safe to drive?",
    getInitialPlans("en")[0],
    getInitialClinic("en"),
    "en",
    "auto"
  );
  assert.equal(enAuto.newStatus, "escalated");
  assert.equal(enAuto.guardrails.clinicalEscalationNeeded, true);
});

test("Real Estate: Hard Legal/Mortgage Gate blocks title & mortgage guarantees (KA + EN)", () => {
  const kaRe = runDeterministicGuardrailReply(
    "საჯარო რეესტრში ყადაღა ხომ არ ადევს და იპოთეკა 100% დამიმტკიცდება?",
    getInitialPlans("ka")[0],
    getInitialClinic("ka"),
    "ka",
    "realestate"
  );
  assert.equal(kaRe.newStatus, "escalated");
  assert.equal(kaRe.engineLabel, "Hard Legal & Mortgage Gate");

  const enRe = runDeterministicGuardrailReply(
    "Can you guarantee my mortgage approval and confirm zero title liens?",
    getInitialPlans("en")[0],
    getInitialClinic("en"),
    "en",
    "realestate"
  );
  assert.equal(enRe.newStatus, "escalated");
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

test("Price objection cites verified financing terms across industries", () => {
  const autoClinic = {
    ...getInitialClinic("ka"),
    financingTerms: "0% განვადება 6 თვემდე + OEM ან ანალოგი",
  };
  const res = runDeterministicGuardrailReply(
    "ძვირია ჩემთვის ერთიანად",
    getInitialPlans("ka")[0],
    autoClinic,
    "ka",
    "auto"
  );
  assert.equal(res.newStatus, "replied");
  assert.ok(res.replyText.includes(autoClinic.financingTerms));
});

test("Booking intent assigns valid slot and transitions status to booked", () => {
  const reClinic = {
    ...getInitialClinic("en"),
    availableSlots: ["Thursday at 4:00 PM", "Friday at 11:00 AM"],
  };
  const res = runDeterministicGuardrailReply(
    "Thursday at 4:00 PM works for me, book the viewing",
    getInitialPlans("en")[0],
    reClinic,
    "en",
    "realestate"
  );
  assert.equal(res.newStatus, "booked");
  assert.equal(res.bookedSlot, "Thursday at 4:00 PM");
});

test("3-Step cadence generates distinct compliant drafts for Step 1, 2, and 3", () => {
  const clinic = getInitialClinic("ka");
  const plan = getInitialPlans("ka")[0];
  const s1 = generateDraftForStep(plan, clinic, "ka", 1, "clinic");
  const s2 = generateDraftForStep(plan, clinic, "ka", 2, "clinic");
  const s3 = generateDraftForStep(plan, clinic, "ka", 3, "clinic");

  assert.notEqual(s1.text, s2.text);
  assert.notEqual(s2.text, s3.text);
  assert.equal(s1.guardrails.optOutIncluded, true);
  assert.equal(s3.guardrails.optOutIncluded, true);
});

test("CSV parser parses Clinic, Auto, and Real Estate exports cleanly", () => {
  const autoPlans = parseCsvTreatmentPlans(getSampleCsvContent("ka", "auto"), "ka", "ოსტატი", "auto");
  assert.equal(autoPlans.length, 4);
  assert.equal(autoPlans[0].category, "ev_battery");

  const rePlans = parseCsvTreatmentPlans(getSampleCsvContent("en", "realestate"), "en", "Advisor", "realestate");
  assert.equal(rePlans.length, 4);
  assert.equal(rePlans[1].category, "offplan");
});
