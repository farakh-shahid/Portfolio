"use client";

import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { BarChart3, Check, ChevronRight, CircleAlert, FileText, Flag, Gavel, Lightbulb, Mic, Pause, Play, Search, Sparkles, Users } from "lucide-react";
import type { DemoProps } from "@/components/demos/kit";

/**
 * Cadence — a fictional meeting-intelligence product (illustrative, sample data).
 * A reading-first, editorial layout: library rail → meeting document with a speaker-coloured
 * scrubber and live transcript → AI notes rail. Warm paper, violet + coral, DM Sans.
 */

const C = {
  bg: "#FBF8F4", paper: "#FFFFFF", ink: "#1F1A2E", muted: "#6B6478", dim: "#A39DAE", line: "#EDE7DF",
  violet: "#6D4AFF", violetSoft: "#F1EDFF", coral: "#FF6B5B", coralSoft: "#FFEDEA", mint: "#14A37F", amber: "#C98A06",
};
const FONT = '"DM Sans", ui-sans-serif, system-ui, sans-serif';

type Line = { s: number; at: number; text: string; tag?: "decision" | "action" | "risk" };
type Meeting = {
  id: string; title: string; when: string; dur: number; team: string; people: { n: string; role: string; color: string }[];
  lines: Line[]; summary: string[]; actions: { t: string; owner: number; due: string; at: number }[];
  decisions: { t: string; at: number }[]; risks: { t: string; sev: "high" | "med"; at: number }[]; recs: string[]; sentiment: number[];
};

const P = (n: string, role: string, color: string) => ({ n, role, color });

