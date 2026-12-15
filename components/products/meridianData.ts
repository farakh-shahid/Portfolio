/**
 * Fictional patients for the Meridian Chart demo. Every name, identifier, date and value here is
 * invented for illustration — none of it describes a real person or real clinical record.
 */

export type Severity = "severe" | "moderate" | "mild";
export type Flag = "H" | "L" | "N";

export type Lab = { test: string; unit: string; lo: number; hi: number; history: { date: string; v: number }[]; panel: string };
export type Med = { name: string; dose: string; freq: string; route: string; prescriber: string; start: string; status: "active" | "held" | "stopped"; reason: string };
export type Symptom = { date: string; name: string; sev: number; note: string; by: string };
export type Event = { date: string; type: "visit" | "lab" | "med" | "dx" | "symptom" | "note" | "procedure"; title: string; detail: string };

export type Patient = {
  id: string; first: string; last: string; dob: string; age: number; sex: "F" | "M"; mrn: string; pronouns: string; blood: string; weightKg: number; heightCm: number;
  pcp: string; insurer: string; lang: string; contact: string;
  allergies: { agent: string; reaction: string; sev: Severity; type: "drug" | "food" | "env"; recorded: string }[];
  alerts: { label: string; tone: "red" | "amber" | "blue" }[];
  conditions: { name: string; code: string; onset: string; status: "active" | "resolved" | "monitoring"; note: string }[];
  meds: Med[];
  labs: Lab[];
  vitals: { date: string; bp: string; hr: number; temp: number; spo2: number; rr: number }[];
  symptoms: Symptom[];
  appts: { date: string; time: string; with: string; type: string; status: "upcoming" | "completed" | "missed" }[];
  note: { date: string; author: string; s: string; o: string; a: string; p: string };
  plan: { goal: string; target: string; progress: number; due: string }[];
  reminders: { t: string; due: string; overdue?: boolean }[];
  timeline: Event[];
  insights: { id: string; title: string; body: string; basis: string }[];
};

