"use client";

import "@fontsource/source-sans-3/latin-400.css";
import "@fontsource/source-sans-3/latin-600.css";
import "@fontsource/source-sans-3/latin-700.css";
import { useMemo, useState } from "react";
import {
  Activity, AlertOctagon, Calendar, CalendarDays, CalendarPlus, CheckCircle2, ChevronRight, ClipboardList, CreditCard, Eye, EyeOff, FileText, FlaskConical, HeartPulse, History,
  IdCard, Lock, Mail, MessageSquare, Pill, Plus, RotateCcw, Search, Send, ShieldAlert, ShieldCheck, Sparkles, Stethoscope, UserPlus, Users, X,
} from "lucide-react";
import { LineChart } from "@/components/products/charts";
import { ADMIN, CLAIMS, FORMULARY, ORDERS, PATIENTS, SCHEDULE, STAFF, THREADS, type Admin, type Event, type Lab, type Med, type Patient, type Symptom } from "@/components/products/meridianData";
import type { DemoProps } from "@/components/demos/kit";

/**
 * Meridian Chart — a fictional clinical information system (illustrative; fictional patients only).
 * Classic EHR layout: module bar, open-chart tabs, a dense demographic header, a section rail and
 * forms; clinic schedule, registration, insurance and consents alongside the clinical record. Reference
 * ranges with text flags, a guided consultation review, and AI observations kept visibly separate
 * from the recorded record. Nothing here is medical advice.
 */

const C = {
  bg: "#F3F5F9", panel: "#FFFFFF", ink: "#0B1F33", muted: "#4A5D72", dim: "#7A8899", line: "#DCE2EA",
  blue: "#2453D6", blueSoft: "#EAF0FF", teal: "#0E8C7F", tealSoft: "#E3F4F1", red: "#C21F32", redSoft: "#FCE9EB", amber: "#9A5B00", amberSoft: "#FFF3DC",
  ai: "#5B3FD1", aiSoft: "#F2EEFF", banner: "#0B1F33", nav: "#1A2A6C", nav2: "#121D52",
};
const FONT = '"Source Sans 3", ui-sans-serif, system-ui, sans-serif';

type Tab = "summary" | "info" | "timeline" | "symptoms" | "problems" | "meds" | "labs" | "notes" | "insurance" | "referrals";
const TABS: { id: Tab; label: string; icon: typeof FileText }[] = [
  { id: "summary", label: "Summary", icon: ClipboardList },
  { id: "info", label: "Patient information", icon: IdCard },
  { id: "timeline", label: "Timeline", icon: History },
  { id: "symptoms", label: "Symptoms", icon: Activity },
  { id: "problems", label: "Problems & allergies", icon: Stethoscope },
  { id: "meds", label: "Medications", icon: Pill },
  { id: "labs", label: "Labs & results", icon: FlaskConical },
  { id: "notes", label: "Notes & care plan", icon: FileText },
  { id: "insurance", label: "Insurance & consents", icon: ShieldCheck },
  { id: "referrals", label: "Referrals & care team", icon: Send },
];

type Local = { symptoms: Symptom[]; meds: Med[]; events: Event[]; reviewed: string[]; dismissed: string[]; signed?: { plan: string; at: string } };
const empty = (): Local => ({ symptoms: [], meds: [], events: [], reviewed: [], dismissed: [] });

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtDate = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  if (!day) return m ? `${MON[m - 1]} ${y}` : d;
  return `${day} ${MON[m - 1]} ${y}`;
};
const flag = (l: Lab, v: number) => (v > l.hi ? "H" : v < l.lo ? "L" : "N");
const TODAY = "2026-12-15";
const MODULES = ["Schedule", "Clinical", "Patients", "Orders", "Billing", "Messaging", "Reports", "Admin"];

export default function Meridian({ tab }: DemoProps) {
  const startPatient = tab !== "schedule";
  const [open, setOpen] = useState<string[]>(["p1"]);
  const [pid, setPid] = useState("p1");
  const [mod, setMod] = useState<string>(startPatient ? "Clinical" : "Schedule");
  const onSchedule = mod === "Schedule";
  const setOnSchedule = (b: boolean) => setMod(b ? "Schedule" : "Clinical");
  const [rows, setRows] = useState<Appt[]>(SCHEDULE);
  const [registered, setRegistered] = useState<NewPatient[]>([]);
  const [drawer, setDrawer] = useState<null | "patient" | "visit">(null);
  const [view, setView] = useState<Tab>(TABS.some((t) => t.id === tab) ? (tab as Tab) : "summary");
  const [store, setStore] = useState<Record<string, Local>>({});
  const [consult, setConsult] = useState(false);
  const [showMrn, setShowMrn] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [audit, setAudit] = useState<string[]>(["Chart opened · Dr. A. Rahman · 10:24"]);
  const P = PATIENTS.find((p) => p.id === pid)!;
  const A = ADMIN[pid];
  const L = store[pid] ?? empty();
  const set = (fn: (l: Local) => Local) => setStore((s) => ({ ...s, [pid]: fn(s[pid] ?? empty()) }));
  const meds = [...L.meds, ...P.meds];
  const symptoms = [...P.symptoms, ...L.symptoms];
  const events = [...L.events, ...P.timeline];
  const log = (m: string) => setAudit((a) => [`${m} · 10:${String(24 + a.length).padStart(2, "0")}`, ...a].slice(0, 6));
  const toast = (m: string) => { setToastMsg(m); window.setTimeout(() => setToastMsg((x) => (x === m ? null : x)), 2400); };
  const openChart = (id: string, section: Tab = "summary") => {
    setOpen((o) => (o.includes(id) ? o : [...o, id]));
    if (id !== pid) { setShowMrn(false); setConsult(false); }
    setPid(id); setView(section); setOnSchedule(false);
    const p = PATIENTS.find((x) => x.id === id)!;
    log(`Chart opened: ${p.last}, ${p.first}`);
  };
  const closeChart = (id: string) => {
    const rest = open.filter((x) => x !== id);
    setOpen(rest);
    if (id === pid) { if (rest.length) setPid(rest[rest.length - 1]); else setOnSchedule(true); }
  };
  const v = P.vitals[0];
  const H = ({ k, children }: { k: string; children: React.ReactNode }) => (
    <div className="flex gap-1.5 leading-[1.55]"><dt className="shrink-0 font-semibold" style={{ color: C.ink }}>{k}</dt><dd className="truncate" style={{ color: C.muted }}>{children}</dd></div>
  );

  return (
    <div className="relative flex h-full flex-col text-[13.5px]" style={{ background: C.bg, color: C.ink, fontFamily: FONT }}>
      {/* App bar */}
      <div className="flex items-center gap-3 px-4 py-2" style={{ background: C.panel }}>
        <span className="flex items-center gap-1 text-[20px] font-bold tracking-[0.06em]" style={{ color: C.nav }}>MERIDIAN<Plus className="h-4 w-4" style={{ color: C.teal }} strokeWidth={3} /></span>
        <span className="ml-1 rounded px-1.5 py-0.5 text-[10.5px] font-semibold" style={{ background: C.tealSoft, color: C.teal }}>Fictional patients · sample records</span>
        <div className="ml-auto flex items-center gap-2">
          {[["Patient", UserPlus], ["Visit", CalendarPlus]].map(([l, I]) => {
            const Ic = I as typeof Plus;
            return <button key={l as string} type="button" onClick={() => setDrawer(l === "Patient" ? "patient" : "visit")} className="flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[12.5px] font-semibold" style={{ borderColor: C.line, color: C.nav }}><Ic className="h-3.5 w-3.5" />{l as string}</button>;
          })}
          <span className="ml-2 text-[12.5px]" style={{ color: C.muted }}>Lakeshire General</span>
          <span className="flex items-center gap-2 border-l pl-3 text-[12.5px] font-semibold" style={{ borderColor: C.line }}>
            <span className="grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: C.teal }}>AR</span>Dr. Aisha Rahman
          </span>
        </div>
      </div>

      {/* Module nav */}
      <nav className="flex items-center gap-0.5 px-3 text-white" style={{ background: C.nav }} aria-label="Modules">
        {MODULES.map((m) => {
          const on = m === mod;
          return (
            <button key={m} type="button" onClick={() => (m === "Clinical" ? (open.length ? setMod("Clinical") : openChart("p1")) : setMod(m))}
              className="my-1.5 rounded-md px-3 py-1.5 text-[13px] font-semibold transition-colors" style={{ background: on ? C.nav2 : "transparent", color: on ? "#fff" : "rgba(255,255,255,0.78)" }}>
              {m}{m === "Messaging" ? <sup className="ml-0.5 rounded-full px-1 text-[9px]" style={{ background: "#F43F5E" }}>4</sup> : null}
            </button>
          );
        })}
        <label className="ml-auto flex w-[200px] items-center gap-2 rounded-md bg-white px-2.5 py-1">
          <Search className="h-3.5 w-3.5" style={{ color: C.dim }} />
          <input placeholder="Search patients" aria-label="Search patients" className="w-full bg-transparent text-[12.5px] outline-none" style={{ color: C.ink }}
            onKeyDown={(e) => { if (e.key !== "Enter") return; const q = e.currentTarget.value.toLowerCase(); const hit = PATIENTS.find((p) => (p.first + " " + p.last).toLowerCase().includes(q)); if (hit) { openChart(hit.id); e.currentTarget.value = ""; } else toast("No fictional patient matches"); }} />
        </label>
      </nav>

      {/* Open tabs */}
      <div className="flex items-end gap-1 px-3 pt-1.5" style={{ background: C.nav2 }} role="tablist" aria-label="Open charts">
        <button type="button" role="tab" aria-selected={onSchedule} onClick={() => setOnSchedule(true)} className="flex items-center gap-1.5 rounded-t-md px-3 py-1.5 text-[12.5px] font-semibold" style={{ background: onSchedule ? C.bg : "rgba(255,255,255,0.1)", color: onSchedule ? C.ink : "#fff" }}>
          <CalendarDays className="h-3.5 w-3.5" /> Schedule
        </button>
        {open.map((id) => {
          const p = PATIENTS.find((x) => x.id === id)!;
          const on = mod === "Clinical" && id === pid;
          return (
            <span key={id} className="flex items-center rounded-t-md text-[12.5px] font-semibold" style={{ background: on ? C.bg : "rgba(255,255,255,0.1)", color: on ? C.ink : "#fff" }}>
              <button type="button" role="tab" aria-selected={on} onClick={() => openChart(id, id === pid ? view : "summary")} className="py-1.5 pl-3 pr-1.5">{p.first} {p.last}</button>
              <button type="button" aria-label={`Close ${p.first} ${p.last}`} onClick={() => closeChart(id)} className="mr-1.5 rounded p-0.5 opacity-70 hover:opacity-100"><X className="h-3 w-3" /></button>
            </span>
          );
        })}
      </div>

      {onSchedule ? (
        <Schedule rows={rows} setRows={setRows} onOpen={(id) => openChart(id)} toast={toast} />
      ) : mod !== "Clinical" ? (
        <div key={mod} className="mer-in min-h-0 flex-1 overflow-y-auto p-4">
          <Modules mod={mod} registered={registered} audit={audit} onOpen={openChart} toast={toast} log={log} />
        </div>
      ) : (
        <>
          {/* Patient header */}
          <section className="grid grid-cols-[64px_1.05fr_1.15fr_0.8fr_1.1fr_1fr] gap-x-5 border-b px-4 py-3 text-[12px]" style={{ background: C.panel, borderColor: C.line }} aria-label="Patient header">
            <span className="grid h-16 w-16 place-items-center rounded-xl text-[20px] font-bold text-white" style={{ background: `linear-gradient(135deg, ${C.nav}, ${C.teal})` }}>{P.first[0]}{P.last[0]}</span>
            <dl>
              <H k="Name"><b style={{ color: C.ink }}>{P.first} {P.last}</b></H>
              <H k="Age/Sex">{P.age} y · {P.sex === "F" ? "Female" : "Male"}</H>
              <H k="Pronouns">{P.pronouns}</H>
              <H k="Language">{A.language}</H>
              <H k="Status"><span style={{ color: C.teal }}>● {A.status}</span></H>
            </dl>
            <dl>
              <H k="MRN">
                <span className="inline-flex items-center gap-1 tabular-nums">{showMrn ? P.mrn : `MRN-••••-${P.mrn.slice(-4)}`}
                  <button type="button" onClick={() => { setShowMrn((s) => !s); if (!showMrn) log("Full MRN revealed"); }} aria-label={showMrn ? "Hide MRN" : "Reveal MRN"} style={{ color: C.blue }}>{showMrn ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}</button>
                </span>
              </H>
              <H k="DOB">{fmtDate(P.dob)}</H>
              <H k="Cell">{A.phone}</H>
              <H k="Email">{A.email}</H>
              <H k="SSN">•••-••-{A.ssnLast4}</H>
            </dl>
            <dl>
              <H k="BP">{v.bp} mmHg</H>
              <H k="HR">{v.hr} bpm</H>
              <H k="Temp">{v.temp} °C</H>
              <H k="Height">{P.heightCm} cm</H>
              <H k="Weight">{P.weightKg} kg</H>
            </dl>
            <dl>
              <H k="Primary ins">{A.insurance[0]?.payer}</H>
              <H k="Secondary">{A.insurance[1]?.payer ?? "None"}</H>
              <H k="Verified"><span style={{ color: A.verified === "Verified" ? C.teal : C.amber }}>{A.verified}</span></H>
              <H k="PCP">{P.pcp}</H>
              <H k="Pharmacy">{A.pharmacy.name}</H>
            </dl>
            <div className="flex flex-col items-start gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wide" style={{ color: C.dim }}>Allergies & alerts</span>
              <div className="flex flex-wrap gap-1">
                {P.allergies.map((a) => (
                  <span key={a.agent} className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11.5px] font-bold text-white" style={{ background: a.sev === "severe" ? C.red : a.sev === "moderate" ? "#B45309" : "#64748B" }}>
                    <AlertOctagon className="h-3 w-3" />{a.agent}
                  </span>
                ))}
                {P.alerts.map((a) => <span key={a.label} className="rounded border px-1.5 py-0.5 text-[11.5px] font-semibold" style={{ borderColor: C.line, color: C.muted }}>{a.label}</span>)}
              </div>
              <button type="button" onClick={() => setConsult(true)} className="mt-auto flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12.5px] font-bold text-white" style={{ background: L.signed ? C.teal : C.nav }}>
                <Stethoscope className="h-3.5 w-3.5" /> {L.signed ? "Consultation signed ✓" : "Start consultation"}
              </button>
            </div>
          </section>

          <div className="flex min-h-0 flex-1">
            {/* Section nav */}
            <nav className="w-[212px] shrink-0 overflow-y-auto border-r py-2" style={{ background: C.panel, borderColor: C.line }} aria-label="Chart sections">
              {TABS.map((t) => {
                const on = view === t.id;
                return (
                  <button key={t.id} type="button" aria-current={on ? "page" : undefined} onClick={() => setView(t.id)} className="flex w-full items-center gap-2 px-4 py-2 text-left text-[13px] font-semibold transition-colors"
                    style={{ background: on ? C.nav : "transparent", color: on ? "#fff" : C.muted }}>
                    <t.icon className="h-4 w-4 shrink-0" />{t.label}
                    {t.id === "meds" ? <span className="ml-auto rounded-full px-1.5 text-[11px]" style={{ background: on ? "rgba(255,255,255,0.2)" : C.bg }}>{meds.filter((m) => m.status === "active").length}</span> : on ? <ChevronRight className="ml-auto h-4 w-4" /> : null}
                  </button>
                );
              })}
            </nav>
            <main key={`${pid}-${view}`} className="mer-in min-w-0 flex-1 overflow-y-auto p-4">
              {view === "summary" ? <Summary P={P} L={L} meds={meds} set={set} go={setView} audit={audit} />
                : view === "info" ? <Info key={pid} P={P} A={A} toast={toast} log={log} />
                : view === "timeline" ? <Timeline events={events} />
                : view === "symptoms" ? <Symptoms P={P} symptoms={symptoms} onAdd={(s) => { set((l) => ({ ...l, symptoms: [...l.symptoms, s], events: [{ date: TODAY, type: "symptom", title: "Symptom recorded", detail: `${s.name} ${s.sev}/10${s.note ? ` — ${s.note}` : ""}` }, ...l.events] })); log(`Symptom recorded: ${s.name}`); }} />
                : view === "problems" ? <Problems P={P} />
                : view === "meds" ? <Meds P={P} meds={meds} onAdd={(m) => { set((l) => ({ ...l, meds: [m, ...l.meds], events: [{ date: TODAY, type: "med", title: `${m.name} prescribed`, detail: `${m.dose} · ${m.freq}` }, ...l.events] })); log(`Prescribed ${m.name}`); }} />
                : view === "labs" ? <Labs P={P} />
                : view === "notes" ? <Notes P={P} L={L} />
                : view === "insurance" ? <Insurance key={pid} A={A} toast={toast} />
                : <Referrals A={A} toast={toast} />}
            </main>
            {consult ? (
              <Consultation key={pid} P={P} L={L} go={setView} onClose={() => setConsult(false)}
                onSign={(plan) => { set((l) => ({ ...l, signed: { plan, at: TODAY }, events: [{ date: TODAY, type: "note", title: "Consultation note signed", detail: `Dr. Aisha Rahman · ${plan.slice(0, 80)}${plan.length > 80 ? "…" : ""}` }, ...l.events] })); log("Consultation note signed"); }} />
            ) : null}
          </div>
        </>
      )}

      {drawer ? (
        <Drawer title={drawer === "patient" ? "Register new patient" : "Book a visit"} onClose={() => setDrawer(null)}>
          {drawer === "patient" ? (
            <NewPatientForm onSave={(np) => { setRegistered((r) => [np, ...r]); setDrawer(null); setMod("Patients"); log(`Patient registered: ${np.last}, ${np.first}`); toast(`${np.first} ${np.last} registered · ${np.mrn}`); }} />
          ) : (
            <BookVisitForm rows={rows} registered={registered} onSave={(r) => { setRows((x) => [...x, r]); setDrawer(null); setMod("Schedule"); toast(`Visit booked: ${r.who} at ${r.start} with ${r.clinician}`); }} />
          )}
        </Drawer>
      ) : null}

      {toastMsg ? (
        <div role="status" className="absolute bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-lg px-3.5 py-2 text-[12.5px] font-semibold text-white shadow-2xl" style={{ background: C.banner }}>
          <CheckCircle2 className="h-4 w-4" style={{ color: "#5EEAD4" }} />{toastMsg}
        </div>
      ) : null}
      <style>{`.mer-in { animation: mer-in .45s cubic-bezier(.22,1,.36,1) both } @keyframes mer-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } } @media (prefers-reduced-motion: reduce) { .mer-in { animation: none } }`}</style>
    </div>
  );
}