const MEETINGS: Meeting[] = [
  {
    id: "m1", title: "Q3 launch readiness — Atlas mobile", when: "Today · 10:00", dur: 1860, team: "Product",
    people: [P("Lena Ortiz", "PM", "#6D4AFF"), P("Sam Whitaker", "Eng lead", "#FF6B5B"), P("Priya Nair", "Design", "#14A37F"), P("Tomás Reyes", "QA", "#C98A06")],
    lines: [
      { s: 0, at: 0, text: "Okay, let's start. The goal today is a go or no-go for the Atlas mobile launch on the 24th." },
      { s: 1, at: 120, text: "Backend is ready. The offline sync fix shipped yesterday and error rates are back under half a percent." },
      { s: 3, at: 260, text: "Regression is green on iOS. Android still has two open crashes on older devices, both in the camera flow.", tag: "risk" },
      { s: 2, at: 420, text: "The new onboarding tested well. Five of six people finished without help, so I'd keep it." },
      { s: 0, at: 560, text: "Then we keep the new onboarding for launch. Let's not reopen that.", tag: "decision" },
      { s: 1, at: 720, text: "I can take the Android crashes. If they're not fixed by Thursday, we gate the camera feature behind a flag.", tag: "action" },
      { s: 3, at: 900, text: "I'd like a full regression pass after that fix, so we need the build by Friday morning at the latest.", tag: "action" },
      { s: 0, at: 1080, text: "Marketing wants the store listing locked by the 20th. Priya, can you send final screenshots by Wednesday?", tag: "action" },
      { s: 2, at: 1200, text: "Yes, Wednesday works. I'll include the dark-mode set too." },
      { s: 1, at: 1380, text: "One concern: the analytics SDK update isn't reviewed by security yet. That could slip us.", tag: "risk" },
      { s: 0, at: 1560, text: "So: conditional go for the 24th, with the camera flag as our fallback.", tag: "decision" },
    ],
    summary: [
      "Conditional go for the Atlas mobile launch on the 24th.",
      "Backend and iOS are ready; Android has two camera-flow crashes on older devices.",
      "New onboarding is kept — 5 of 6 test users completed it unaided.",
      "Fallback: gate the camera feature behind a flag if crashes aren't fixed by Thursday.",
    ],
    actions: [
      { t: "Fix the two Android camera crashes (or flag the feature)", owner: 1, due: "Thu", at: 720 },
      { t: "Full regression pass on the fixed build", owner: 3, due: "Fri", at: 900 },
      { t: "Send final store screenshots incl. dark mode", owner: 2, due: "Wed", at: 1080 },
    ],
    decisions: [{ t: "Keep the new onboarding for launch", at: 560 }, { t: "Conditional go for the 24th, camera flag as fallback", at: 1560 }],
    risks: [{ t: "Android camera crashes on older devices", sev: "high", at: 260 }, { t: "Analytics SDK update not yet security-reviewed", sev: "med", at: 1380 }],
    recs: ["Book the security review for the analytics SDK now — it's the only unowned risk.", "Add a decision owner and date for the camera-flag call on Thursday."],
    sentiment: [0.4, 0.5, 0.2, 0.7, 0.6, 0.5, 0.4, 0.6, 0.7, 0.1, 0.6],
  },
  {
    id: "m2", title: "Customer escalation — Northwind billing", when: "Yesterday · 15:30", dur: 1320, team: "Support",
    people: [P("Ava Chen", "Support lead", "#FF6B5B"), P("Marcus Bell", "Account manager", "#6D4AFF"), P("Jon Iqbal", "Billing eng", "#14A37F")],
    lines: [
      { s: 1, at: 0, text: "Northwind was double-charged on two invoices this month. They're unhappy and asking for a call with leadership." },
      { s: 2, at: 140, text: "I found it. A retry on the payment webhook wasn't idempotent, so the charge ran twice.", tag: "risk" },
      { s: 0, at: 320, text: "How many other customers could be affected?" },
      { s: 2, at: 420, text: "I'm checking. My early look says fewer than ten accounts, all in the same two-hour window." },
      { s: 1, at: 600, text: "We refund Northwind today and add a service credit. I'll tell them before end of day.", tag: "decision" },
      { s: 2, at: 760, text: "I'll ship the idempotency key fix and backfill the list of affected accounts by tomorrow.", tag: "action" },
      { s: 0, at: 940, text: "I'll draft a proactive note for the other accounts once Jon has the list.", tag: "action" },
      { s: 1, at: 1140, text: "And let's write a short postmortem so finance knows what happened.", tag: "action" },
    ],
    summary: ["A non-idempotent payment-webhook retry double-charged Northwind on two invoices.", "Likely fewer than ten other accounts affected, in one two-hour window.", "Northwind gets a refund and service credit today."],
    actions: [
      { t: "Ship the idempotency-key fix and list affected accounts", owner: 2, due: "Tomorrow", at: 760 },
      { t: "Draft a proactive note to the other affected accounts", owner: 0, due: "After list", at: 940 },
      { t: "Write a short postmortem for finance", owner: 1, due: "Fri", at: 1140 },
    ],
    decisions: [{ t: "Refund Northwind today and add a service credit", at: 600 }],
    risks: [{ t: "Same bug may have hit up to ten other accounts", sev: "high", at: 140 }],
    recs: ["Contact the other affected accounts before they notice — the list is the blocker.", "Add an idempotency test to the webhook suite so this can't regress."],
    sentiment: [0.1, 0.2, 0.3, 0.4, 0.6, 0.6, 0.6, 0.7],
  },
  {
    id: "m3", title: "Weekly design critique", when: "Mon · 11:00", dur: 2400, team: "Design",
    people: [P("Priya Nair", "Design", "#14A37F"), P("Kofi Mensah", "Design", "#6D4AFF"), P("Lena Ortiz", "PM", "#FF6B5B")],
    lines: [
      { s: 1, at: 0, text: "I'm showing three directions for the settings page. The goal is fewer nested menus." },
      { s: 0, at: 300, text: "Option B is the clearest, but the search bar is easy to miss at the top." },
      { s: 2, at: 620, text: "Customers keep asking where notifications live. Whatever we pick should put that first." },
      { s: 1, at: 900, text: "Then let's go with B and move notifications to the top level.", tag: "decision" },
      { s: 0, at: 1300, text: "I'll run a quick five-person test on B before we hand it off.", tag: "action" },
      { s: 2, at: 1800, text: "If it slips past next sprint, it'll collide with the billing redesign.", tag: "risk" },
    ],
    summary: ["Three settings-page directions reviewed; option B chosen.", "Notifications move to the top level based on customer questions."],
    actions: [{ t: "Run a five-person usability test on option B", owner: 0, due: "Next Tue", at: 1300 }],
    decisions: [{ t: "Go with option B; notifications at the top level", at: 900 }],
    risks: [{ t: "Could collide with the billing redesign if it slips", sev: "med", at: 1800 }],
    recs: ["Make the search bar more prominent in B before testing — it was flagged once."],
    sentiment: [0.5, 0.5, 0.4, 0.7, 0.7, 0.3],
  },
];

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
type Tab = "summary" | "actions" | "decisions" | "risks" | "speakers";