export const PATIENTS: Patient[] = [
  {
    id: "p1", first: "Eleanor", last: "Voss", dob: "1959-03-14", age: 67, sex: "F", mrn: "MRN-0048-2217", pronouns: "she/her", blood: "A+", weightKg: 71, heightCm: 163,
    pcp: "Dr. Aisha Rahman", insurer: "Northbridge Health Plan", lang: "English", contact: "Daughter · Claire Voss",
    allergies: [
      { agent: "Penicillin", reaction: "Anaphylaxis", sev: "severe", type: "drug", recorded: "2004-06-02" },
      { agent: "Sulfonamides", reaction: "Rash", sev: "moderate", type: "drug", recorded: "2011-09-18" },
    ],
    alerts: [{ label: "Fall risk", tone: "amber" }, { label: "Renal dosing", tone: "blue" }],
    conditions: [
      { name: "Type 2 diabetes mellitus", code: "E11.9", onset: "2012-05", status: "active", note: "Diet + metformin" },
      { name: "Essential hypertension", code: "I10", onset: "2009-02", status: "active", note: "Controlled on ACE inhibitor" },
      { name: "Chronic kidney disease, stage 2", code: "N18.2", onset: "2021-11", status: "monitoring", note: "eGFR trending down slowly" },
      { name: "Left wrist fracture", code: "S62.102", onset: "2019-01", status: "resolved", note: "Healed, no sequelae" },
    ],
    meds: [
      { name: "Metformin", dose: "1000 mg", freq: "Twice daily", route: "Oral", prescriber: "Dr. A. Rahman", start: "2012-06-01", status: "active", reason: "Type 2 diabetes" },
      { name: "Lisinopril", dose: "10 mg", freq: "Once daily", route: "Oral", prescriber: "Dr. A. Rahman", start: "2009-03-10", status: "active", reason: "Hypertension" },
      { name: "Atorvastatin", dose: "20 mg", freq: "Once daily (evening)", route: "Oral", prescriber: "Dr. A. Rahman", start: "2015-08-21", status: "active", reason: "Cardiovascular risk" },
      { name: "Glipizide", dose: "5 mg", freq: "Once daily", route: "Oral", prescriber: "Dr. L. Brandt", start: "2018-02-11", status: "stopped", reason: "Stopped 2023 — hypoglycaemia episodes" },
    ],
    labs: [
      { test: "HbA1c", unit: "%", lo: 4, hi: 6.5, panel: "Diabetes", history: [{ date: "2025-12-02", v: 6.8 }, { date: "2026-04-08", v: 7.1 }, { date: "2026-08-19", v: 7.4 }, { date: "2026-12-01", v: 7.6 }] },
      { test: "eGFR", unit: "mL/min/1.73m²", lo: 60, hi: 120, panel: "Renal", history: [{ date: "2025-12-02", v: 74 }, { date: "2026-04-08", v: 71 }, { date: "2026-08-19", v: 68 }, { date: "2026-12-01", v: 65 }] },
      { test: "Potassium", unit: "mmol/L", lo: 3.5, hi: 5.1, panel: "Renal", history: [{ date: "2025-12-02", v: 4.4 }, { date: "2026-04-08", v: 4.6 }, { date: "2026-08-19", v: 4.8 }, { date: "2026-12-01", v: 5.0 }] },
      { test: "LDL cholesterol", unit: "mg/dL", lo: 0, hi: 100, panel: "Lipids", history: [{ date: "2025-12-02", v: 104 }, { date: "2026-04-08", v: 96 }, { date: "2026-08-19", v: 92 }, { date: "2026-12-01", v: 89 }] },
      { test: "Urine albumin/creatinine", unit: "mg/g", lo: 0, hi: 30, panel: "Renal", history: [{ date: "2025-12-02", v: 22 }, { date: "2026-04-08", v: 28 }, { date: "2026-08-19", v: 34 }, { date: "2026-12-01", v: 37 }] },
    ],
    vitals: [
      { date: "2026-12-01", bp: "138/84", hr: 76, temp: 36.7, spo2: 97, rr: 16 },
      { date: "2026-08-19", bp: "132/80", hr: 72, temp: 36.6, spo2: 98, rr: 15 },
    ],
    symptoms: [
      { date: "2026-08-19", name: "Fatigue", sev: 3, note: "Afternoons mostly", by: "Patient-reported" },
      { date: "2026-08-19", name: "Foot tingling", sev: 2, note: "Both feet, at night", by: "Patient-reported" },
      { date: "2026-10-04", name: "Fatigue", sev: 4, note: "Worse after poor sleep", by: "Patient portal" },
      { date: "2026-10-04", name: "Foot tingling", sev: 3, note: "Now some daytime", by: "Patient portal" },
      { date: "2026-12-01", name: "Fatigue", sev: 5, note: "Most days", by: "Nurse intake" },
      { date: "2026-12-01", name: "Foot tingling", sev: 4, note: "Daily", by: "Nurse intake" },
    ],
    appts: [
      { date: "2026-12-15", time: "10:30", with: "Dr. Aisha Rahman", type: "Diabetes review", status: "upcoming" },
      { date: "2027-01-12", time: "09:00", with: "Retina clinic", type: "Diabetic eye screening", status: "upcoming" },
      { date: "2026-08-19", time: "11:00", with: "Dr. Aisha Rahman", type: "Chronic care review", status: "completed" },
      { date: "2026-06-03", time: "14:15", with: "Podiatry", type: "Foot check", status: "missed" },
    ],
    note: {
      date: "2026-08-19", author: "Dr. Aisha Rahman",
      s: "Reports afternoon fatigue and intermittent tingling in both feet at night. Adherent to metformin. Walks 20 minutes most days.",
      o: "BP 132/80, HR 72. Weight 71 kg (−1 kg). Monofilament sensation reduced at both great toes. HbA1c 7.4%.",
      a: "Type 2 diabetes with rising HbA1c. Possible early peripheral neuropathy. Hypertension controlled. CKD stage 2, stable.",
      p: "Reinforce diet plan; dietitian referral. Rebook missed podiatry. Repeat HbA1c, renal panel and urine ACR in 3–4 months. Review at next visit.",
    },
    plan: [
      { goal: "HbA1c below 7.0%", target: "≤ 7.0%", progress: 0.35, due: "2027-03" },
      { goal: "Blood pressure below 130/80", target: "< 130/80", progress: 0.7, due: "2027-03" },
      { goal: "Annual diabetic eye screening", target: "Completed", progress: 0.1, due: "2027-01" },
      { goal: "Podiatry foot check", target: "Completed", progress: 0, due: "Overdue" },
    ],
    reminders: [
      { t: "Rebook podiatry (missed 3 Jun)", due: "Overdue", overdue: true },
      { t: "Diabetic eye screening", due: "12 Jan 2027" },
      { t: "Repeat renal panel + urine ACR", due: "Mar 2027" },
    ],
    timeline: [
      { date: "2026-12-01", type: "lab", title: "Lab results posted", detail: "HbA1c 7.6% (H), eGFR 65, K 5.0, urine ACR 37 (H)" },
      { date: "2026-12-01", type: "symptom", title: "Nurse intake", detail: "Fatigue 5/10, foot tingling 4/10" },
      { date: "2026-10-04", type: "symptom", title: "Portal check-in", detail: "Fatigue 4/10, foot tingling 3/10" },
      { date: "2026-08-19", type: "visit", title: "Chronic care review", detail: "Dr. Aisha Rahman · SOAP note signed" },
      { date: "2026-08-19", type: "lab", title: "Lab results posted", detail: "HbA1c 7.4% (H), eGFR 68" },
      { date: "2026-06-03", type: "visit", title: "Podiatry — missed", detail: "Did not attend; no reschedule recorded" },
      { date: "2023-05-09", type: "med", title: "Glipizide stopped", detail: "Two hypoglycaemia episodes" },
      { date: "2021-11-22", type: "dx", title: "CKD stage 2 recorded", detail: "eGFR 82 with albuminuria" },
      { date: "2019-01-17", type: "procedure", title: "Left wrist fracture — cast", detail: "Fall at home; healed" },
    ],
    insights: [
      { id: "i1", title: "HbA1c has risen at four consecutive results", body: "6.8% → 7.1% → 7.4% → 7.6% over 12 months, now above the care-plan target of 7.0%.", basis: "Labs · 4 results" },
      { id: "i2", title: "Kidney markers are drifting in the same period", body: "eGFR down from 74 to 65; urine ACR up from 22 to 37 mg/g. Potassium 5.0 is within range but at its highest.", basis: "Labs · renal panel" },
      { id: "i3", title: "Possible care gap: podiatry not rebooked", body: "The 3 Jun foot check was missed and the 19 Aug plan asked for it to be rebooked. No new appointment is on file.", basis: "Appointments · care plan" },
    ],
  },
  {
    id: "p2", first: "Daniel", last: "Okafor", dob: "1992-07-30", age: 34, sex: "M", mrn: "MRN-0117-5940", pronouns: "he/him", blood: "O+", weightKg: 82, heightCm: 180,
    pcp: "Dr. Marco Silva", insurer: "Cobalt Mutual", lang: "English", contact: "Partner · Ada Okafor",
    allergies: [{ agent: "Peanut", reaction: "Throat swelling", sev: "severe", type: "food", recorded: "1998-04-11" }, { agent: "House dust mite", reaction: "Rhinitis, wheeze", sev: "mild", type: "env", recorded: "2010-03-02" }],
    alerts: [{ label: "Carries adrenaline auto-injector", tone: "red" }],
    conditions: [
      { name: "Asthma, moderate persistent", code: "J45.40", onset: "2001", status: "active", note: "ICS/LABA maintenance" },
      { name: "Allergic rhinitis", code: "J30.9", onset: "2010", status: "active", note: "Seasonal flare in spring" },
    ],
    meds: [
      { name: "Budesonide/formoterol inhaler", dose: "200/6 mcg", freq: "2 puffs twice daily", route: "Inhaled", prescriber: "Dr. M. Silva", start: "2022-02-14", status: "active", reason: "Asthma maintenance" },
      { name: "Salbutamol inhaler", dose: "100 mcg", freq: "As needed", route: "Inhaled", prescriber: "Dr. M. Silva", start: "2015-09-01", status: "active", reason: "Reliever" },
      { name: "Adrenaline auto-injector", dose: "0.3 mg", freq: "Emergency use", route: "IM", prescriber: "Dr. M. Silva", start: "2019-06-20", status: "active", reason: "Peanut anaphylaxis" },
      { name: "Cetirizine", dose: "10 mg", freq: "Once daily", route: "Oral", prescriber: "Dr. M. Silva", start: "2026-03-01", status: "active", reason: "Seasonal rhinitis" },
    ],
    labs: [
      { test: "Blood eosinophils", unit: "×10⁹/L", lo: 0.0, hi: 0.5, panel: "Haematology", history: [{ date: "2025-09-10", v: 0.38 }, { date: "2026-03-22", v: 0.56 }, { date: "2026-11-28", v: 0.61 }] },
      { test: "Total IgE", unit: "kU/L", lo: 0, hi: 100, panel: "Immunology", history: [{ date: "2025-09-10", v: 180 }, { date: "2026-11-28", v: 214 }] },
      { test: "Peak flow (best)", unit: "L/min", lo: 520, hi: 640, panel: "Lung function", history: [{ date: "2025-09-10", v: 560 }, { date: "2026-03-22", v: 505 }, { date: "2026-07-14", v: 540 }, { date: "2026-11-28", v: 490 }] },
    ],
    vitals: [{ date: "2026-11-28", bp: "122/76", hr: 84, temp: 36.9, spo2: 96, rr: 18 }, { date: "2026-07-14", bp: "118/74", hr: 70, temp: 36.8, spo2: 98, rr: 14 }],
    symptoms: [
      { date: "2026-07-14", name: "Wheeze", sev: 2, note: "With exercise only", by: "Clinician" },
      { date: "2026-07-14", name: "Night cough", sev: 1, note: "Rare", by: "Clinician" },
      { date: "2026-10-02", name: "Wheeze", sev: 4, note: "Cold weather", by: "Patient portal" },
      { date: "2026-10-02", name: "Night cough", sev: 3, note: "2 nights a week", by: "Patient portal" },
      { date: "2026-11-28", name: "Wheeze", sev: 5, note: "Reliever 4×/week", by: "Nurse intake" },
      { date: "2026-11-28", name: "Night cough", sev: 5, note: "Most nights", by: "Nurse intake" },
    ],
    appts: [
      { date: "2026-12-15", time: "15:00", with: "Dr. Marco Silva", type: "Asthma review", status: "upcoming" },
      { date: "2026-07-14", time: "16:30", with: "Dr. Marco Silva", type: "Annual asthma check", status: "completed" },
    ],
    note: {
      date: "2026-07-14", author: "Dr. Marco Silva",
      s: "Well controlled. Wheeze only with running. Uses reliever about once a week.",
      o: "SpO₂ 98%, chest clear. Peak flow 540 L/min (best 600). Inhaler technique checked — good.",
      a: "Moderate persistent asthma, controlled. Allergic rhinitis, quiet.",
      p: "Continue maintenance inhaler. Written asthma action plan updated. Review in 6 months or sooner if reliever use increases.",
    },
    plan: [
      { goal: "Reliever use ≤ 2× per week", target: "≤ 2/week", progress: 0.3, due: "2027-01" },
      { goal: "Peak flow ≥ 80% of personal best", target: "≥ 480 L/min", progress: 0.85, due: "Ongoing" },
      { goal: "Annual flu vaccination", target: "Given", progress: 1, due: "Done Oct" },
    ],
    reminders: [{ t: "Asthma action plan review", due: "Today" }, { t: "Auto-injector expiry check", due: "Feb 2027" }],
    timeline: [
      { date: "2026-11-28", type: "symptom", title: "Nurse intake", detail: "Wheeze 5/10, night cough 5/10, reliever 4×/week" },
      { date: "2026-11-28", type: "lab", title: "Lab results posted", detail: "Eosinophils 0.61 (H), IgE 214 (H), peak flow 490" },
      { date: "2026-10-12", type: "med", title: "Flu vaccine given", detail: "Pharmacy record" },
      { date: "2026-10-02", type: "symptom", title: "Portal check-in", detail: "Wheeze 4/10 in cold weather" },
      { date: "2026-07-14", type: "visit", title: "Annual asthma check", detail: "Dr. Marco Silva · controlled" },
      { date: "2026-03-01", type: "med", title: "Cetirizine started", detail: "Seasonal rhinitis" },
    ],
    insights: [
      { id: "i1", title: "Reliever use has increased since the last review", body: "From about once a week (Jul) to four times a week (Nov intake), above the plan target of two.", basis: "Symptoms · care plan" },
      { id: "i2", title: "Peak flow is the lowest on record", body: "490 L/min on 28 Nov, down from 540 in July — about 82% of personal best.", basis: "Lung function · 4 results" },
      { id: "i3", title: "Eosinophils above range at the last two results", body: "0.56 and 0.61 ×10⁹/L (range up to 0.5).", basis: "Haematology" },
    ],
  },
  {
    id: "p3", first: "Mei", last: "Tanaka", dob: "1974-11-02", age: 52, sex: "F", mrn: "MRN-0209-3378", pronouns: "she/her", blood: "B−", weightKg: 64, heightCm: 158,
    pcp: "Dr. Aisha Rahman", insurer: "Northbridge Health Plan", lang: "English, Japanese", contact: "Spouse · Kenji Tanaka",
    allergies: [{ agent: "Latex", reaction: "Contact dermatitis", sev: "moderate", type: "env", recorded: "2016-02-10" }, { agent: "Ibuprofen", reaction: "Stomach upset", sev: "mild", type: "drug", recorded: "2020-08-07" }],
    alerts: [{ label: "Latex-free room", tone: "amber" }],
    conditions: [
      { name: "Primary hypothyroidism", code: "E03.9", onset: "2017-04", status: "active", note: "Levothyroxine, dose adjusted 2026" },
      { name: "Migraine without aura", code: "G43.009", onset: "2003", status: "active", note: "2–3 per month" },
      { name: "Right total knee replacement", code: "Z96.651", onset: "2024-09", status: "resolved", note: "Good recovery" },
    ],
    meds: [
      { name: "Levothyroxine", dose: "88 mcg", freq: "Once daily, before breakfast", route: "Oral", prescriber: "Dr. A. Rahman", start: "2026-06-12", status: "active", reason: "Hypothyroidism (increased from 75 mcg)" },
      { name: "Sumatriptan", dose: "50 mg", freq: "At migraine onset, max 2/day", route: "Oral", prescriber: "Dr. A. Rahman", start: "2019-01-20", status: "active", reason: "Migraine" },
      { name: "Paracetamol", dose: "1 g", freq: "Up to 4× daily as needed", route: "Oral", prescriber: "Dr. A. Rahman", start: "2024-09-30", status: "active", reason: "Knee pain" },
    ],
    labs: [
      { test: "TSH", unit: "mIU/L", lo: 0.4, hi: 4.0, panel: "Thyroid", history: [{ date: "2026-02-05", v: 6.2 }, { date: "2026-06-10", v: 5.1 }, { date: "2026-09-15", v: 3.4 }, { date: "2026-12-03", v: 2.6 }] },
      { test: "Free T4", unit: "pmol/L", lo: 12, hi: 22, panel: "Thyroid", history: [{ date: "2026-02-05", v: 10.8 }, { date: "2026-06-10", v: 11.9 }, { date: "2026-09-15", v: 14.2 }, { date: "2026-12-03", v: 15.6 }] },
      { test: "Haemoglobin", unit: "g/dL", lo: 12, hi: 15.5, panel: "Haematology", history: [{ date: "2026-02-05", v: 12.9 }, { date: "2026-12-03", v: 13.2 }] },
    ],
    vitals: [{ date: "2026-12-03", bp: "118/72", hr: 68, temp: 36.5, spo2: 99, rr: 14 }],
    symptoms: [
      { date: "2026-06-10", name: "Tiredness", sev: 6, note: "Since winter", by: "Clinician" },
      { date: "2026-06-10", name: "Headache days / month", sev: 4, note: "Typical migraines", by: "Patient diary" },
      { date: "2026-09-15", name: "Tiredness", sev: 4, note: "Improving", by: "Patient portal" },
      { date: "2026-09-15", name: "Headache days / month", sev: 3, note: "", by: "Patient diary" },
      { date: "2026-12-03", name: "Tiredness", sev: 2, note: "Much better", by: "Nurse intake" },
      { date: "2026-12-03", name: "Headache days / month", sev: 3, note: "", by: "Patient diary" },
    ],
    appts: [
      { date: "2026-12-16", time: "09:30", with: "Dr. Aisha Rahman", type: "Thyroid follow-up", status: "upcoming" },
      { date: "2026-09-15", time: "10:00", with: "Dr. Aisha Rahman", type: "Thyroid follow-up", status: "completed" },
      { date: "2025-09-20", time: "13:00", with: "Orthopaedics", type: "1-year knee review", status: "completed" },
    ],
    note: {
      date: "2026-09-15", author: "Dr. Aisha Rahman",
      s: "Energy improving since dose increase. Migraines unchanged, 3 days a month, settle with sumatriptan.",
      o: "HR 70, BP 120/74. TSH 3.4 mIU/L, free T4 14.2 pmol/L. Knee: full extension, flexion 115°.",
      a: "Hypothyroidism responding to dose change. Migraine stable.",
      p: "Continue levothyroxine 88 mcg. Recheck thyroid function in 3 months. Migraine diary to continue.",
    },
    plan: [
      { goal: "TSH within reference range", target: "0.4–4.0", progress: 1, due: "Met Dec" },
      { goal: "Migraine days ≤ 2 per month", target: "≤ 2", progress: 0.5, due: "2027-03" },
    ],
    reminders: [{ t: "Thyroid function recheck", due: "Mar 2027" }, { t: "Cervical screening", due: "Apr 2027" }],
    timeline: [
      { date: "2026-12-03", type: "lab", title: "Lab results posted", detail: "TSH 2.6, free T4 15.6 — both in range" },
      { date: "2026-09-15", type: "visit", title: "Thyroid follow-up", detail: "Dr. Aisha Rahman · energy improving" },
      { date: "2026-06-12", type: "med", title: "Levothyroxine increased", detail: "75 → 88 mcg" },
      { date: "2024-09-24", type: "procedure", title: "Right total knee replacement", detail: "Uncomplicated" },
    ],
    insights: [
      { id: "i1", title: "Thyroid results back within range", body: "TSH has fallen at each of the last four results (6.2 → 2.6) since the June dose change; free T4 now 15.6.", basis: "Labs · thyroid panel" },
      { id: "i2", title: "Tiredness score has improved alongside", body: "Patient-reported tiredness 6 → 2 out of 10 over the same period.", basis: "Symptoms" },
    ],
  },
];