/* ───────────── Schedule ───────────── */

const SCH_START = 8 * 60, SCH_END = 14 * 60, PX = 1.35;
const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const ST_COLOR: Record<string, [string, string]> = {
  Booked: ["#EAF0FF", "#2453D6"], "Checked in": ["#FFF3DC", "#9A5B00"], "With clinician": ["#E3F4F1", "#0E8C7F"], Completed: ["#EEF1F4", "#4A5D72"], "No-show": ["#FCE9EB", "#C21F32"],
};

type Appt = (typeof SCHEDULE)[number];
function Schedule({ rows, setRows, onOpen, toast }: { rows: Appt[]; setRows: React.Dispatch<React.SetStateAction<Appt[]>>; onOpen: (id: string) => void; toast: (m: string) => void }) {
  const clinicians = Array.from(new Set(SCHEDULE.map((a) => a.clinician)));
  const [filter, setFilter] = useState<string>("All");
  const [sel, setSel] = useState<string | null>(null);
  const statuses = ["All", "Booked", "Checked in", "With clinician", "Completed", "No-show"];
  const now = toMin("10:24");
  const s = rows.find((x) => x.id === sel);
  const counts = (st: string) => rows.filter((r) => st === "All" || r.status === st).length;
  return (
    <div className="mer-in flex min-h-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <div><p className="text-[18px] font-bold">Tuesday, 15 December 2026</p><p className="text-[12px]" style={{ color: C.dim }}>Outpatient clinic · {rows.length} appointments · fictional patients</p></div>
          <div className="ml-auto flex flex-wrap gap-1">
            {statuses.map((st) => (
              <button key={st} type="button" onClick={() => setFilter(st)} aria-pressed={filter === st} className="rounded-full border px-2.5 py-1 text-[12px] font-semibold" style={{ borderColor: filter === st ? C.nav : C.line, background: filter === st ? C.nav : C.panel, color: filter === st ? "#fff" : C.muted }}>
                {st} <span className="opacity-70">{counts(st)}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border" style={{ borderColor: C.line, background: C.panel }}>
          <div className="sticky top-0 z-10 grid border-b" style={{ gridTemplateColumns: `56px repeat(${clinicians.length}, minmax(0,1fr))`, borderColor: C.line, background: C.panel }}>
            <span />
            {clinicians.map((c) => <p key={c} className="border-l px-3 py-2 text-[12.5px] font-bold" style={{ borderColor: C.line }}>{c}</p>)}
          </div>
          <div className="relative mt-2.5 grid" style={{ gridTemplateColumns: `56px repeat(${clinicians.length}, minmax(0,1fr))`, height: (SCH_END - SCH_START) * PX }}>
            <div className="relative">
              {Array.from({ length: (SCH_END - SCH_START) / 30 + 1 }, (_, k) => (
                <span key={k} className="absolute right-2 -translate-y-1/2 text-[10.5px] tabular-nums" style={{ top: k * 30 * PX, color: C.dim }}>{k % 2 === 0 ? `${String(8 + k / 2).padStart(2, "0")}:00` : ""}</span>
              ))}
            </div>
            {clinicians.map((c) => (
              <div key={c} className="relative border-l" style={{ borderColor: C.line, backgroundImage: `repeating-linear-gradient(to bottom, ${C.line} 0 1px, transparent 1px ${30 * PX}px)` }}>
                {rows.filter((a) => a.clinician === c).map((a) => {
                  const [bg, fg] = ST_COLOR[a.status];
                  const dim = filter !== "All" && a.status !== filter;
                  return (
                    <button key={a.id} type="button" onClick={() => setSel(a.id)} className="absolute inset-x-1.5 overflow-hidden rounded-md border-l-[3px] px-2 py-1 text-left transition-all hover:shadow-md"
                      style={{ top: (toMin(a.start) - SCH_START) * PX + 1, height: a.mins * PX - 3, background: bg, borderColor: fg, opacity: dim ? 0.3 : 1, outline: sel === a.id ? `2px solid ${fg}` : "none" }}>
                      <p className="truncate text-[12px] font-bold" style={{ color: C.ink }}>{a.who}{a.pid ? <span className="ml-1 text-[10px] font-semibold" style={{ color: C.blue }}>chart</span> : null}</p>
                      <p className="truncate text-[11px]" style={{ color: fg }}>{a.start} · {a.type}</p>
                    </button>
                  );
                })}
              </div>
            ))}
            <div className="pointer-events-none absolute inset-x-0 flex items-center" style={{ top: (now - SCH_START) * PX }}>
              <span className="ml-[44px] h-2.5 w-2.5 rounded-full" style={{ background: C.red }} /><span className="h-[2px] flex-1" style={{ background: C.red }} />
            </div>
          </div>
        </div>
      </div>
      <aside className="w-[250px] shrink-0 overflow-y-auto border-l p-4" style={{ background: C.panel, borderColor: C.line }}>
        {s ? (
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: C.dim }}>Appointment</p>
            <p className="mt-1 text-[16px] font-bold">{s.who}</p>
            <p className="text-[12.5px]" style={{ color: C.muted }}>{s.start} · {s.mins} min · {s.type}</p>
            <p className="text-[12.5px]" style={{ color: C.muted }}>{s.clinician}</p>
            <span className="mt-2 inline-block rounded px-2 py-0.5 text-[12px] font-bold" style={{ background: ST_COLOR[s.status][0], color: ST_COLOR[s.status][1] }}>{s.status}</span>
            <div className="mt-4 space-y-2">
              {s.pid ? <button type="button" onClick={() => onOpen(s.pid!)} className="w-full rounded-md py-2 text-[13px] font-bold text-white" style={{ background: C.nav }}>Open chart</button>
                : <p className="rounded-md p-2 text-[12px]" style={{ background: C.bg, color: C.muted }}>Only three fictional charts are in this demo. Others show initials only.</p>}
              {s.status === "Booked" ? <button type="button" onClick={() => { setRows((r) => r.map((x) => (x.id === s.id ? { ...x, status: "Checked in" } : x))); toast(`${s.who} checked in`); }} className="w-full rounded-md border py-2 text-[13px] font-bold" style={{ borderColor: C.line, color: C.nav }}>Check in</button> : null}
              {s.status === "Checked in" ? <button type="button" onClick={() => { setRows((r) => r.map((x) => (x.id === s.id ? { ...x, status: "With clinician" } : x))); toast(`${s.who} called to room`); }} className="w-full rounded-md border py-2 text-[13px] font-bold" style={{ borderColor: C.line, color: C.nav }}>Call to room</button> : null}
            </div>
          </div>
        ) : (
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: C.dim }}>Waiting room</p>
            <ul className="mt-2 space-y-1.5">
              {rows.filter((r) => r.status === "Checked in" || r.status === "With clinician").map((r) => (
                <li key={r.id}><button type="button" onClick={() => setSel(r.id)} className="w-full rounded-md border p-2 text-left" style={{ borderColor: C.line }}>
                  <p className="text-[13px] font-bold">{r.who}</p><p className="text-[11.5px]" style={{ color: ST_COLOR[r.status][1] }}>{r.status} · {r.start}</p>
                </button></li>
              ))}
            </ul>
            <p className="mt-4 text-[12px]" style={{ color: C.dim }}>Select an appointment to check a patient in or open their chart. Eleanor Voss is waiting.</p>
          </div>
        )}
      </aside>
    </div>
  );
}