export default function Cadence({ mode, active, tab }: DemoProps) {
  const [mid, setMid] = useState(tab && MEETINGS.some((x) => x.id === tab) ? tab : "m1");
  const [q, setQ] = useState(tab === "search" ? "camera" : "");
  const [view, setView] = useState<"meeting" | "analytics">(tab === "analytics" ? "analytics" : "meeting");
  const m = MEETINGS.find((x) => x.id === mid)!;
  const results = useMemo(() => {
    if (!q.trim()) return [];
    const k = q.toLowerCase();
    return MEETINGS.flatMap((mm) => mm.lines.filter((l) => l.text.toLowerCase().includes(k)).map((l) => ({ m: mm, l })));
  }, [q]);
  return (
    <div className="flex h-full text-[13px]" style={{ background: C.bg, color: C.ink, fontFamily: FONT }}>
      {/* Library rail */}
      <aside className={`flex shrink-0 flex-col border-r ${mode === "card" ? "w-[220px]" : "w-[250px]"}`} style={{ borderColor: C.line }}>
        <div className="flex items-center gap-2 px-4 pb-3 pt-4">
          <span className="grid h-7 w-7 place-items-center rounded-full" style={{ background: C.ink }}>
            <span className="flex items-end gap-[2px]">{[6, 10, 7, 12].map((h, i) => <span key={i} className="w-[2px] rounded-full" style={{ height: h, background: i % 2 ? C.coral : "#fff" }} />)}</span>
          </span>
          <span className="text-[16px] font-bold tracking-tight">cadence</span>
        </div>
        <div className="px-3">
          <label className="flex items-center gap-2 rounded-full px-3 py-2" style={{ background: C.paper, border: `1px solid ${C.line}` }}>
            <Search className="h-3.5 w-3.5" style={{ color: C.dim }} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search every meeting" className="w-full bg-transparent text-[12px] outline-none" aria-label="Search meeting history" />
          </label>
        </div>
        <div className="mt-3 flex gap-1 px-3">
          {(["meeting", "analytics"] as const).map((v) => (
            <button key={v} type="button" onClick={() => setView(v)} className="flex-1 rounded-full py-1.5 text-[11.5px] font-semibold capitalize" style={{ background: view === v ? C.ink : "transparent", color: view === v ? "#fff" : C.muted }}>
              {v === "meeting" ? "Meetings" : "Insights"}
            </button>
          ))}
        </div>
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          {q.trim() ? (
            <>
              <p className="px-2 pb-2 text-[10.5px] font-semibold uppercase tracking-widest" style={{ color: C.dim }}>{results.length} moments</p>
              {results.map(({ m: mm, l }, i) => (
                <button key={i} type="button" onClick={() => { setMid(mm.id); setView("meeting"); }} className="mb-1 w-full rounded-xl p-2.5 text-left hover:bg-white">
                  <p className="text-[10.5px] font-semibold" style={{ color: C.violet }}>{mm.title} · {fmt(l.at)}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11.5px]" style={{ color: C.muted }}>{highlight(l.text, q)}</p>
                </button>
              ))}
              {results.length === 0 ? <p className="px-2 text-[12px]" style={{ color: C.dim }}>Nothing matched. Try “camera” or “refund”.</p> : null}
            </>
          ) : (
            <>
              <p className="px-2 pb-2 text-[10.5px] font-semibold uppercase tracking-widest" style={{ color: C.dim }}>Recent</p>
              {MEETINGS.map((mm) => (
                <button key={mm.id} type="button" onClick={() => { setMid(mm.id); setView("meeting"); }} className="mb-1 w-full rounded-xl p-2.5 text-left transition-colors"
                  style={{ background: mm.id === mid && view === "meeting" ? C.paper : "transparent", boxShadow: mm.id === mid && view === "meeting" ? "0 1px 0 rgba(0,0,0,0.04), 0 6px 20px -12px rgba(31,26,46,0.25)" : "none" }}>
                  <p className="text-[12.5px] font-semibold leading-snug">{mm.title}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px]" style={{ color: C.dim }}>{mm.when} · {Math.round(mm.dur / 60)} min</p>
                  <div className="mt-1.5 flex -space-x-1.5">
                    {mm.people.map((p) => <span key={p.n} className="grid h-5 w-5 place-items-center rounded-full border-2 text-[8px] font-bold text-white" style={{ background: p.color, borderColor: C.bg }}>{p.n[0]}</span>)}
                  </div>
                </button>
              ))}
            </>
          )}
        </div>
      </aside>

      {view === "meeting" ? <MeetingDoc key={m.id} m={m} active={active} compact={mode === "card"} startTab={tab === "actions" && m.id === "m1" ? "actions" : "summary"} /> : <Analytics onOpen={(id) => { setMid(id); setView("meeting"); }} />}
    </div>
  );
}