/** Drugs the demo prescribing form knows, with the allergy class each would conflict with. */
export const FORMULARY: { name: string; dose: string; freq: string; cls?: string; note: string }[] = [
  { name: "Amoxicillin", dose: "500 mg", freq: "Three times daily, 5 days", cls: "Penicillin", note: "Penicillin-class antibiotic" },
  { name: "Doxycycline", dose: "100 mg", freq: "Twice daily, 7 days", note: "Tetracycline antibiotic" },
  { name: "Co-trimoxazole", dose: "960 mg", freq: "Twice daily, 3 days", cls: "Sulfonamides", note: "Contains a sulfonamide" },
  { name: "Naproxen", dose: "250 mg", freq: "Twice daily as needed", cls: "Ibuprofen", note: "NSAID — cross-sensitivity with ibuprofen" },
  { name: "Vitamin D3", dose: "1000 IU", freq: "Once daily", note: "Supplement" },
];

/** Administrative details for the fictional patients (contact, insurance, consents, care team). */
export type Admin = {
  first: string; middle: string; last: string; phone: string; email: string; ssnLast4: string; state: string; language: string;
  guardian: { has: boolean; first: string; last: string };
  status: "Active" | "Inactive"; verified: "Verified" | "Pending";
  insurance: { tier: "Primary" | "Secondary"; payer: string; plan: string; member: string; group: string; copay: string }[];
  consents: { name: string; status: "Signed" | "Pending" | "Expired"; date: string }[];
  payments: { date: string; item: string; amount: number; method: string; status: "Paid" | "Due" | "Refunded" }[];
  care: { role: string; name: string }[];
  pharmacy: { name: string; address: string; phone: string };
  referrals: { to: string; reason: string; date: string; status: "Sent" | "Accepted" | "Scheduled" | "Completed" }[];
};