/* ───────────── Patient information (registration form) ───────────── */

const STATES = ["Lakeshire", "Westvale", "Northmoor", "Eastbrook"];

function Field({ label, children, req }: { label: string; children: React.ReactNode; req?: boolean }) {
  return <label className="block text-[12px] font-semibold" style={{ color: C.muted }}>{label}{req ? <span style={{ color: C.red }}> *</span> : null}<div className="mt-1">{children}</div></label>;
}
const inputCls = "w-full rounded-md border px-2.5 py-1.5 text-[13px] font-normal outline-none focus:ring-2";

function Info({ P, A, toast, log }: { P: Patient; A: Admin; toast: (m: string) => void; log: (m: string) => void }) {
  const init = { first: A.first, middle: A.middle, last: A.last, dob: P.dob, phone: A.phone, email: A.email, guardian: A.guardian.has, gFirst: A.guardian.first, gLast: A.guardian.last, status: A.status, state: A.state, verified: A.verified };
  const [f, setF] = useState(init);
  const [saved, setSaved] = useState(init);
  const dirty = JSON.stringify(f) !== JSON.stringify(saved);
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email);
  const phoneOk = f.phone.replace(/\D/g, "").length >= 10;
  const ok = f.first.trim() && f.last.trim() && emailOk && phoneOk && (!f.guardian || (f.gFirst.trim() && f.gLast.trim()));
  const up = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const style = (bad?: boolean) => ({ borderColor: bad ? C.red : C.line, color: C.ink, background: C.panel, ["--tw-ring-color" as string]: C.blueSoft });
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[17px] font-bold">Patient information</h3>
        <select value={f.verified} onChange={(e) => up("verified", e.target.value as Admin["verified"])} aria-label="Verification status" className="ml-auto rounded-md border px-2 py-1 text-[12.5px] font-semibold" style={{ borderColor: C.line, color: f.verified === "Verified" ? C.teal : C.amber }}>
          <option>Verified</option><option>Pending</option>
        </select>
        <button type="button" onClick={() => { setF(saved); }} disabled={!dirty} className="rounded-md border px-3 py-1 text-[12.5px] font-semibold disabled:opacity-40" style={{ borderColor: C.line, color: C.muted }}>Discard</button>
        <button type="button" disabled={!dirty || !ok} onClick={() => { setSaved(f); log("Demographics updated"); toast("Patient information saved"); }} className="rounded-md px-3 py-1 text-[12.5px] font-bold text-white disabled:opacity-40" style={{ background: C.nav }}>Save changes</button>
      </div>

      <Card title="Demographics" icon={IdCard}>
        <div className="grid grid-cols-3 gap-3">
          <Field label="First name" req><input value={f.first} onChange={(e) => up("first", e.target.value)} className={inputCls} style={style(!f.first.trim())} /></Field>
          <Field label="Middle name"><input value={f.middle} onChange={(e) => up("middle", e.target.value)} className={inputCls} style={style()} /></Field>
          <Field label="Last name" req><input value={f.last} onChange={(e) => up("last", e.target.value)} className={inputCls} style={style(!f.last.trim())} /></Field>
          <Field label="Date of birth"><input type="date" value={f.dob} onChange={(e) => up("dob", e.target.value)} className={inputCls} style={style()} /></Field>
          <Field label="Phone number" req><input value={f.phone} onChange={(e) => up("phone", e.target.value)} className={inputCls} style={style(!phoneOk)} />{!phoneOk ? <span className="text-[11px]" style={{ color: C.red }}>Enter a 10-digit number</span> : null}</Field>
          <Field label="Email" req><input value={f.email} onChange={(e) => up("email", e.target.value)} className={inputCls} style={style(!emailOk)} />{!emailOk ? <span className="text-[11px]" style={{ color: C.red }}>Enter a valid email</span> : null}</Field>
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-4 rounded-md p-3" style={{ background: C.bg }}>
          <fieldset className="text-[12.5px] font-semibold">
            <legend style={{ color: C.muted }}>Parent or guardian?<span style={{ color: C.red }}> *</span></legend>
            <div className="mt-1 flex gap-4">
              {[true, false].map((b) => <label key={String(b)} className="flex items-center gap-1.5"><input type="radio" checked={f.guardian === b} onChange={() => up("guardian", b)} style={{ accentColor: C.nav }} />{b ? "Yes" : "No"}</label>)}
            </div>
          </fieldset>
          {f.guardian ? (
            <>
              <div className="w-[170px]"><Field label="Guardian first name" req><input value={f.gFirst} onChange={(e) => up("gFirst", e.target.value)} className={inputCls} style={style(!f.gFirst.trim())} /></Field></div>
              <div className="w-[170px]"><Field label="Guardian last name" req><input value={f.gLast} onChange={(e) => up("gLast", e.target.value)} className={inputCls} style={style(!f.gLast.trim())} /></Field></div>
            </>
          ) : null}
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={() => toast(`Portal invite sent by SMS to ${f.phone} (sample)`)} className="flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[12px] font-bold text-white" style={{ background: C.blue }}><MessageSquare className="h-3.5 w-3.5" />Send SMS</button>
            <button type="button" onClick={() => toast(`Portal invite emailed to ${f.email} (sample)`)} className="flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[12px] font-bold text-white" style={{ background: C.blue }}><Mail className="h-3.5 w-3.5" />Send email</button>
          </div>
        </div>
      </Card>

      <Card title="Record & identity" icon={ShieldCheck}>
        <div className="grid grid-cols-[120px_1fr_200px] gap-4">
          <div className="flex flex-col items-center gap-1.5">
            <span className="grid h-[110px] w-[110px] place-items-center rounded-xl text-[34px] font-bold text-white" style={{ background: `linear-gradient(135deg, ${C.nav}, ${C.teal})` }}>{f.first[0] ?? ""}{f.last[0] ?? ""}</span>
            <span className="text-[11px]" style={{ color: C.dim }}>Profile photo</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="MRN"><input value={P.mrn} readOnly className={inputCls} style={{ ...style(), background: C.bg }} /></Field>
            <Field label="SSN"><input value={`•••-••-${A.ssnLast4}`} readOnly className={inputCls} style={{ ...style(), background: C.bg }} /></Field>
            <Field label="Status"><select value={f.status} onChange={(e) => up("status", e.target.value as Admin["status"])} className={inputCls} style={style()}><option>Active</option><option>Inactive</option></select></Field>
            <Field label="State of residence" req><select value={f.state} onChange={(e) => up("state", e.target.value)} className={inputCls} style={style()}>{STATES.map((x) => <option key={x}>{x}</option>)}</select></Field>
            <Field label="Portal password"><input value="••••••••" readOnly className={inputCls} style={{ ...style(), background: C.bg }} /></Field>
            <div className="flex items-end"><button type="button" onClick={() => { log("Portal password reset sent"); toast("Password reset link sent (sample)"); }} className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] font-semibold" style={{ borderColor: C.line, color: C.nav }}><RotateCcw className="h-3.5 w-3.5" />Reset password</button></div>
          </div>
          <div>
            <p className="text-[12px] font-semibold" style={{ color: C.muted }}>Photo ID</p>
            <div className="mt-1 rounded-lg border p-3" style={{ borderColor: C.line, background: `linear-gradient(135deg, ${C.blueSoft}, #fff)` }}>
              <div className="flex items-center gap-2"><IdCard className="h-5 w-5" style={{ color: C.nav }} /><span className="text-[12px] font-bold">ID on file</span><CheckCircle2 className="ml-auto h-4 w-4" style={{ color: C.teal }} /></div>
              <p className="mt-2 font-mono text-[12px] tabular-nums" style={{ color: C.muted }}>No. ••••••{A.ssnLast4.slice(-2)}</p>
              <p className="text-[11.5px]" style={{ color: C.dim }}>Issued in {f.state} · checked at front desk</p>
            </div>
            <p className="mt-1 text-[11px]" style={{ color: C.dim }}>Images are never shown in this demo.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ───────────── Insurance, consents & payments ───────────── */