function highlight(text: string, q: string) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark style={{ background: "#FFE3A3", color: "inherit", borderRadius: 3 }}>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

function MeetingDoc({ m, active, compact, startTab = "summary" }: { m: Meeting; active: boolean; compact: boolean; startTab?: Tab }) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [tab, setTab] = useState<Tab>(startTab);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [focus, setFocus] = useState<number | null>(null);
  const [processing, setProcessing] = useState(true);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => { const id = window.setTimeout(() => setProcessing(false), 900); return () => window.clearTimeout(id); }, []);
  useEffect(() => {
    if (!playing || !active) return;
    const id = window.setInterval(() => setT((v) => { if (v >= m.dur) { setPlaying(false); return m.dur; } return v + 12; }), 100);
    return () => window.clearInterval(id);
  }, [playing, active, m.dur]);
  const cur = m.lines.reduce((acc, l, i) => (l.at <= t ? i : acc), 0);
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>(`[data-line="${cur}"]`);
    if (el && list.current && playing) list.current.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" });
  }, [cur, playing]);
  const jump = (at: number) => { setT(at); const i = m.lines.findIndex((l) => l.at === at); setFocus(i); window.setTimeout(() => setFocus(null), 1600);
    const el = list.current?.querySelector<HTMLElement>(`[data-line="${i}"]`); if (el && list.current) list.current.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" }); };
  const talk = m.people.map((_, i) => m.lines.filter((l) => l.s === i).reduce((a, l) => a + l.text.length, 0));
  const total = talk.reduce((a, b) => a + b, 0);

  return (
    <div className="flex min-w-0 flex-1">
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="px-6 pb-3 pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: C.coral }}>{m.team} · {m.when}</p>
          <h2 className="mt-1 text-[22px] font-bold leading-tight tracking-tight">{m.title}</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {m.people.map((p) => <span key={p.n} className="flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-2 text-[11px]" style={{ background: C.paper, border: `1px solid ${C.line}` }}>
              <span className="grid h-4 w-4 place-items-center rounded-full text-[8px] font-bold text-white" style={{ background: p.color }}>{p.n[0]}</span>{p.n}<span style={{ color: C.dim }}>· {p.role}</span></span>)}
          </div>
          {/* scrubber */}
          <div className="mt-4 flex items-center gap-3">
            <button type="button" onClick={() => { if (t >= m.dur) setT(0); setPlaying((p) => !p); }} aria-label={playing ? "Pause" : "Play"}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white" style={{ background: C.violet }}>
              {playing ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
            </button>
            <div className="relative h-9 flex-1 cursor-pointer" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setT(Math.round(((e.clientX - r.left) / r.width) * m.dur)); }}>
              <div className="absolute inset-x-0 top-1/2 flex h-5 -translate-y-1/2 items-center gap-[2px]">
                {m.lines.map((l, i) => {
                  const next = m.lines[i + 1]?.at ?? m.dur;
                  return <span key={i} className="h-full rounded-[3px] transition-opacity" title={m.people[l.s].n} style={{ flexGrow: next - l.at, background: m.people[l.s].color, opacity: l.at <= t ? 0.95 : 0.25 }} />;
                })}
              </div>
              {m.lines.filter((l) => l.tag).map((l, i) => (
                <span key={i} className="absolute -top-0.5 h-2 w-2 -translate-x-1/2 rounded-full ring-2 ring-white" style={{ left: `${(l.at / m.dur) * 100}%`, background: l.tag === "risk" ? C.coral : l.tag === "decision" ? C.ink : C.violet }} />
              ))}
              <span className="absolute top-0 h-full w-[2px] rounded" style={{ left: `${(t / m.dur) * 100}%`, background: C.ink }} />
            </div>
            <span className="w-[86px] shrink-0 text-right text-[11px] tabular-nums" style={{ color: C.muted }}>{fmt(t)} / {fmt(m.dur)}</span>
          </div>
        </header>
        <div ref={list} className="relative min-h-0 flex-1 overflow-y-auto px-6 pb-6">
          <p className="mb-2 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-widest" style={{ color: C.dim }}><Mic className="h-3 w-3" /> Transcript</p>
          {m.lines.map((l, i) => {
            const p = m.people[l.s];
            const on = i === cur && (playing || t > 0);
            return (
              <button key={i} type="button" data-line={i} onClick={() => setT(l.at)} className="group mb-1 flex w-full gap-3 rounded-xl px-3 py-2 text-left transition-all"
                style={{ background: focus === i ? C.violetSoft : on ? C.paper : "transparent", boxShadow: on ? "0 4px 18px -12px rgba(31,26,46,0.35)" : "none" }}>
                <span className="w-9 shrink-0 pt-0.5 text-[10.5px] tabular-nums" style={{ color: C.dim }}>{fmt(l.at)}</span>
                <span className="min-w-0 flex-1">
                  <span className="text-[11.5px] font-semibold" style={{ color: p.color }}>{p.n}</span>
                  {l.tag ? <TagChip tag={l.tag} /> : null}
                  <span className="mt-0.5 block text-[13.5px] leading-relaxed" style={{ color: l.at <= t || t === 0 ? C.ink : C.muted }}>{l.text}</span>
                </span>
              </button>
            );
          })}
        </div>
      </main>

      {/* AI notes rail */}
      <aside className={`flex shrink-0 flex-col border-l ${compact ? "w-[270px]" : "w-[320px]"}`} style={{ borderColor: C.line, background: C.paper }}>
        <div className="flex items-center gap-1.5 px-4 pt-4 text-[11px] font-semibold" style={{ color: C.violet }}>
          <Sparkles className="h-3.5 w-3.5" /> AI notes <span className="ml-auto rounded-full px-2 py-0.5 text-[10px]" style={{ background: C.violetSoft }}>Generated · review before sharing</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1 px-3" role="tablist">
          {([["summary", "Summary", FileText], ["actions", "Actions", Check], ["decisions", "Decisions", Gavel], ["risks", "Risks", Flag], ["speakers", "Speakers", Users]] as const).map(([id, l, I]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[11.5px] font-semibold"
              style={{ background: tab === id ? C.ink : "transparent", color: tab === id ? "#fff" : C.muted }}>
              <I className="h-3 w-3" />{l}
              {id === "actions" ? <span className="tabular-nums opacity-70">{m.actions.length - done.size}</span> : null}
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {processing ? (
            <div className="space-y-2" aria-busy="true">
              {[90, 70, 80, 55].map((w, i) => <div key={i} className="h-3 animate-pulse rounded-full" style={{ width: `${w}%`, background: C.line }} />)}
              <p className="pt-2 text-[11px]" style={{ color: C.dim }}>Extracting notes from the transcript…</p>
            </div>
          ) : tab === "summary" ? (
            <div className="space-y-3">
              <ul className="space-y-2.5">
                {m.summary.map((s, i) => <li key={i} className="flex gap-2 text-[13px] leading-snug"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: C.violet }} />{s}</li>)}
              </ul>
              <div className="rounded-2xl p-3" style={{ background: C.coralSoft }}>
                <p className="flex items-center gap-1.5 text-[11px] font-bold" style={{ color: C.coral }}><Lightbulb className="h-3.5 w-3.5" /> Recommendations</p>
                {m.recs.map((r, i) => <p key={i} className="mt-1.5 text-[12px] leading-snug">{r}</p>)}
              </div>
            </div>
          ) : tab === "actions" ? (
            <ul className="space-y-2">
              {m.actions.map((a, i) => {
                const d = done.has(i);
                return (
                  <li key={i} className="rounded-2xl border p-3" style={{ borderColor: C.line }}>
                    <div className="flex gap-2.5">
                      <button type="button" onClick={() => setDone((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; })} aria-pressed={d} aria-label={d ? "Mark not done" : "Mark done"}
                        className="mt-0.5 grid h-4.5 h-[18px] w-[18px] shrink-0 place-items-center rounded-md border-2 transition-colors" style={{ borderColor: d ? C.mint : C.dim, background: d ? C.mint : "transparent" }}>
                        {d ? <Check className="h-3 w-3 text-white" /> : null}
                      </button>
                      <div className="min-w-0">
                        <p className={`text-[12.5px] font-medium leading-snug ${d ? "line-through opacity-50" : ""}`}>{a.t}</p>
                        <p className="mt-1 flex items-center gap-1.5 text-[11px]" style={{ color: C.muted }}>
                          <span className="h-2 w-2 rounded-full" style={{ background: m.people[a.owner].color }} />{m.people[a.owner].n} · due {a.due}
                        </p>
                        <button type="button" onClick={() => jump(a.at)} className="mt-1 flex items-center text-[11px] font-semibold" style={{ color: C.violet }}>Jump to {fmt(a.at)} <ChevronRight className="h-3 w-3" /></button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : tab === "decisions" ? (
            <ol className="relative space-y-3 border-l-2 pl-4" style={{ borderColor: C.line }}>
              {m.decisions.map((d, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[23px] top-1 h-3 w-3 rounded-full border-2 bg-white" style={{ borderColor: C.ink }} />
                  <p className="text-[13px] font-semibold leading-snug">{d.t}</p>
                  <button type="button" onClick={() => jump(d.at)} className="text-[11px] font-semibold" style={{ color: C.violet }}>Heard at {fmt(d.at)} →</button>
                </li>
              ))}
            </ol>
          ) : tab === "risks" ? (
            <ul className="space-y-2">
              {m.risks.map((r, i) => (
                <li key={i} className="rounded-2xl p-3" style={{ background: r.sev === "high" ? C.coralSoft : "#FFF6E0" }}>
                  <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider" style={{ color: r.sev === "high" ? C.coral : C.amber }}><CircleAlert className="h-3.5 w-3.5" /> {r.sev === "high" ? "High" : "Medium"}</p>
                  <p className="mt-1 text-[12.5px] font-medium leading-snug">{r.t}</p>
                  <button type="button" onClick={() => jump(r.at)} className="mt-1 text-[11px] font-semibold" style={{ color: C.violet }}>Raised at {fmt(r.at)} →</button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-3">
              {m.people.map((p, i) => {
                const share = total ? talk[i] / total : 0;
                return (
                  <div key={p.n}>
                    <div className="flex items-center justify-between text-[12px]"><span className="font-semibold">{p.n}</span><span className="tabular-nums" style={{ color: C.muted }}>{Math.round(share * 100)}%</span></div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full" style={{ background: C.line }}><div className="h-full rounded-full" style={{ width: `${share * 100}%`, background: p.color, transition: "width .8s cubic-bezier(.22,1,.36,1)" }} /></div>
                    <p className="mt-1 text-[10.5px]" style={{ color: C.dim }}>{m.lines.filter((l) => l.s === i).length} turns · {m.actions.filter((a) => a.owner === i).length} actions owned</p>
                  </div>
                );
              })}
              <div>
                <p className="mb-1 text-[10.5px] font-semibold uppercase tracking-widest" style={{ color: C.dim }}>Tone across the meeting</p>
                <div className="flex h-12 items-end gap-1">
                  {m.sentiment.map((v, i) => <span key={i} className="flex-1 rounded-t" style={{ height: `${20 + v * 80}%`, background: v < 0.3 ? C.coral : v > 0.6 ? C.mint : C.dim, opacity: 0.85 }} />)}
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function TagChip({ tag }: { tag: NonNullable<Line["tag"]> }) {
  const s = tag === "risk" ? { bg: C.coralSoft, c: C.coral, l: "Risk" } : tag === "decision" ? { bg: "#ECEAF1", c: C.ink, l: "Decision" } : { bg: C.violetSoft, c: C.violet, l: "Action" };
  return <span className="ml-2 rounded-full px-1.5 py-0.5 align-middle text-[9.5px] font-bold uppercase tracking-wider" style={{ background: s.bg, color: s.c }}>{s.l}</span>;
}

function Analytics({ onOpen }: { onOpen: (id: string) => void }) {
  const weeks = ["W1", "W2", "W3", "W4", "W5", "W6"];
  const hours = [14, 17, 12, 19, 15, 11];
  const [hover, setHover] = useState<number | null>(null);
  const open = MEETINGS.flatMap((m) => m.actions.map((a) => ({ m, a })));
  return (
    <div className="min-w-0 flex-1 overflow-y-auto p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: C.coral }}>Team insights · last 6 weeks</p>
      <h2 className="mt-1 text-[22px] font-bold tracking-tight">Where your meeting time goes</h2>
      <div className="mt-5 grid grid-cols-3 gap-4">
        {[["Hours in meetings", "88 h", "−9% vs prior"], ["Meetings with a decision", "71%", "+12 pts"], ["Actions closed on time", "64%", "3 overdue"]].map(([k, v, d]) => (
          <div key={k} className="rounded-3xl p-4" style={{ background: C.paper, border: `1px solid ${C.line}` }}>
            <p className="text-[11.5px]" style={{ color: C.muted }}>{k}</p>
            <p className="mt-1 text-[26px] font-bold tracking-tight">{v}</p>
            <p className="text-[11px] font-semibold" style={{ color: d.startsWith("−") || d.startsWith("+") ? C.mint : C.coral }}>{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-[1.2fr_1fr] gap-4">
        <div className="rounded-3xl p-4" style={{ background: C.paper, border: `1px solid ${C.line}` }}>
          <p className="flex items-center gap-1.5 text-[12px] font-semibold"><BarChart3 className="h-4 w-4" style={{ color: C.violet }} /> Meeting hours per week</p>
          <div className="mt-4 flex h-40 items-end gap-3">
            {hours.map((h, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <span className="text-[10.5px] font-semibold tabular-nums transition-opacity" style={{ opacity: hover === i ? 1 : 0 }}>{h} h</span>
                <div className="w-full rounded-t-xl transition-all" style={{ height: `${(h / 20) * 100}%`, background: hover === i ? C.coral : C.violet, opacity: hover === null || hover === i ? 1 : 0.45 }} />
                <span className="text-[10.5px]" style={{ color: C.dim }}>{weeks[i]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl p-4" style={{ background: C.paper, border: `1px solid ${C.line}` }}>
          <p className="text-[12px] font-semibold">Open action items</p>
          <ul className="mt-2 space-y-1.5">
            {open.slice(0, 6).map(({ m, a }, i) => (
              <li key={i}>
                <button type="button" onClick={() => onOpen(m.id)} className="w-full rounded-xl px-2 py-1.5 text-left hover:bg-[#FBF8F4]">
                  <p className="line-clamp-1 text-[12px] font-medium">{a.t}</p>
                  <p className="text-[10.5px]" style={{ color: C.dim }}>{m.people[a.owner].n} · {m.title}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