export const ADMIN: Record<string, Admin> = {
  p1: {
    first: "Eleanor", middle: "May", last: "Voss", phone: "(555) 010-4821", email: "e.voss@example.com", ssnLast4: "2114", state: "Lakeshire", language: "English",
    guardian: { has: false, first: "", last: "" }, status: "Active", verified: "Verified",
    insurance: [
      { tier: "Primary", payer: "Northbridge Health Plan", plan: "Silver PPO", member: "NHP-77310492", group: "GRP-4410", copay: "$25" },
      { tier: "Secondary", payer: "Civic Medicare Supplement", plan: "Plan G", member: "CMS-55120874", group: "—", copay: "$0" },
    ],
    consents: [
      { name: "Consent to treat", status: "Signed", date: "2026-01-08" }, { name: "Privacy notice acknowledgement", status: "Signed", date: "2026-01-08" },
      { name: "Telehealth consent", status: "Signed", date: "2026-03-11" }, { name: "Release of information — Retina clinic", status: "Pending", date: "2026-12-14" },
      { name: "Financial responsibility", status: "Expired", date: "2025-01-05" },
    ],
    payments: [
      { date: "2026-12-01", item: "Lab panel copay", amount: 25, method: "Card •• 4410", status: "Paid" }, { date: "2026-08-19", item: "Office visit copay", amount: 25, method: "Card •• 4410", status: "Paid" },
      { date: "2026-12-15", item: "Office visit copay", amount: 25, method: "—", status: "Due" },
    ],
    care: [{ role: "PCP", name: "Dr. Aisha Rahman" }, { role: "Endocrinology", name: "Dr. Lena Brandt" }, { role: "Podiatry", name: "Riverside Foot Clinic" }],
    pharmacy: { name: "Harbor Pharmacy", address: "18 Mill Lane, Lakeshire", phone: "(555) 010-7700" },
    referrals: [{ to: "Retina clinic", reason: "Diabetic eye screening", date: "2026-12-02", status: "Scheduled" }, { to: "Podiatry", reason: "Annual foot check (missed)", date: "2026-08-19", status: "Sent" }, { to: "Dietitian", reason: "Rising HbA1c", date: "2026-08-19", status: "Completed" }],
  },
  p2: {
    first: "Daniel", middle: "", last: "Okafor", phone: "(555) 010-3377", email: "d.okafor@example.com", ssnLast4: "6630", state: "Lakeshire", language: "English",
    guardian: { has: false, first: "", last: "" }, status: "Active", verified: "Pending",
    insurance: [{ tier: "Primary", payer: "Cobalt Mutual", plan: "Gold HMO", member: "CBM-21004417", group: "GRP-9921", copay: "$15" }],
    consents: [{ name: "Consent to treat", status: "Signed", date: "2025-09-10" }, { name: "Privacy notice acknowledgement", status: "Signed", date: "2025-09-10" }, { name: "Telehealth consent", status: "Pending", date: "2026-11-28" }],
    payments: [{ date: "2026-11-28", item: "Spirometry", amount: 40, method: "Card •• 0917", status: "Paid" }, { date: "2026-07-14", item: "Office visit copay", amount: 15, method: "Card •• 0917", status: "Refunded" }],
    care: [{ role: "PCP", name: "Dr. Marco Silva" }, { role: "Allergy", name: "Dr. Priya Nair" }],
    pharmacy: { name: "Eastgate Pharmacy", address: "4 Quay Street, Lakeshire", phone: "(555) 010-2218" },
    referrals: [{ to: "Allergy clinic", reason: "Peanut allergy review", date: "2026-03-22", status: "Completed" }],
  },
  p3: {
    first: "Mei", middle: "", last: "Tanaka", phone: "(555) 010-9154", email: "m.tanaka@example.com", ssnLast4: "8801", state: "Westvale", language: "English, Japanese",
    guardian: { has: false, first: "", last: "" }, status: "Active", verified: "Verified",
    insurance: [{ tier: "Primary", payer: "Northbridge Health Plan", plan: "Bronze EPO", member: "NHP-80021173", group: "GRP-1170", copay: "$35" }],
    consents: [{ name: "Consent to treat", status: "Signed", date: "2024-09-02" }, { name: "Surgical consent — knee", status: "Signed", date: "2024-09-20" }, { name: "Privacy notice acknowledgement", status: "Signed", date: "2024-09-02" }],
    payments: [{ date: "2026-12-03", item: "Thyroid panel", amount: 35, method: "Card •• 2290", status: "Paid" }],
    care: [{ role: "PCP", name: "Dr. Aisha Rahman" }, { role: "Orthopaedics", name: "Dr. Paul Osei" }],
    pharmacy: { name: "Harbor Pharmacy", address: "18 Mill Lane, Lakeshire", phone: "(555) 010-7700" },
    referrals: [{ to: "Orthopaedics", reason: "1-year knee review", date: "2025-09-01", status: "Completed" }],
  },
};