function Insurance({ A, toast }: { A: Admin; toast: (m: string) => void }) {
  const [elig, setElig] = useState<Record<number, "idle" | "checking" | "ok">>({});
  const [consents, setConsents] = useState(A.consents);
  const [pays, setPays] = useState(A.payments);
  const due = pays.filter((p) => p.status === "Due").reduce((a, p) => a + p.amount, 0);
  const cBadge = (s: string) => (s === "Signed" ? [C.tealSoft, C.teal] : s === "Pending" || s === "Sent" ? [C.amberSoft, C.amber] : [C.redSoft, C.red]);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {A.insurance.map((ins, k) => (
          <div key={ins.member} className="rounded-xl p-4 text-white" style={{ background: k === 0 ? `linear-gradient(135deg, ${C.nav}, #2B4DB8)` : `linear-gradient(135deg, #0E6B63, ${C.teal})` }}>
            <div className="flex items-center"><span className="text-[11px] font-bold uppercase tracking-wider opacity-80">{ins.tier}</span><ShieldCheck className="ml-auto h-4 w-4 opacity-80" /></div>
            <p className="mt-1 text-[16px] font-bold">{ins.payer}</p>
            <p className="text-[12.5px] opacity-85">{ins.plan}</p>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-[11.5px]">
              <div><dt className="opacity-70">Member ID</dt><dd className="font-semibold tabular-nums">{ins.member}</dd></div>
              <div><dt className="opacity-70">Group</dt><dd className="font-semibold">{ins.group}</dd></div>
              <div><dt className="opacity-70">Copay</dt><dd className="font-semibold">{ins.copay}</dd></div>
            </dl>
            <button type="button" disabled={elig[k] === "checking"} onClick={() => { setElig((e) => ({ ...e, [k]: "checking" })); window.setTimeout(() => setElig((e) => ({ ...e, [k]: "ok" })), 1100); }}
              className="mt-3 flex items-center gap-1.5 rounded-md bg-white/15 px-2.5 py-1 text-[12px] font-bold hover:bg-white/25">
              {elig[k] === "checking" ? <><RotateCcw className="h-3.5 w-3.5 animate-spin" />Checking eligibility…</> : elig[k] === "ok" ? <><CheckCircle2 className="h-3.5 w-3.5" />Eligible · checked today</> : "Check eligibility"}
            </button>
          </div>
        ))}
      </div>
      <Card title="Policies & consents" icon={FileText}>
        <table className="w-full text-left text-[13px]">
          <thead><tr style={{ color: C.dim }}><th className="pb-1.5 font-semibold">Document</th><th className="pb-1.5 font-semibold">Status</th><th className="pb-1.5 font-semibold">Date</th><th /></tr></thead>
          <tbody>
            {consents.map((c, i) => {
              const [bg, fg] = cBadge(c.status);
              return (
                <tr key={c.name} className="border-t" style={{ borderColor: C.line }}>
                  <td className="py-2 font-semibold">{c.name}</td>
                  <td><span className="rounded px-1.5 py-0.5 text-[11.5px] font-bold" style={{ background: bg, color: fg }}>{c.status}</span></td>
                  <td className="tabular-nums" style={{ color: C.muted }}>{fmtDate(c.date)}</td>
                  <td className="text-right">{c.status !== "Signed" ? <button type="button" onClick={() => { setConsents((x) => x.map((y, j) => (j === i ? { ...y, status: "Pending", date: TODAY } : y))); toast(`“${c.name}” sent for e-signature (sample)`); }} className="rounded-md border px-2 py-0.5 text-[12px] font-semibold" style={{ borderColor: C.line, color: C.blue }}>Send for e-signature</button> : null}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <Card title="Payment history" icon={CreditCard} action={due ? <span className="text-[12.5px] font-bold" style={{ color: C.red }}>Balance due ${due}</span> : <span className="text-[12.5px] font-bold" style={{ color: C.teal }}>No balance</span>}>
        <table className="w-full text-left text-[13px]">
          <thead><tr style={{ color: C.dim }}><th className="pb-1.5 font-semibold">Date</th><th className="pb-1.5 font-semibold">Item</th><th className="pb-1.5 font-semibold">Method</th><th className="pb-1.5 text-right font-semibold">Amount</th><th className="pb-1.5 pl-3 font-semibold">Status</th><th /></tr></thead>
          <tbody>
            {pays.map((p, i) => (
              <tr key={p.date + p.item} className="border-t" style={{ borderColor: C.line }}>
                <td className="py-2 tabular-nums">{fmtDate(p.date)}</td><td className="font-semibold">{p.item}</td><td style={{ color: C.muted }}>{p.method}</td>
                <td className="text-right tabular-nums">${p.amount.toFixed(2)}</td>
                <td className="pl-3"><span className="rounded px-1.5 py-0.5 text-[11.5px] font-bold" style={{ background: p.status === "Paid" ? C.tealSoft : p.status === "Due" ? C.redSoft : C.bg, color: p.status === "Paid" ? C.teal : p.status === "Due" ? C.red : C.muted }}>{p.status}</span></td>
                <td className="text-right">{p.status === "Due" ? <button type="button" onClick={() => { setPays((x) => x.map((y, j) => (j === i ? { ...y, status: "Paid", method: "Card on file" } : y))); toast("Copay collected (sample)"); }} className="rounded-md px-2 py-0.5 text-[12px] font-bold text-white" style={{ background: C.nav }}>Collect</button> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

/* ───────────── Referrals & care team ───────────── */

function Referrals({ A, toast }: { A: Admin; toast: (m: string) => void }) {
  const [refs, setRefs] = useState(A.referrals);
  const order = ["Sent", "Accepted", "Scheduled", "Completed"] as const;
  return (
    <div className="grid grid-cols-[1.4fr_1fr] gap-3">
      <Card title="Referrals" icon={Send}>
        <ul className="space-y-3">
          {refs.map((r, i) => {
            const at = order.indexOf(r.status);
            return (
              <li key={r.to} className="rounded-lg border p-3" style={{ borderColor: C.line }}>
                <div className="flex items-center"><p className="font-bold">{r.to}</p><span className="ml-auto text-[12px]" style={{ color: C.dim }}>{fmtDate(r.date)}</span></div>
                <p className="text-[12.5px]" style={{ color: C.muted }}>{r.reason}</p>
                <div className="mt-2 grid grid-cols-4 gap-1">
                  {order.map((o, k) => <div key={o}><div className="h-1.5 rounded-full transition-colors" style={{ background: k <= at ? C.teal : C.line }} /><p className="mt-0.5 text-[10.5px]" style={{ color: k <= at ? C.teal : C.dim }}>{o}</p></div>)}
                </div>
                {r.status === "Sent" ? <button type="button" onClick={() => { setRefs((x) => x.map((y, j) => (j === i ? { ...y, status: "Accepted" } : y))); toast("Reminder sent to the receiving clinic (sample)"); }} className="mt-2 rounded-md border px-2 py-0.5 text-[12px] font-semibold" style={{ borderColor: C.line, color: C.blue }}>Chase referral</button> : null}
              </li>
            );
          })}
        </ul>
      </Card>
      <div className="space-y-3">
        <Card title="Care team" icon={Users}>
          <ul className="space-y-2">{A.care.map((c) => <li key={c.role} className="flex justify-between text-[13px]"><span style={{ color: C.muted }}>{c.role}</span><b>{c.name}</b></li>)}</ul>
        </Card>
        <Card title="Pharmacy" icon={Pill}>
          <p className="font-bold">{A.pharmacy.name}</p>
          <p className="text-[12.5px]" style={{ color: C.muted }}>{A.pharmacy.address}</p>
          <p className="text-[12.5px]" style={{ color: C.muted }}>{A.pharmacy.phone}</p>
        </Card>
      </div>
    </div>
  );
}

/* ───────────── building blocks ───────────── */

function Card({ title, icon: I, action, children, className = "" }: { title: string; icon?: typeof FileText; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border ${className}`} style={{ borderColor: C.line, background: C.panel }}>
      <header className="flex items-center gap-2 border-b px-3.5 py-2" style={{ borderColor: C.line }}>
        {I ? <I className="h-4 w-4" style={{ color: C.muted }} /> : null}
        <h3 className="text-[12.5px] font-bold uppercase tracking-wide" style={{ color: C.muted }}>{title}</h3>
        <div className="ml-auto">{action}</div>
      </header>
      <div className="p-3.5">{children}</div>
    </section>
  );
}

function AiPanel({ P, L, set }: { P: Patient; L: Local; set: (fn: (l: Local) => Local) => void }) {
  const items = P.insights.filter((i) => !L.dismissed.includes(i.id));
  return (
    <section className="rounded-lg border-2 border-dashed" style={{ borderColor: "#B9A8F5", background: `repeating-linear-gradient(135deg, ${C.aiSoft}, ${C.aiSoft} 10px, #F7F4FF 10px, #F7F4FF 20px)` }} aria-label="AI-generated observations">
      <header className="flex flex-wrap items-center gap-2 border-b border-dashed px-3.5 py-2" style={{ borderColor: "#B9A8F5" }}>
        <Sparkles className="h-4 w-4" style={{ color: C.ai }} />
        <h3 className="text-[12.5px] font-bold uppercase tracking-wide" style={{ color: C.ai }}>AI observations</h3>
        <span className="rounded px-1.5 py-0.5 text-[11px] font-bold" style={{ background: C.ai, color: "#fff" }}>AI-generated · not medical advice · clinician review required</span>
      </header>
      <ul className="space-y-2 p-3.5">
        {items.map((i) => {
          const ok = L.reviewed.includes(i.id);
          return (
            <li key={i.id} className="rounded-md p-2.5" style={{ background: "rgba(255,255,255,0.85)" }}>
              <p className="text-[13.5px] font-semibold">{i.title}</p>
              <p className="text-[13px]" style={{ color: C.muted }}>{i.body}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px]">
                <span style={{ color: C.dim }}>Based on: {i.basis}</span>
                <button type="button" onClick={() => set((l) => ({ ...l, reviewed: ok ? l.reviewed.filter((x) => x !== i.id) : [...l.reviewed, i.id] }))} className="ml-auto flex items-center gap-1 rounded px-2 py-0.5 font-semibold" style={{ background: ok ? C.tealSoft : "#fff", color: ok ? C.teal : C.ai, border: `1px solid ${ok ? C.teal : "#C9BDF7"}` }}>
                  <CheckCircle2 className="h-3.5 w-3.5" /> {ok ? "Reviewed by clinician" : "Mark reviewed"}
                </button>
                <button type="button" onClick={() => set((l) => ({ ...l, dismissed: [...l.dismissed, i.id] }))} className="rounded px-2 py-0.5 font-semibold" style={{ color: C.dim }}>Not relevant</button>
              </div>
            </li>
          );
        })}
        {items.length === 0 ? <li className="text-[12.5px]" style={{ color: C.muted }}>All observations dismissed for this visit.</li> : null}
      </ul>
      <p className="px-3.5 pb-2.5 text-[11.5px]" style={{ color: C.ai }}>Observations summarise the recorded chart. They are not diagnoses and do not change the record.</p>
    </section>
  );
}

function Summary({ P, L, meds, set, go, audit }: { P: Patient; L: Local; meds: Med[]; set: (fn: (l: Local) => Local) => void; go: (t: Tab) => void; audit: string[] }) {
  const v = P.vitals[0];
  const next = P.appts.find((a) => a.status === "upcoming");
  return (
    <div className="grid grid-cols-[1.25fr_1fr] gap-3">
      <div className="space-y-3">
        <Card title="Active problems" icon={Stethoscope} action={<button type="button" onClick={() => go("problems")} className="text-[12px] font-semibold" style={{ color: C.blue }}>All problems →</button>}>
          <ul>
            {P.conditions.filter((c) => c.status !== "resolved").map((c) => (
              <li key={c.name} className="flex items-center gap-3 border-t py-1.5 first:border-t-0" style={{ borderColor: C.line }}><span className="font-semibold">{c.name}</span><span className="text-[12px]" style={{ color: C.dim }}>{c.code} · since {fmtDate(c.onset)}</span>
                <span className="ml-auto rounded px-1.5 py-0.5 text-[11px] font-bold capitalize" style={{ background: c.status === "active" ? C.blueSoft : C.amberSoft, color: c.status === "active" ? C.blue : C.amber }}>{c.status}</span></li>
            ))}
          </ul>
        </Card>
        <Card title="Current medications" icon={Pill} action={<button type="button" onClick={() => go("meds")} className="text-[12px] font-semibold" style={{ color: C.blue }}>Medications →</button>}>
          <ul className="space-y-1">
            {meds.filter((m) => m.status === "active").map((m) => <li key={m.name} className="flex gap-2"><span className="font-semibold">{m.name} {m.dose}</span><span style={{ color: C.muted }}>· {m.freq}</span></li>)}
          </ul>
        </Card>
        <AiPanel P={P} L={L} set={set} />
      </div>
      <div className="space-y-3">
        <Card title={`Latest vitals · ${fmtDate(v.date)}`} icon={HeartPulse}>
          <dl className="grid grid-cols-3 gap-3">
            {[["BP", v.bp, "mmHg"], ["Heart rate", String(v.hr), "bpm"], ["SpO₂", `${v.spo2}`, "%"], ["Temp", v.temp.toFixed(1), "°C"], ["Resp. rate", String(v.rr), "/min"], ["BMI", (P.weightKg / (P.heightCm / 100) ** 2).toFixed(1), "kg/m²"]].map(([k, val, u]) => (
              <div key={k}><dt className="text-[12px]" style={{ color: C.dim }}>{k}</dt><dd className="text-[18px] font-bold tabular-nums">{val} <span className="text-[11px] font-normal" style={{ color: C.dim }}>{u}</span></dd></div>
            ))}
          </dl>
        </Card>
        <Card title="Appointments & reminders" icon={Calendar}>
          {next ? <p className="rounded-md p-2 text-[13px]" style={{ background: C.blueSoft }}><b>{fmtDate(next.date)} {next.time}</b> · {next.type} with {next.with}</p> : null}
          <ul className="mt-2 space-y-1">
            {P.reminders.map((r) => <li key={r.t} className="flex items-center gap-2 text-[13px]"><span className="h-1.5 w-1.5 rounded-full" style={{ background: r.overdue ? C.red : C.teal }} />{r.t}<span className="ml-auto text-[12px] font-semibold" style={{ color: r.overdue ? C.red : C.dim }}>{r.due}</span></li>)}
          </ul>
        </Card>
        <Card title="Access log (this session)" icon={Lock}>
          <ul className="space-y-0.5 text-[12px]" style={{ color: C.muted }}>{audit.map((a, i) => <li key={i}>{a}</li>)}</ul>
          <p className="mt-1.5 text-[11.5px]" style={{ color: C.dim }}>Role-based access: attending clinicians see full records; reception sees demographics only.</p>
        </Card>
      </div>
    </div>
  );
}

function Timeline({ events }: { events: Event[] }) {
  const types = ["visit", "lab", "med", "symptom", "dx", "procedure", "note"] as const;
  const [on, setOn] = useState<Set<string>>(new Set(types));
  const label: Record<string, string> = { visit: "Visits", lab: "Results", med: "Medications", symptom: "Symptoms", dx: "Diagnoses", procedure: "Procedures", note: "Notes" };
  const color: Record<string, string> = { visit: C.blue, lab: C.teal, med: "#7C3AED", symptom: C.amber, dx: C.red, procedure: "#475569", note: C.ink };
  const list = [...events].sort((a, b) => b.date.localeCompare(a.date)).filter((e) => on.has(e.type));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {types.map((t) => (
          <button key={t} type="button" aria-pressed={on.has(t)} onClick={() => setOn((s) => { const n = new Set(s); if (n.has(t)) n.delete(t); else n.add(t); return n; })}
            className="rounded-full border px-2.5 py-1 text-[12px] font-semibold" style={{ borderColor: on.has(t) ? color[t] : C.line, color: on.has(t) ? color[t] : C.dim, background: C.panel }}>{label[t]}</button>
        ))}
      </div>
      <ol className="relative ml-2 border-l-2 pl-5" style={{ borderColor: C.line }}>
        {list.map((e, i) => (
          <li key={i} className="relative mb-3">
            <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 bg-white" style={{ borderColor: color[e.type] }} />
            <p className="text-[12px] font-semibold" style={{ color: C.dim }}>{fmtDate(e.date)} · <span style={{ color: color[e.type] }}>{label[e.type]}</span></p>
            <p className="font-semibold">{e.title}</p>
            <p className="text-[13px]" style={{ color: C.muted }}>{e.detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Symptoms({ P, symptoms, onAdd }: { P: Patient; symptoms: Symptom[]; onAdd: (s: Symptom) => void }) {
  const names = Array.from(new Set(symptoms.map((s) => s.name)));
  const [name, setName] = useState(names[0]);
  const [sev, setSev] = useState(3);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const dates = Array.from(new Set(symptoms.map((s) => s.date))).sort();
  const colors = [C.blue, C.amber, C.teal, "#7C3AED"];
  return (
    <div className="grid grid-cols-[1.4fr_1fr] gap-3">
      <div className="space-y-3">
        <Card title="Symptom severity over time (0–10)" icon={Activity}>
          <LineChart font={FONT} height={210} labels={dates.map(fmtDate)} min={0} max={10} yTicks={5} grid="#E6EBF1" axis={C.dim}
            series={names.map((n, i) => ({ name: n, color: colors[i % 4], data: dates.map((d) => { const hit = [...symptoms].reverse().find((s) => s.name === n && s.date <= d); return hit ? hit.sev : 0; }) }))} />
          <div className="mt-2 flex gap-3 text-[12px]">{names.map((n, i) => <span key={n} className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm" style={{ background: colors[i % 4] }} />{n}</span>)}</div>
        </Card>
        <Card title="Recorded entries" icon={ClipboardList}>
          <table className="w-full text-left text-[13px]">
            <thead><tr style={{ color: C.dim }}><th className="pb-1 font-semibold">Date</th><th className="pb-1 font-semibold">Symptom</th><th className="pb-1 font-semibold">Severity</th><th className="pb-1 font-semibold">Note</th><th className="pb-1 font-semibold">Source</th></tr></thead>
            <tbody>
              {[...symptoms].sort((a, b) => b.date.localeCompare(a.date)).map((s, i) => (
                <tr key={i} className="border-t" style={{ borderColor: C.line }}>
                  <td className="py-1.5 tabular-nums">{fmtDate(s.date)}</td><td className="font-semibold">{s.name}</td>
                  <td><span className="rounded px-1.5 py-0.5 text-[12px] font-bold tabular-nums" style={{ background: s.sev >= 7 ? C.redSoft : s.sev >= 4 ? C.amberSoft : C.tealSoft, color: s.sev >= 7 ? C.red : s.sev >= 4 ? C.amber : C.teal }}>{s.sev}/10</span></td>
                  <td style={{ color: C.muted }}>{s.note || "—"}</td><td className="text-[12px]" style={{ color: C.dim }}>{s.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
      <Card title="Record a symptom" icon={Plus} className="h-fit">
        <form onSubmit={(e) => { e.preventDefault(); onAdd({ date: TODAY, name, sev, note: note.trim(), by: "Dr. A. Rahman (today)" }); setNote(""); setSaved(true); window.setTimeout(() => setSaved(false), 2200); }} className="space-y-3">
          <label className="block text-[12.5px] font-semibold">Symptom
            <select value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-md border px-2 py-1.5 font-normal" style={{ borderColor: C.line }}>
              {names.map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <label className="block text-[12.5px] font-semibold">Severity: <span className="tabular-nums" style={{ color: C.blue }}>{sev}/10</span>
            <input type="range" min={0} max={10} value={sev} onChange={(e) => setSev(Number(e.target.value))} className="mt-1 w-full accent-[#0B5FFF]" aria-valuetext={`${sev} out of 10`} />
            <span className="flex justify-between text-[11px] font-normal" style={{ color: C.dim }}><span>None</span><span>Worst imaginable</span></span>
          </label>
          <label className="block text-[12.5px] font-semibold">Note (optional)
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={200} className="mt-1 w-full rounded-md border px-2 py-1.5 font-normal" style={{ borderColor: C.line }} placeholder="e.g. worse at night" />
          </label>
          <button type="submit" className="w-full rounded-md py-2 text-[13px] font-bold text-white" style={{ background: C.blue }}>Save to chart</button>
          {saved ? <p role="status" className="rounded-md p-2 text-[12.5px] font-semibold" style={{ background: C.tealSoft, color: C.teal }}>Saved — chart and timeline updated.</p> : null}
          <p className="text-[11.5px]" style={{ color: C.dim }}>Entries are attributed to you and time-stamped. Nothing here leaves this demo.</p>
        </form>
      </Card>
    </div>
  );
}

function Problems({ P }: { P: Patient }) {
  return (
    <div className="space-y-3">
      <Card title="Problem list" icon={Stethoscope}>
        <table className="w-full text-left text-[13px]">
          <thead><tr style={{ color: C.dim }}><th className="pb-1.5 font-semibold">Condition</th><th className="pb-1.5 font-semibold">Code</th><th className="pb-1.5 font-semibold">Onset</th><th className="pb-1.5 font-semibold">Status</th><th className="pb-1.5 font-semibold">Clinical note</th></tr></thead>
          <tbody>
            {P.conditions.map((c) => (
              <tr key={c.name} className="border-t" style={{ borderColor: C.line, opacity: c.status === "resolved" ? 0.65 : 1 }}>
                <td className="py-2 font-semibold">{c.name}</td><td className="font-mono text-[12px]">{c.code}</td><td>{fmtDate(c.onset)}</td>
                <td><span className="rounded px-1.5 py-0.5 text-[11.5px] font-bold capitalize" style={{ background: c.status === "active" ? C.blueSoft : c.status === "monitoring" ? C.amberSoft : "#EEF1F4", color: c.status === "active" ? C.blue : c.status === "monitoring" ? C.amber : C.muted }}>{c.status}</span></td>
                <td style={{ color: C.muted }}>{c.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card title="Allergies & intolerances" icon={ShieldAlert}>
        <table className="w-full text-left text-[13px]">
          <thead><tr style={{ color: C.dim }}><th className="pb-1.5 font-semibold">Agent</th><th className="pb-1.5 font-semibold">Type</th><th className="pb-1.5 font-semibold">Reaction</th><th className="pb-1.5 font-semibold">Severity</th><th className="pb-1.5 font-semibold">Recorded</th></tr></thead>
          <tbody>
            {P.allergies.map((a) => (
              <tr key={a.agent} className="border-t" style={{ borderColor: C.line }}>
                <td className="py-2 font-semibold">{a.agent}</td><td className="capitalize">{a.type}</td><td>{a.reaction}</td>
                <td><span className="rounded px-1.5 py-0.5 text-[11.5px] font-bold uppercase" style={{ background: a.sev === "severe" ? C.redSoft : a.sev === "moderate" ? C.amberSoft : "#EEF1F4", color: a.sev === "severe" ? C.red : a.sev === "moderate" ? C.amber : C.muted }}>{a.sev}</span></td>
                <td>{fmtDate(a.recorded)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function Meds({ P, meds, onAdd }: { P: Patient; meds: Med[]; onAdd: (m: Med) => void }) {
  const [open, setOpen] = useState(false);
  const [drug, setDrug] = useState(FORMULARY[0].name);
  const [ack, setAck] = useState(false);
  const f = FORMULARY.find((x) => x.name === drug)!;
  const conflict = f.cls ? P.allergies.find((a) => a.agent === f.cls) : undefined;
  const dup = meds.some((m) => m.name === drug && m.status === "active");
  const [filter, setFilter] = useState<"active" | "all">("active");
  const list = meds.filter((m) => filter === "all" || m.status === "active");
  return (
    <div className="space-y-3">
      <Card title="Medication list" icon={Pill} action={
        <div className="flex items-center gap-2">
          <select value={filter} onChange={(e) => setFilter(e.target.value as "active" | "all")} className="rounded border px-1.5 py-0.5 text-[12px]" style={{ borderColor: C.line }} aria-label="Filter medications"><option value="active">Active only</option><option value="all">Include stopped</option></select>
          <button type="button" onClick={() => { setOpen(true); setAck(false); }} className="flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-bold text-white" style={{ background: C.blue }}><Plus className="h-3.5 w-3.5" /> Prescribe</button>
        </div>}>
        <table className="w-full text-left text-[13px]">
          <thead><tr style={{ color: C.dim }}><th className="pb-1.5 font-semibold">Medication</th><th className="pb-1.5 font-semibold">Dose & frequency</th><th className="pb-1.5 font-semibold">Route</th><th className="pb-1.5 font-semibold">Indication</th><th className="pb-1.5 font-semibold">Since</th><th className="pb-1.5 font-semibold">Status</th></tr></thead>
          <tbody>
            {list.map((m) => (
              <tr key={m.name + m.start} className="border-t" style={{ borderColor: C.line, opacity: m.status === "stopped" ? 0.6 : 1 }}>
                <td className="py-2 font-semibold">{m.name}</td><td>{m.dose} · {m.freq}</td><td>{m.route}</td><td style={{ color: C.muted }}>{m.reason}</td><td className="tabular-nums">{fmtDate(m.start)}</td>
                <td><span className="rounded px-1.5 py-0.5 text-[11.5px] font-bold capitalize" style={{ background: m.status === "active" ? C.tealSoft : "#EEF1F4", color: m.status === "active" ? C.teal : C.muted }}>{m.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {open ? (
        <Card title="New prescription (demo)" icon={Plus} action={<button type="button" onClick={() => setOpen(false)} aria-label="Cancel"><X className="h-4 w-4" /></button>}>
          <div className="grid grid-cols-[1fr_1.2fr] gap-4">
            <div className="space-y-2">
              <label className="block text-[12.5px] font-semibold">Medication
                <select value={drug} onChange={(e) => { setDrug(e.target.value); setAck(false); }} className="mt-1 w-full rounded-md border px-2 py-1.5 font-normal" style={{ borderColor: C.line }}>
                  {FORMULARY.map((x) => <option key={x.name}>{x.name}</option>)}
                </select>
              </label>
              <p className="text-[13px]"><b>{f.dose}</b> · {f.freq}</p>
              <p className="text-[12px]" style={{ color: C.dim }}>{f.note}</p>
            </div>
            <div className="space-y-2">
              {conflict ? (
                <div role="alert" className="rounded-md border-2 p-3" style={{ borderColor: C.red, background: C.redSoft }}>
                  <p className="flex items-center gap-1.5 font-bold" style={{ color: C.red }}><AlertOctagon className="h-4 w-4" /> Allergy conflict — {conflict.sev}</p>
                  <p className="text-[13px]">{drug} conflicts with the recorded allergy to <b>{conflict.agent}</b> ({conflict.reaction}).</p>
                  {conflict.sev === "severe" ? <p className="mt-1 text-[12.5px] font-semibold" style={{ color: C.red }}>Hard stop: severe reactions can&rsquo;t be overridden here.</p> : (
                    <label className="mt-1.5 flex items-center gap-2 text-[12.5px]"><input type="checkbox" checked={ack} onChange={() => setAck((a) => !a)} className="accent-[#C21F32]" /> I&rsquo;ve reviewed this and want to continue (reason is logged)</label>
                  )}
                </div>
              ) : dup ? (
                <p className="rounded-md p-3 text-[13px] font-semibold" style={{ background: C.amberSoft, color: C.amber }}>Already on the active list.</p>
              ) : (
                <p className="rounded-md p-3 text-[13px] font-semibold" style={{ background: C.tealSoft, color: C.teal }}>No allergy or duplicate conflicts found in the recorded chart.</p>
              )}
              <button type="button" disabled={dup || (!!conflict && (conflict.sev === "severe" || !ack))}
                onClick={() => { onAdd({ name: f.name, dose: f.dose, freq: f.freq, route: "Oral", prescriber: "Dr. A. Rahman", start: TODAY, status: "active", reason: "Added in demo" }); setOpen(false); }}
                className="w-full rounded-md py-2 text-[13px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40" style={{ background: C.blue }}>Sign prescription</button>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}

function Labs({ P }: { P: Patient }) {
  const [sel, setSel] = useState(P.labs[0].test);
  const L = P.labs.find((l) => l.test === sel) ?? P.labs[0];
  const latest = (l: Lab) => l.history[l.history.length - 1];
  const lo = Math.min(L.lo, ...L.history.map((h) => h.v)), hi = Math.max(L.hi, ...L.history.map((h) => h.v));
  const pad = (hi - lo) * 0.2 || 1;
  return (
    <div className="grid grid-cols-[1fr_1.1fr] gap-3">
      <Card title="Most recent results" icon={FlaskConical}>
        <table className="w-full text-left text-[13px]">
          <thead><tr style={{ color: C.dim }}><th className="pb-1.5 font-semibold">Test</th><th className="pb-1.5 text-right font-semibold">Result</th><th className="pb-1.5 pl-2 font-semibold">Flag</th><th className="pb-1.5 font-semibold">Reference</th><th className="pb-1.5 font-semibold">Date</th></tr></thead>
          <tbody>
            {P.labs.map((l) => {
              const r = latest(l);
              const fl = flag(l, r.v);
              return (
                <tr key={l.test} onClick={() => setSel(l.test)} className="cursor-pointer border-t" style={{ borderColor: C.line, background: sel === l.test ? C.blueSoft : "transparent" }}>
                  <td className="py-2 pl-1 font-semibold">{l.test}<span className="block text-[11px] font-normal" style={{ color: C.dim }}>{l.panel}</span></td>
                  <td className="text-right font-bold tabular-nums" style={{ color: fl === "N" ? C.ink : C.red }}>{r.v} <span className="text-[11px] font-normal" style={{ color: C.dim }}>{l.unit}</span></td>
                  <td className="pl-2">{fl === "N" ? <span className="text-[12px]" style={{ color: C.dim }}>—</span> : <span className="rounded px-1.5 py-0.5 text-[11.5px] font-bold" style={{ background: C.redSoft, color: C.red }} aria-label={fl === "H" ? "High" : "Low"}>{fl}</span>}</td>
                  <td className="tabular-nums" style={{ color: C.muted }}>{l.lo}–{l.hi}</td><td className="tabular-nums" style={{ color: C.dim }}>{fmtDate(r.date)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-2 text-[11.5px]" style={{ color: C.dim }}>H = above reference range, L = below. Select a row to see its trend.</p>
      </Card>
      <Card title={`${L.test} · trend`} icon={Activity}>
        <LineChart font={FONT} height={220} labels={L.history.map((h) => fmtDate(h.date))} min={Math.max(0, lo - pad)} max={hi + pad} grid="#E6EBF1" axis={C.dim}
          yFmt={(v) => (Math.abs(v) < 10 ? v.toFixed(1) : String(Math.round(v)))}
          thresholds={[{ value: L.hi, label: `upper ${L.hi}`, color: C.red }, ...(L.lo > 0 ? [{ value: L.lo, label: `lower ${L.lo}`, color: C.amber }] : [])]}
          series={[{ name: L.test, data: L.history.map((h) => h.v), color: C.blue, fill: true }]} />
        <ul className="mt-3 grid grid-cols-2 gap-2 text-[12.5px]">
          {L.history.map((h) => { const fl = flag(L, h.v); return (
            <li key={h.date} className="flex justify-between rounded-md px-2 py-1" style={{ background: C.bg }}><span style={{ color: C.muted }}>{fmtDate(h.date)}</span><b className="tabular-nums" style={{ color: fl === "N" ? C.ink : C.red }}>{h.v} {fl !== "N" ? fl : ""}</b></li>
          ); })}
        </ul>
      </Card>
    </div>
  );
}

function Notes({ P, L }: { P: Patient; L: Local }) {
  const n = P.note;
  return (
    <div className="grid grid-cols-[1.3fr_1fr] gap-3">
      <div className="space-y-3">
        {L.signed ? (
          <Card title={`Consultation note · today · signed`} icon={FileText}>
            <p className="text-[13px]"><b>Assessment & plan:</b> {L.signed.plan}</p>
            <p className="mt-2 text-[12px]" style={{ color: C.teal }}>Signed by Dr. Aisha Rahman · {fmtDate(L.signed.at)} · locked (amendments are versioned)</p>
          </Card>
        ) : null}
        <Card title={`Last consultation note · ${fmtDate(n.date)}`} icon={FileText}>
          <dl className="space-y-2.5 text-[13.5px] leading-relaxed">
            {([["S", "Subjective", n.s], ["O", "Objective", n.o], ["A", "Assessment", n.a], ["P", "Plan", n.p]] as const).map(([k, l, t]) => (
              <div key={k} className="grid grid-cols-[26px_1fr] gap-2"><dt className="grid h-6 w-6 place-items-center rounded text-[12px] font-bold text-white" style={{ background: C.banner }} title={l}>{k}</dt><dd><span className="text-[11.5px] font-bold uppercase tracking-wide" style={{ color: C.dim }}>{l}</span><br />{t}</dd></div>
            ))}
          </dl>
          <p className="mt-3 text-[12px]" style={{ color: C.dim }}>Signed by {n.author} · recorded clinical information</p>
        </Card>
      </div>
      <div className="space-y-3">
        <Card title="Care plan goals" icon={ClipboardList}>
          <ul className="space-y-3">
            {P.plan.map((g) => (
              <li key={g.goal}>
                <div className="flex justify-between text-[13px]"><span className="font-semibold">{g.goal}</span><span className="text-[12px]" style={{ color: g.due === "Overdue" ? C.red : C.dim }}>{g.due}</span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full" style={{ background: "#E6EBF1" }}><div className="h-full rounded-full" style={{ width: `${g.progress * 100}%`, background: g.progress >= 1 ? C.teal : C.blue }} /></div>
                <p className="mt-0.5 text-[11.5px]" style={{ color: C.dim }}>Target {g.target}</p>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Follow-up reminders" icon={Calendar}>
          <ul className="space-y-1.5 text-[13px]">{P.reminders.map((r) => <li key={r.t} className="flex gap-2"><span className="font-semibold" style={{ color: r.overdue ? C.red : C.ink }}>{r.t}</span><span className="ml-auto text-[12px]" style={{ color: r.overdue ? C.red : C.dim }}>{r.due}</span></li>)}</ul>
        </Card>
      </div>
    </div>
  );
}

/* ───────────── guided consultation ───────────── */

function Consultation({ P, L, go, onClose, onSign }: { P: Patient; L: Local; go: (t: Tab) => void; onClose: () => void; onSign: (plan: string) => void }) {
  const steps: { t: string; d: string; tab: Tab }[] = useMemo(() => [
    { t: "Confirm identity & allergies", d: `Two identifiers checked. ${P.allergies.length} allergies on record.`, tab: "summary" },
    { t: "Review interval history", d: "Symptoms recorded since the last visit.", tab: "symptoms" },
    { t: "Review results", d: `${P.labs.filter((l) => flag(l, l.history[l.history.length - 1].v) !== "N").length} flagged at the latest draw.`, tab: "labs" },
    { t: "Reconcile medications", d: `${P.meds.filter((m) => m.status === "active").length + L.meds.length} active medications.`, tab: "meds" },
    { t: "Review care plan & reminders", d: `${P.reminders.filter((r) => r.overdue).length} overdue item(s).`, tab: "notes" },
  ], [P, L.meds.length]);
  const [done, setDone] = useState<boolean[]>(steps.map(() => false));
  const [plan, setPlan] = useState("");
  const all = done.every(Boolean);
  const aiReviewed = P.insights.every((i) => L.reviewed.includes(i.id) || L.dismissed.includes(i.id));
  return (
    <aside className="w-[300px] shrink-0 overflow-y-auto border-l p-4" style={{ borderColor: C.line, background: C.panel }} aria-label="Consultation review">
      <div className="flex items-start justify-between">
        <div><p className="text-[11.5px] font-bold uppercase tracking-wide" style={{ color: C.teal }}>Consultation review</p><p className="text-[15px] font-bold">{P.first} {P.last}</p></div>
        <button type="button" onClick={onClose} aria-label="Close consultation"><X className="h-4 w-4" /></button>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: "#E6EBF1" }}><div className="h-full rounded-full transition-all" style={{ width: `${(done.filter(Boolean).length / steps.length) * 100}%`, background: C.teal }} /></div>
      {L.signed ? (
        <p className="mt-4 rounded-md p-3 text-[13px] font-semibold" style={{ background: C.tealSoft, color: C.teal }}>Signed today. The note is on the Notes tab and in the timeline.</p>
      ) : (
        <>
          <ol className="mt-3 space-y-2">
            {steps.map((s, i) => (
              <li key={s.t} className="rounded-md border p-2.5" style={{ borderColor: done[i] ? C.teal : C.line, background: done[i] ? C.tealSoft : C.panel }}>
                <label className="flex cursor-pointer items-start gap-2">
                  <input type="checkbox" checked={done[i]} onChange={() => setDone((d) => d.map((x, j) => (j === i ? !x : x)))} className="mt-0.5 h-4 w-4 accent-[#0E8C7F]" />
                  <span className="min-w-0"><span className="block text-[13px] font-semibold">{i + 1}. {s.t}</span><span className="block text-[12px]" style={{ color: C.muted }}>{s.d}</span></span>
                </label>
                <button type="button" onClick={() => go(s.tab)} className="ml-6 mt-1 flex items-center text-[12px] font-semibold" style={{ color: C.blue }}>Open {TABS.find((t) => t.id === s.tab)!.label} <ChevronRight className="h-3 w-3" /></button>
              </li>
            ))}
          </ol>
          <p className="mt-3 flex items-center gap-1.5 text-[12px]" style={{ color: aiReviewed ? C.teal : C.ai }}><Sparkles className="h-3.5 w-3.5" /> {aiReviewed ? "AI observations reviewed" : "AI observations not yet reviewed (optional)"}</p>
          <label className="mt-3 block text-[12.5px] font-semibold">Assessment & plan (clinician&rsquo;s own words)
            <textarea value={plan} onChange={(e) => setPlan(e.target.value)} rows={4} className="mt-1 w-full rounded-md border px-2 py-1.5 text-[13px] font-normal" style={{ borderColor: C.line }} placeholder="Write the assessment and plan…" />
          </label>
          <button type="button" disabled={!all || plan.trim().length < 10} onClick={() => onSign(plan.trim())} className="mt-2 w-full rounded-md py-2 text-[13px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-40" style={{ background: C.teal }}>Sign note</button>
          <p className="mt-1.5 text-[11.5px]" style={{ color: C.dim }}>{!all ? "Complete every review step to sign." : plan.trim().length < 10 ? "Add an assessment and plan to sign." : "Ready to sign."}</p>
        </>
      )}
    </aside>
  );
}


/* ───────────── Other modules ───────────── */

type NewPatient = { mrn: string; first: string; last: string; dob: string; phone: string; payer: string };

function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-40 flex justify-end bg-black/30" onClick={onClose}>
      <div className="mer-in h-full w-[360px] overflow-y-auto p-5 shadow-2xl" style={{ background: C.panel }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="mb-4 flex items-center justify-between"><p className="text-[16px] font-bold">{title}</p><button type="button" onClick={onClose} aria-label="Close"><X className="h-4 w-4" /></button></div>
        {children}
        <p className="mt-4 text-[11.5px]" style={{ color: C.dim }}>Demo only — please don&rsquo;t enter real patient details.</p>
      </div>
    </div>
  );
}

function NewPatientForm({ onSave }: { onSave: (p: NewPatient) => void }) {
  const [f, setF] = useState({ first: "", last: "", dob: "1990-01-01", phone: "", payer: "Northbridge Health Plan" });
  const ok = f.first.trim() && f.last.trim() && f.phone.replace(/\D/g, "").length >= 10;
  const st = { borderColor: C.line, color: C.ink };
  return (
    <div className="space-y-3">
      <Field label="First name" req><input value={f.first} onChange={(e) => setF({ ...f, first: e.target.value })} className={inputCls} style={st} placeholder="e.g. Jordan" /></Field>
      <Field label="Last name" req><input value={f.last} onChange={(e) => setF({ ...f, last: e.target.value })} className={inputCls} style={st} placeholder="e.g. Rivers" /></Field>
      <Field label="Date of birth"><input type="date" value={f.dob} onChange={(e) => setF({ ...f, dob: e.target.value })} className={inputCls} style={st} /></Field>
      <Field label="Phone" req><input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} className={inputCls} style={st} placeholder="(555) 010-0000" /></Field>
      <Field label="Insurance"><select value={f.payer} onChange={(e) => setF({ ...f, payer: e.target.value })} className={inputCls} style={st}><option>Northbridge Health Plan</option><option>Cobalt Mutual</option><option>Self-pay</option></select></Field>
      <button type="button" disabled={!ok} onClick={() => onSave({ ...f, mrn: `MRN-${String(Math.floor(1000 + Math.random() * 8999))}-${String(Math.floor(1000 + Math.random() * 8999))}` })} className="w-full rounded-md py-2 text-[13px] font-bold text-white disabled:opacity-40" style={{ background: C.nav }}>Register patient</button>
    </div>
  );
}

function BookVisitForm({ rows, registered, onSave }: { rows: Appt[]; registered: NewPatient[]; onSave: (a: Appt) => void }) {
  const people = [...PATIENTS.map((p) => ({ who: `${p.first} ${p.last}`, pid: p.id as string | undefined })), ...registered.map((r) => ({ who: `${r.first} ${r.last}`, pid: undefined }))];
  const clinicians = Array.from(new Set(SCHEDULE.map((a) => a.clinician)));
  const [who, setWho] = useState(people[0].who);
  const [doc, setDoc] = useState(clinicians[0]);
  const [type, setType] = useState("Follow-up");
  const slots = ["12:00", "12:30", "13:00", "13:30"].filter((t) => !rows.some((r) => r.clinician === doc && toMin(r.start) <= toMin(t) && toMin(t) < toMin(r.start) + r.mins));
  const [time, setTime] = useState("");
  const slot = slots.includes(time) ? time : slots[0] ?? "";
  const st = { borderColor: C.line, color: C.ink };
  return (
    <div className="space-y-3">
      <Field label="Patient"><select value={who} onChange={(e) => setWho(e.target.value)} className={inputCls} style={st}>{people.map((p) => <option key={p.who}>{p.who}</option>)}</select></Field>
      <Field label="Clinician"><select value={doc} onChange={(e) => setDoc(e.target.value)} className={inputCls} style={st}>{clinicians.map((c) => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Visit type"><select value={type} onChange={(e) => setType(e.target.value)} className={inputCls} style={st}>{["Follow-up", "New patient", "Telehealth", "Review"].map((t) => <option key={t}>{t}</option>)}</select></Field>
      <div>
        <p className="text-[12px] font-semibold" style={{ color: C.muted }}>Free slots today</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {slots.length ? slots.map((t) => <button key={t} type="button" onClick={() => setTime(t)} className="rounded-md border px-2.5 py-1 text-[12.5px] font-semibold tabular-nums" style={{ borderColor: slot === t ? C.nav : C.line, background: slot === t ? C.nav : C.panel, color: slot === t ? "#fff" : C.ink }}>{t}</button>)
            : <span className="text-[12px]" style={{ color: C.red }}>No free slots after 12:00 — pick another clinician.</span>}
        </div>
      </div>
      <button type="button" disabled={!slot} onClick={() => onSave({ id: `n${Date.now()}`, clinician: doc, start: slot, mins: 30, who, pid: people.find((p) => p.who === who)?.pid, type, status: "Booked" })} className="w-full rounded-md py-2 text-[13px] font-bold text-white disabled:opacity-40" style={{ background: C.nav }}>Book visit</button>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} aria-pressed={on} className="rounded-full border px-2.5 py-1 text-[12px] font-semibold" style={{ borderColor: on ? C.nav : C.line, background: on ? C.nav : C.panel, color: on ? "#fff" : C.muted }}>{children}</button>;
}
function Badge2({ tone, children }: { tone: "ok" | "warn" | "bad" | "info" | "mute"; children: React.ReactNode }) {
  const [bg, fg] = tone === "ok" ? [C.tealSoft, C.teal] : tone === "warn" ? [C.amberSoft, C.amber] : tone === "bad" ? [C.redSoft, C.red] : tone === "info" ? [C.blueSoft, C.blue] : ["#EEF1F4", C.muted];
  return <span className="whitespace-nowrap rounded px-1.5 py-0.5 text-[11.5px] font-bold" style={{ background: bg, color: fg }}>{children}</span>;
}
const pname = (pid: string) => { const p = PATIENTS.find((x) => x.id === pid)!; return `${p.first} ${p.last}`; };
const money = (n: number) => `$${n.toLocaleString()}`;

function Modules({ mod, registered, audit, onOpen, toast, log }: { mod: string; registered: NewPatient[]; audit: string[]; onOpen: (id: string, section?: Tab) => void; toast: (m: string) => void; log: (m: string) => void }) {
  if (mod === "Patients") return <PatientsDir registered={registered} onOpen={onOpen} />;
  if (mod === "Orders") return <Orders onOpen={onOpen} toast={toast} log={log} />;
  if (mod === "Billing") return <Billing onOpen={onOpen} toast={toast} />;
  if (mod === "Messaging") return <Messaging onOpen={onOpen} toast={toast} />;
  if (mod === "Reports") return <Reports />;
  return <AdminView audit={audit} toast={toast} log={log} />;
}

function ModHead({ title, sub, children }: { title: string; sub: string; children?: React.ReactNode }) {
  return <div className="mb-3 flex flex-wrap items-end gap-3"><div><p className="text-[18px] font-bold">{title}</p><p className="text-[12px]" style={{ color: C.dim }}>{sub}</p></div><div className="ml-auto flex flex-wrap gap-1.5">{children}</div></div>;
}

function PatientsDir({ registered, onOpen }: { registered: NewPatient[]; onOpen: (id: string) => void }) {
  const [q, setQ] = useState("");
  const rows = [
    ...registered.map((r) => ({ id: r.mrn, chart: false, name: `${r.last}, ${r.first}`, mrn: r.mrn, dob: r.dob, pcp: "Unassigned", payer: r.payer, last: "New", flags: [] as string[] })),
    ...PATIENTS.map((p) => ({ id: p.id, chart: true, name: `${p.last}, ${p.first}`, mrn: p.mrn, dob: p.dob, pcp: p.pcp, payer: ADMIN[p.id].insurance[0].payer, last: fmtDate(p.appts.find((a) => a.status === "completed")?.date ?? p.dob), flags: p.allergies.filter((a) => a.sev === "severe").map((a) => a.agent) })),
  ].filter((r) => (r.name + r.mrn + r.pcp).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <ModHead title="Patient directory" sub={`${PATIENTS.length + registered.length} fictional patients · click a row to open the chart`}>
        <label className="flex items-center gap-2 rounded-md border px-2.5 py-1.5" style={{ borderColor: C.line, background: C.panel }}><Search className="h-3.5 w-3.5" style={{ color: C.dim }} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, MRN or clinician" aria-label="Search directory" className="w-48 bg-transparent text-[12.5px] outline-none" /></label>
      </ModHead>
      <div className="overflow-hidden rounded-lg border" style={{ borderColor: C.line, background: C.panel }}>
        <table className="w-full text-left text-[13px]">
          <thead><tr style={{ background: C.bg, color: C.dim }}>{["Patient", "MRN", "DOB", "Primary clinician", "Insurance", "Last visit", "Alerts"].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} onClick={() => r.chart && onOpen(r.id)} className={`border-t ${r.chart ? "cursor-pointer hover:bg-[#F3F5F9]" : ""}`} style={{ borderColor: C.line }}>
                <td className="px-3 py-2.5 font-bold" style={{ color: r.chart ? C.blue : C.ink }}>{r.name}{!r.chart ? <span className="ml-1.5"><Badge2 tone="info">New</Badge2></span> : null}</td>
                <td className="px-3 tabular-nums" style={{ color: C.muted }}>{`MRN-••••-${r.mrn.slice(-4)}`}</td>
                <td className="px-3 tabular-nums">{fmtDate(r.dob)}</td><td className="px-3">{r.pcp}</td><td className="px-3" style={{ color: C.muted }}>{r.payer}</td><td className="px-3">{r.last}</td>
                <td className="px-3">{r.flags.length ? r.flags.map((f) => <Badge2 key={f} tone="bad">⚠ {f}</Badge2>) : <span style={{ color: C.dim }}>—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Orders({ onOpen, toast, log }: { onOpen: (id: string, section?: Tab) => void; toast: (m: string) => void; log: (m: string) => void }) {
  const [rows, setRows] = useState(ORDERS);
  const [f, setF] = useState("All");
  const pending = rows.filter((r) => r.status === "Pending signature").length;
  const list = rows.filter((r) => f === "All" || r.status === f || r.type === f);
  return (
    <div>
      <ModHead title="Orders" sub={`${pending} awaiting your signature`}>
        {["All", "Pending signature", "Sent", "Resulted", "Lab", "Imaging", "Referral"].map((x) => <Chip key={x} on={f === x} onClick={() => setF(x)}>{x}</Chip>)}
        {pending ? <button type="button" onClick={() => { setRows((r) => r.map((o) => (o.status === "Pending signature" ? { ...o, status: "Sent" } : o))); log(`${pending} orders signed`); toast(`${pending} orders signed and sent`); }} className="rounded-md px-3 py-1 text-[12.5px] font-bold text-white" style={{ background: C.nav }}>Sign all ({pending})</button> : null}
      </ModHead>
      <div className="space-y-2">
        {list.map((o) => (
          <div key={o.id} className="flex items-center gap-3 rounded-lg border p-3" style={{ borderColor: C.line, background: C.panel }}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: o.type === "Lab" ? C.tealSoft : o.type === "Imaging" ? C.blueSoft : C.amberSoft, color: o.type === "Lab" ? C.teal : o.type === "Imaging" ? C.blue : C.amber }}>{o.type === "Lab" ? <FlaskConical className="h-4 w-4" /> : o.type === "Imaging" ? <Eye className="h-4 w-4" /> : <Send className="h-4 w-4" />}</span>
            <div className="min-w-0 flex-1">
              <p className="font-bold">{o.test}</p>
              <p className="text-[12px]" style={{ color: C.muted }}><button type="button" onClick={() => onOpen(o.pid)} className="font-semibold" style={{ color: C.blue }}>{pname(o.pid)}</button> · {o.type} · {o.by} · {fmtDate(o.date)}</p>
            </div>
            <Badge2 tone={o.status === "Resulted" ? "ok" : o.status === "Sent" ? "info" : "warn"}>{o.status}</Badge2>
            {o.status === "Pending signature" ? <button type="button" onClick={() => { setRows((r) => r.map((x) => (x.id === o.id ? { ...x, status: "Sent" } : x))); log(`Order signed: ${o.test}`); toast("Order signed and sent"); }} className="rounded-md px-2.5 py-1 text-[12px] font-bold text-white" style={{ background: C.nav }}>Sign</button>
              : o.status === "Resulted" && o.type === "Lab" ? <button type="button" onClick={() => onOpen(o.pid, "labs")} className="rounded-md border px-2.5 py-1 text-[12px] font-bold" style={{ borderColor: C.line, color: C.blue }}>View results</button> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function Billing({ onOpen, toast }: { onOpen: (id: string, section?: Tab) => void; toast: (m: string) => void }) {
  const [rows, setRows] = useState(CLAIMS);
  const [sel, setSel] = useState<string | null>("CLM-10533");
  const sum = (st: string) => rows.filter((r) => st === "all" || r.status === st).reduce((a, r) => a + r.amount, 0);
  const c = rows.find((r) => r.id === sel);
  const tone = (s: string) => (s === "Paid" ? "ok" : s === "Denied" ? "bad" : s === "Draft" ? "mute" : "info") as "ok" | "bad" | "mute" | "info";
  return (
    <div className="grid grid-cols-[1.5fr_1fr] gap-3">
      <div>
        <ModHead title="Billing & claims" sub="December 2026 · fictional claims" />
        <div className="mb-3 grid grid-cols-4 gap-2">
          {[["Billed", sum("all"), C.ink], ["Paid", sum("Paid"), C.teal], ["In review", sum("Submitted"), C.blue], ["Denied", sum("Denied"), C.red]].map(([k, v, col]) => (
            <div key={k as string} className="rounded-lg border p-3" style={{ borderColor: C.line, background: C.panel }}><p className="text-[11.5px]" style={{ color: C.dim }}>{k as string}</p><p className="text-[20px] font-bold tabular-nums" style={{ color: col as string }}>{money(v as number)}</p></div>
          ))}
        </div>
        <div className="overflow-hidden rounded-lg border" style={{ borderColor: C.line, background: C.panel }}>
          <table className="w-full text-left text-[13px]">
            <thead><tr style={{ background: C.bg, color: C.dim }}>{["Claim", "Patient", "Service", "Amount", "Status"].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} onClick={() => setSel(r.id)} className="cursor-pointer border-t" style={{ borderColor: C.line, background: sel === r.id ? C.blueSoft : "transparent" }}>
                  <td className="px-3 py-2.5 font-mono text-[12px]">{r.id}</td><td className="px-3 font-semibold">{pname(r.pid)}</td><td className="px-3" style={{ color: C.muted }}>{r.code} · {r.desc}</td>
                  <td className="px-3 tabular-nums">{money(r.amount)}</td><td className="px-3"><Badge2 tone={tone(r.status)}>{r.status}</Badge2></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {c ? (
        <Card title={`Claim ${c.id}`} icon={CreditCard} className="h-fit">
          <dl className="space-y-1.5 text-[13px]">
            {[["Patient", pname(c.pid)], ["Date of service", fmtDate(c.date)], ["Code", `${c.code} · ${c.desc}`], ["Payer", c.payer], ["Amount", money(c.amount)]].map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt style={{ color: C.dim }}>{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}
            <div className="flex justify-between"><dt style={{ color: C.dim }}>Status</dt><dd><Badge2 tone={tone(c.status)}>{c.status}</Badge2></dd></div>
          </dl>
          {c.note && c.status === "Denied" ? <p className="mt-3 rounded-md p-2 text-[12.5px]" style={{ background: C.redSoft, color: C.red }}>Denial reason: {c.note}</p> : null}
          <div className="mt-3 flex gap-2">
            {c.status === "Denied" ? <button type="button" onClick={() => { setRows((r) => r.map((x) => (x.id === c.id ? { ...x, status: "Submitted", note: undefined } : x))); toast("Corrected and resubmitted (sample)"); }} className="rounded-md px-3 py-1.5 text-[12.5px] font-bold text-white" style={{ background: C.nav }}>Fix & resubmit</button> : null}
            {c.status === "Draft" ? <button type="button" onClick={() => { setRows((r) => r.map((x) => (x.id === c.id ? { ...x, status: "Submitted" } : x))); toast("Claim submitted to payer (sample)"); }} className="rounded-md px-3 py-1.5 text-[12.5px] font-bold text-white" style={{ background: C.nav }}>Submit claim</button> : null}
            <button type="button" onClick={() => onOpen(c.pid, "insurance")} className="rounded-md border px-3 py-1.5 text-[12.5px] font-bold" style={{ borderColor: C.line, color: C.blue }}>Patient insurance</button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}

function Messaging({ onOpen, toast }: { onOpen: (id: string, section?: Tab) => void; toast: (m: string) => void }) {
  const [threads, setThreads] = useState(THREADS);
  const [sel, setSel] = useState(THREADS[0].id);
  const [draft, setDraft] = useState("");
  const t = threads.find((x) => x.id === sel)!;
  const pick = (id: string) => { setSel(id); setThreads((x) => x.map((y) => (y.id === id ? { ...y, unread: false } : y))); };
  return (
    <div className="grid h-full min-h-[420px] grid-cols-[300px_1fr] overflow-hidden rounded-lg border" style={{ borderColor: C.line, background: C.panel }}>
      <ul className="overflow-y-auto border-r" style={{ borderColor: C.line }}>
        {threads.map((x) => (
          <li key={x.id}>
            <button type="button" onClick={() => pick(x.id)} className="w-full border-b px-3 py-2.5 text-left" style={{ borderColor: C.line, background: x.id === sel ? C.blueSoft : "transparent" }}>
              <div className="flex items-center gap-2"><span className={`text-[13px] ${x.unread ? "font-bold" : "font-semibold"}`}>{x.from}</span>{x.unread ? <span className="h-2 w-2 rounded-full" style={{ background: C.blue }} /> : null}<span className="ml-auto text-[11px]" style={{ color: C.dim }}>{x.time}</span></div>
              <p className="truncate text-[12.5px]" style={{ color: x.unread ? C.ink : C.muted }}>{x.subject}</p>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex min-h-0 flex-col">
        <div className="flex items-center gap-2 border-b px-4 py-2.5" style={{ borderColor: C.line }}>
          <div><p className="font-bold">{t.subject}</p><p className="text-[12px]" style={{ color: C.dim }}>{t.from}</p></div>
          {t.pid ? <button type="button" onClick={() => onOpen(t.pid!)} className="ml-auto rounded-md border px-2.5 py-1 text-[12px] font-bold" style={{ borderColor: C.line, color: C.blue }}>Open chart</button> : null}
        </div>
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
          {t.msgs.map((m, i) => {
            const mine = m.by === "Dr. A. Rahman";
            return <div key={i} className={`max-w-[75%] rounded-xl px-3 py-2 text-[13px] ${mine ? "ml-auto text-white" : ""}`} style={{ background: mine ? C.nav : C.bg }}><p>{m.text}</p><p className="mt-0.5 text-[10.5px] opacity-70">{m.by} · {m.time}</p></div>;
          })}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); if (!draft.trim()) return; setThreads((x) => x.map((y) => (y.id === sel ? { ...y, msgs: [...y.msgs, { by: "Dr. A. Rahman", text: draft.trim(), time: "Now" }] } : y))); setDraft(""); toast("Reply sent (sample)"); }} className="flex gap-2 border-t p-3" style={{ borderColor: C.line }}>
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a reply…" aria-label="Reply" className={inputCls} style={{ borderColor: C.line, color: C.ink }} />
          <button type="submit" className="rounded-md px-3 text-[12.5px] font-bold text-white" style={{ background: C.nav }}>Send</button>
        </form>
      </div>
    </div>
  );
}

function Reports() {
  const [range, setRange] = useState<"week" | "month">("week");
  const days = range === "week" ? ["Mon", "Tue", "Wed", "Thu", "Fri"] : ["W1", "W2", "W3", "W4"];
  const visits = range === "week" ? [38, 44, 41, 47, 35] : [196, 214, 205, 221];
  const max = Math.max(...visits);
  return (
    <div>
      <ModHead title="Clinic reports" sub="Aggregate, de-identified figures">
        <Chip on={range === "week"} onClick={() => setRange("week")}>This week</Chip><Chip on={range === "month"} onClick={() => setRange("month")}>This month</Chip>
      </ModHead>
      <div className="mb-3 grid grid-cols-4 gap-2">
        {[["Visits", visits.reduce((a, b) => a + b, 0).toLocaleString(), C.ink], ["No-show rate", range === "week" ? "6.8%" : "7.4%", C.amber], ["Median wait", range === "week" ? "14 min" : "16 min", C.teal], ["Notes signed same day", range === "week" ? "92%" : "89%", C.blue]].map(([k, v, col]) => (
          <div key={k} className="rounded-lg border p-3" style={{ borderColor: C.line, background: C.panel }}><p className="text-[11.5px]" style={{ color: C.dim }}>{k}</p><p className="text-[20px] font-bold" style={{ color: col }}>{v}</p></div>
        ))}
      </div>
      <div className="grid grid-cols-[1.4fr_1fr] gap-3">
        <Card title="Visits" icon={Activity}>
          <div className="flex h-40 items-end gap-3">
            {visits.map((v, i) => (
              <div key={days[i]} className="flex h-full flex-1 flex-col items-center gap-1">
                <span className="text-[11px] font-semibold tabular-nums" style={{ color: C.muted }}>{v}</span>
                <div className="flex w-full flex-1 items-end"><div className="w-full rounded-t-md transition-all duration-700" style={{ height: `${(v / max) * 100}%`, background: C.nav }} /></div>
                <span className="text-[11px]" style={{ color: C.dim }}>{days[i]}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Top problems seen" icon={Stethoscope}>
          {[["Hypertension", 31], ["Type 2 diabetes", 24], ["Asthma", 15], ["Hypothyroidism", 9], ["Back pain", 8]].map(([k, v]) => (
            <div key={k as string} className="mb-2"><div className="flex justify-between text-[12.5px]"><span className="font-semibold">{k}</span><span style={{ color: C.muted }}>{v}%</span></div><div className="mt-1 h-2 rounded-full" style={{ background: C.bg }}><div className="h-full rounded-full" style={{ width: `${(v as number) * 3}%`, background: C.teal }} /></div></div>
          ))}
        </Card>
      </div>
    </div>
  );
}

const PERMS = ["View charts", "Edit notes", "Prescribe", "Billing", "Admin"] as const;
const ROLE_DEFAULTS: Record<string, boolean[]> = { Physician: [true, true, true, false, false], Nurse: [true, true, false, false, false], "Front desk": [false, false, false, true, false], Billing: [false, false, false, true, false] };

function AdminView({ audit, toast, log }: { audit: string[]; toast: (m: string) => void; log: (m: string) => void }) {
  const [perm, setPerm] = useState(ROLE_DEFAULTS);
  const [staff, setStaff] = useState(STAFF);
  return (
    <div className="grid grid-cols-[1.3fr_1fr] gap-3">
      <div className="space-y-3">
        <ModHead title="Administration" sub="Users, roles and access — every change is logged" />
        <Card title="Users" icon={Users}>
          <table className="w-full text-left text-[13px]">
            <thead><tr style={{ color: C.dim }}>{["Name", "Role", "MFA", "Last active", ""].map((h) => <th key={h} className="pb-1.5 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {staff.map((u) => (
                <tr key={u.name} className="border-t" style={{ borderColor: C.line }}>
                  <td className="py-2 font-semibold">{u.name}</td><td>{u.role}</td>
                  <td>{u.mfa ? <Badge2 tone="ok">On</Badge2> : <Badge2 tone="bad">Off</Badge2>}</td>
                  <td style={{ color: C.muted }}>{u.status === "Invited" ? "Invite pending" : u.last}</td>
                  <td className="text-right">{!u.mfa ? <button type="button" onClick={() => { setStaff((s) => s.map((x) => (x.name === u.name ? { ...x, mfa: true } : x))); log(`MFA required for ${u.name}`); toast(`MFA now required for ${u.name}`); }} className="rounded-md border px-2 py-0.5 text-[12px] font-semibold" style={{ borderColor: C.line, color: C.blue }}>Require MFA</button> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card title="Role permissions" icon={ShieldCheck}>
          <table className="w-full text-left text-[13px]">
            <thead><tr style={{ color: C.dim }}><th className="pb-1.5 font-semibold">Role</th>{PERMS.map((p) => <th key={p} className="pb-1.5 text-center font-semibold">{p}</th>)}</tr></thead>
            <tbody>
              {Object.keys(perm).map((r) => (
                <tr key={r} className="border-t" style={{ borderColor: C.line }}>
                  <td className="py-2 font-semibold">{r}</td>
                  {PERMS.map((p, i) => <td key={p} className="text-center"><input type="checkbox" aria-label={`${r}: ${p}`} checked={perm[r][i]} onChange={() => { setPerm((x) => ({ ...x, [r]: x[r].map((v, j) => (j === i ? !v : v)) })); log(`${r} · ${p} ${perm[r][i] ? "revoked" : "granted"}`); toast("Permission updated and logged"); }} style={{ accentColor: C.nav }} className="h-4 w-4" /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
      <Card title="Audit log" icon={Lock} className="h-fit">
        <ul className="space-y-1.5 text-[12.5px]">{audit.map((a, i) => <li key={i} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: C.teal }} /><span style={{ color: C.muted }}>{a}</span></li>)}</ul>
        <p className="mt-3 text-[11.5px]" style={{ color: C.dim }}>Append-only. Revealing an MRN, signing, prescribing and permission changes all land here.</p>
      </Card>
    </div>
  );
}