/** Today's clinic schedule. Patients outside the three demo charts are shown by initials only. */
export const SCHEDULE: { id: string; clinician: string; start: string; mins: number; who: string; pid?: string; type: string; status: "Booked" | "Checked in" | "With clinician" | "Completed" | "No-show" }[] = [
  { id: "a1", clinician: "Dr. A. Rahman", start: "08:30", mins: 30, who: "K. Mbeki", type: "Follow-up", status: "Completed" },
  { id: "a2", clinician: "Dr. A. Rahman", start: "09:15", mins: 20, who: "R. Haddad", type: "New patient", status: "No-show" },
  { id: "a3", clinician: "Dr. A. Rahman", start: "10:30", mins: 40, who: "Eleanor Voss", pid: "p1", type: "Diabetes review", status: "Checked in" },
  { id: "a4", clinician: "Dr. A. Rahman", start: "11:30", mins: 30, who: "S. Lindqvist", type: "Telehealth", status: "Booked" },
  { id: "a5", clinician: "Dr. A. Rahman", start: "13:00", mins: 30, who: "Mei Tanaka", pid: "p3", type: "Thyroid follow-up", status: "Booked" },
  { id: "b1", clinician: "Dr. M. Silva", start: "08:00", mins: 30, who: "J. Moreau", type: "Review", status: "Completed" },
  { id: "b2", clinician: "Dr. M. Silva", start: "09:00", mins: 40, who: "A. Novak", type: "Spirometry", status: "With clinician" },
  { id: "b3", clinician: "Dr. M. Silva", start: "10:00", mins: 30, who: "T. Byrne", type: "New patient", status: "Booked" },
  { id: "b4", clinician: "Dr. M. Silva", start: "11:00", mins: 45, who: "Daniel Okafor", pid: "p2", type: "Asthma review", status: "Booked" },
  { id: "c1", clinician: "Dr. L. Brandt", start: "08:45", mins: 30, who: "H. Ito", type: "ECG review", status: "Completed" },
  { id: "c2", clinician: "Dr. L. Brandt", start: "09:45", mins: 60, who: "F. Ali", type: "Stress test", status: "With clinician" },
  { id: "c3", clinician: "Dr. L. Brandt", start: "11:15", mins: 30, who: "G. Park", type: "Follow-up", status: "Booked" },
  { id: "c4", clinician: "Dr. L. Brandt", start: "12:15", mins: 30, who: "N. Brooks", type: "Telehealth", status: "Booked" },
];

/** Module data for the fictional clinic: orders, claims, messages and staff. */
export const ORDERS: { id: string; pid: string; test: string; type: "Lab" | "Imaging" | "Referral"; by: string; date: string; status: "Pending signature" | "Sent" | "Resulted" }[] = [
  { id: "o1", pid: "p1", test: "HbA1c + renal panel + urine ACR", type: "Lab", by: "Dr. A. Rahman", date: "2026-12-01", status: "Resulted" },
  { id: "o2", pid: "p1", test: "Diabetic retinal photography", type: "Imaging", by: "Dr. A. Rahman", date: "2026-12-02", status: "Sent" },
  { id: "o3", pid: "p1", test: "Podiatry — annual foot check", type: "Referral", by: "Dr. A. Rahman", date: "2026-12-15", status: "Pending signature" },
  { id: "o4", pid: "p2", test: "Full blood count + IgE", type: "Lab", by: "Dr. M. Silva", date: "2026-11-28", status: "Resulted" },
  { id: "o5", pid: "p2", test: "Chest X-ray", type: "Imaging", by: "Dr. M. Silva", date: "2026-12-15", status: "Pending signature" },
  { id: "o6", pid: "p3", test: "Thyroid function (TSH, free T4)", type: "Lab", by: "Dr. A. Rahman", date: "2026-12-03", status: "Resulted" },
  { id: "o7", pid: "p3", test: "Repeat thyroid function in 3 months", type: "Lab", by: "Dr. A. Rahman", date: "2026-12-15", status: "Pending signature" },
];

export const CLAIMS: { id: string; pid: string; date: string; code: string; desc: string; payer: string; amount: number; status: "Draft" | "Submitted" | "Paid" | "Denied"; note?: string }[] = [
  { id: "CLM-10482", pid: "p1", date: "2026-12-01", code: "80053", desc: "Metabolic panel", payer: "Northbridge Health Plan", amount: 148, status: "Paid" },
  { id: "CLM-10491", pid: "p1", date: "2026-08-19", code: "99214", desc: "Office visit, established", payer: "Northbridge Health Plan", amount: 182, status: "Paid" },
  { id: "CLM-10533", pid: "p2", date: "2026-11-28", code: "94010", desc: "Spirometry", payer: "Cobalt Mutual", amount: 96, status: "Denied", note: "Missing referring provider ID" },
  { id: "CLM-10540", pid: "p3", date: "2026-12-03", code: "84443", desc: "TSH assay", payer: "Northbridge Health Plan", amount: 64, status: "Submitted" },
  { id: "CLM-10551", pid: "p1", date: "2026-12-15", code: "99214", desc: "Office visit, established", payer: "Northbridge Health Plan", amount: 182, status: "Draft" },
];

export const THREADS: { id: string; from: string; pid?: string; subject: string; time: string; unread: boolean; msgs: { by: string; text: string; time: string }[] }[] = [
  { id: "t1", from: "Eleanor Voss", pid: "p1", subject: "Question about my foot appointment", time: "09:12", unread: true, msgs: [{ by: "Eleanor Voss", text: "I missed the podiatry visit in June. Can I still book it before my next review?", time: "09:12" }] },
  { id: "t2", from: "Lab — Lakeshire Pathology", pid: "p2", subject: "Results ready: FBC + IgE", time: "Yesterday", unread: true, msgs: [{ by: "Lakeshire Pathology", text: "Results for D. Okafor are available in the chart. Eosinophils flagged high.", time: "Yesterday" }] },
  { id: "t3", from: "Harbor Pharmacy", pid: "p1", subject: "Refill request: metformin 1000 mg", time: "Mon", unread: true, msgs: [{ by: "Harbor Pharmacy", text: "Refill request received for metformin 1000 mg, 60 tablets. Please authorise.", time: "Mon" }] },
  { id: "t4", from: "Mei Tanaka", pid: "p3", subject: "Thank you", time: "Fri", unread: false, msgs: [{ by: "Mei Tanaka", text: "Feeling much better since the dose change — thank you.", time: "Fri" }, { by: "Dr. A. Rahman", text: "Glad to hear it. We'll recheck in March.", time: "Fri" }] },
];

export const STAFF: { name: string; role: "Physician" | "Nurse" | "Front desk" | "Billing"; mfa: boolean; last: string; status: "Active" | "Invited" }[] = [
  { name: "Dr. Aisha Rahman", role: "Physician", mfa: true, last: "Now", status: "Active" },
  { name: "Dr. Marco Silva", role: "Physician", mfa: true, last: "12 min ago", status: "Active" },
  { name: "Dr. Lena Brandt", role: "Physician", mfa: true, last: "1 h ago", status: "Active" },
  { name: "Grace Owusu", role: "Nurse", mfa: true, last: "5 min ago", status: "Active" },
  { name: "Tom Becker", role: "Front desk", mfa: false, last: "Yesterday", status: "Active" },
  { name: "Sara Lind", role: "Billing", mfa: true, last: "2 h ago", status: "Active" },
  { name: "Ravi Patel", role: "Nurse", mfa: false, last: "—", status: "Invited" },
];
