"use client";

import "@fontsource/sora/latin-400.css";
import "@fontsource/sora/latin-600.css";
import "@fontsource/sora/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, Check, CircleSlash, Clock, GitBranch, Hand, ListTree, Lock, Play, RotateCcw, ShieldCheck, Wrench, X } from "lucide-react";
import type { DemoProps } from "@/components/demos/kit";

/**
 * Relay — a fictional multi-agent orchestration console (illustrative, simulated runs).
 * Graph-canvas first: agents as nodes on a dotted canvas, a floating run bar, an inspector that
 * slides in, and a trace dock along the bottom. Sora + JetBrains Mono; deep indigo with signal colours.
 */

const C = {
  bg: "#0D0F1E", canvas: "#0F1224", panel: "#161A30", panel2: "#1C2140", line: "#262B4A", ink: "#ECEEFF", muted: "#9197C2", dim: "#5D6390",
  violet: "#8B7CFF", ok: "#34D399", run: "#60A5FA", warn: "#FBBF24", bad: "#F87171", wait: "#F0ABFC",
};
const FONT = '"Sora", ui-sans-serif, system-ui, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';

type NodeId = "planner" | "research" | "compliance" | "finance" | "notify";
type St = "idle" | "running" | "ok" | "failed" | "retry" | "waiting" | "blocked" | "skipped" | "rejected";

const NODES: Record<NodeId, { name: string; role: string; model: string; x: number; y: number; tools: { n: string; mode: "read" | "write" | "send" }[]; scope: string[] }> = {
  planner: { name: "Planner", role: "Breaks the request into steps and routes work", model: "large-reasoning", x: 12, y: 48, tools: [{ n: "plan.create", mode: "read" }], scope: ["read:requests"] },
  research: { name: "Research", role: "Checks the vendor's public footprint", model: "fast-general", x: 38, y: 22, tools: [{ n: "web.search", mode: "read" }, { n: "registry.lookup", mode: "read" }], scope: ["read:web", "read:registry"] },
  compliance: { name: "Compliance", role: "Screens against sanctions and internal policy", model: "fast-general", x: 38, y: 74, tools: [{ n: "policy.check", mode: "read" }, { n: "sanctions.screen", mode: "read" }], scope: ["read:policy"] },
  finance: { name: "Finance", role: "Creates the vendor record in the ERP", model: "large-reasoning", x: 64, y: 48, tools: [{ n: "erp.vendor.create", mode: "write" }], scope: ["write:erp.vendors (approval)"] },
  notify: { name: "Notifier", role: "Tells the requester and the vendor", model: "small-fast", x: 88, y: 48, tools: [{ n: "email.send", mode: "send" }], scope: ["send:email (internal + allow-listed)"] },
};
const EDGES: [NodeId, NodeId][] = [["planner", "research"], ["planner", "compliance"], ["research", "finance"], ["compliance", "finance"], ["finance", "notify"]];

type Ev = { node: NodeId; st: St; log: string; tool?: string; ms: number; msg?: [NodeId, NodeId]; pause?: boolean };
type Scenario = { id: string; label: string; desc: string; evs: Ev[] };

const SCENARIOS: Scenario[] = [
  {
    id: "happy", label: "Happy path", desc: "Every step succeeds; the ERP write is pre-approved for low-risk vendors.",
    evs: [
      { node: "planner", st: "running", log: "Request: onboard “Brightline Logistics” as a supplier", ms: 500 },
      { node: "planner", st: "ok", log: "Plan: research ∥ compliance → finance → notify", tool: "plan.create", ms: 400, msg: ["planner", "research"] },
      { node: "research", st: "running", log: "Searching company registry and website", tool: "registry.lookup", ms: 700, msg: ["planner", "compliance"] },
      { node: "compliance", st: "running", log: "Sanctions screen + policy check", tool: "sanctions.screen", ms: 600 },
      { node: "research", st: "ok", log: "Registered 2014 · 120 staff · site verified", ms: 400 },
      { node: "compliance", st: "ok", log: "No sanctions hits · risk tier: low", ms: 400, msg: ["compliance", "finance"] },
      { node: "finance", st: "running", log: "Low-risk tier → auto-approved by policy", tool: "erp.vendor.create", ms: 700 },
      { node: "finance", st: "ok", log: "Vendor V-20418 created", ms: 300, msg: ["finance", "notify"] },
      { node: "notify", st: "running", log: "Emailing requester (internal)", tool: "email.send", ms: 500 },
      { node: "notify", st: "ok", log: "Sent · run complete", ms: 200 },
    ],
  },
  {
    id: "retry", label: "Tool failure + retry", desc: "The registry API returns 503; the agent backs off and retries.",
    evs: [
      { node: "planner", st: "running", log: "Request: onboard “Kestrel Components”", ms: 450 },
      { node: "planner", st: "ok", log: "Plan: research ∥ compliance → finance → notify", tool: "plan.create", ms: 350, msg: ["planner", "research"] },
      { node: "research", st: "running", log: "registry.lookup …", tool: "registry.lookup", ms: 600, msg: ["planner", "compliance"] },
      { node: "compliance", st: "running", log: "Sanctions screen + policy check", tool: "sanctions.screen", ms: 400 },
      { node: "research", st: "failed", log: "registry.lookup → 503 Service Unavailable", tool: "registry.lookup", ms: 500 },
      { node: "compliance", st: "ok", log: "No hits · risk tier: low", ms: 300 },
      { node: "research", st: "retry", log: "Retry 1/3 after 800 ms back-off", tool: "registry.lookup", ms: 900 },
      { node: "research", st: "ok", log: "Registered 2009 · site verified", ms: 400, msg: ["research", "finance"] },
      { node: "finance", st: "running", log: "Auto-approved (low risk)", tool: "erp.vendor.create", ms: 600 },
      { node: "finance", st: "ok", log: "Vendor V-20419 created", ms: 300, msg: ["finance", "notify"] },
      { node: "notify", st: "ok", log: "Requester notified · run complete", tool: "email.send", ms: 400 },
    ],
  },
  {
    id: "approval", label: "Needs approval", desc: "Medium-risk vendor: the ERP write pauses for a person to approve.",
    evs: [
      { node: "planner", st: "running", log: "Request: onboard “Orion Freight Ltd”", ms: 450 },
      { node: "planner", st: "ok", log: "Plan: research ∥ compliance → finance → notify", tool: "plan.create", ms: 350, msg: ["planner", "research"] },
      { node: "research", st: "running", log: "Registry + website", tool: "registry.lookup", ms: 600, msg: ["planner", "compliance"] },
      { node: "compliance", st: "running", log: "Sanctions screen + policy check", tool: "policy.check", ms: 500 },
      { node: "research", st: "ok", log: "Registered 2023 · new entity", ms: 300 },
      { node: "compliance", st: "ok", log: "No hits · risk tier: MEDIUM (new entity, offshore bank)", ms: 400, msg: ["compliance", "finance"] },
      { node: "finance", st: "waiting", log: "Write to ERP needs approval · request sent to Procurement", tool: "erp.vendor.create", ms: 300, pause: true },
      { node: "finance", st: "ok", log: "Approved by J. Park · Vendor V-20420 created", ms: 500, msg: ["finance", "notify"] },
      { node: "notify", st: "ok", log: "Requester notified · run complete", tool: "email.send", ms: 400 },
    ],
  },
  {
    id: "blocked", label: "Permission blocked", desc: "The notifier tries to email an address outside its allow-list.",
    evs: [
      { node: "planner", st: "running", log: "Request: onboard “Vega Print Co” and email their CFO", ms: 450 },
      { node: "planner", st: "ok", log: "Plan: research ∥ compliance → finance → notify", tool: "plan.create", ms: 350, msg: ["planner", "research"] },
      { node: "research", st: "ok", log: "Registered 2011 · verified", tool: "registry.lookup", ms: 600, msg: ["planner", "compliance"] },
      { node: "compliance", st: "ok", log: "No hits · risk tier: low", tool: "sanctions.screen", ms: 500, msg: ["compliance", "finance"] },
      { node: "finance", st: "ok", log: "Auto-approved · Vendor V-20421 created", tool: "erp.vendor.create", ms: 600, msg: ["finance", "notify"] },
      { node: "notify", st: "blocked", log: "email.send to cfo@vega-print.example denied: domain not on allow-list", tool: "email.send", ms: 500 },
      { node: "notify", st: "failed", log: "Run ended with 1 blocked action · raised to owner", ms: 200 },
    ],
  },
];

const stColor = (s: St) => ({ idle: C.dim, running: C.run, ok: C.ok, failed: C.bad, retry: C.warn, waiting: C.wait, blocked: C.bad, skipped: C.dim, rejected: C.bad }[s]);
const stLabel = (s: St) => ({ idle: "Idle", running: "Running", ok: "Succeeded", failed: "Failed", retry: "Retrying", waiting: "Awaiting approval", blocked: "Blocked by policy", skipped: "Skipped", rejected: "Rejected" }[s]);

type Span = { node: NodeId; start: number; end?: number; st: St; tool?: string };
type View = "canvas" | "runs" | "approvals";

export default function Relay({ active, tab }: DemoProps) {
  const startSc = tab === "retry" ? SCENARIOS[1] : tab === "blocked" ? SCENARIOS[3] : SCENARIOS[2];
  const [view, setView] = useState<View>(tab === "runs" || tab === "approvals" ? tab : "canvas");
  const [sc, setSc] = useState(startSc);
  const [step, setStep] = useState(-1);
  const [paused, setPaused] = useState(false);
  const [decision, setDecision] = useState<"approved" | "rejected" | null>(null);
  const [sel, setSel] = useState<NodeId | null>(tab === "retry" ? "research" : tab === "blocked" ? "notify" : "finance");
  const [clock, setClock] = useState(0);
  const [history, setHistory] = useState([
    { id: "run_8f21", sc: "Happy path", st: "ok" as St, dur: "4.2 s", when: "09:12" },
    { id: "run_8f1c", sc: "Tool failure + retry", st: "ok" as St, dur: "5.8 s", when: "08:57" },
    { id: "run_8f0a", sc: "Permission blocked", st: "failed" as St, dur: "3.1 s", when: "08:40" },
  ]);
  const runId = useRef(0);
  const started = useRef(false);

  const evs = sc.evs.slice(0, step + 1);
  const state = useMemo(() => {
    const s: Record<NodeId, St> = { planner: "idle", research: "idle", compliance: "idle", finance: "idle", notify: "idle" };
    evs.forEach((e) => { s[e.node] = e.st; });
    if (decision === "rejected") { s.finance = "rejected"; s.notify = "skipped"; }
    return s;
  }, [evs, decision]);
  const lastMsg = [...evs].reverse().find((e) => e.msg)?.msg;
  const spans = useMemo(() => {
    const out: Span[] = [];
    let t = 0;
    sc.evs.slice(0, step + 1).forEach((e) => {
      const open = [...out].reverse().find((s) => s.node === e.node && s.end === undefined);
      if (open && e.st !== "running") { open.end = t + e.ms; open.st = e.st; open.tool = open.tool ?? e.tool; if (e.st === "retry" || e.st === "waiting") { open.end = undefined; } }
      else if (!open) out.push({ node: e.node, start: t, end: e.st === "running" || e.st === "waiting" || e.st === "retry" ? undefined : t + e.ms, st: e.st, tool: e.tool });
      t += e.ms;
    });
    return out;
  }, [sc, step]);
  const totalMs = sc.evs.reduce((a, e) => a + e.ms, 0);
  const finished = step >= sc.evs.length - 1 || decision === "rejected";

  const start = (s: Scenario) => {
    runId.current++;
    setSc(s); setStep(0); setPaused(false); setDecision(null); setClock(0);
  };
  useEffect(() => { if (active && !started.current) { started.current = true; start(startSc); } }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (step < 0 || !active || paused || finished) return;
    const e = sc.evs[step];
    if (e.pause && !decision) { setPaused(true); return; }
    const id = window.setTimeout(() => { setStep((v) => v + 1); setClock((c) => c + e.ms); }, e.ms);
    return () => window.clearTimeout(id);
  }, [step, active, paused, finished, sc, decision]);
  useEffect(() => {
    if (!finished || step < 0) return;
    const st: St = decision === "rejected" ? "rejected" : sc.id === "blocked" ? "failed" : "ok";
    const id = `run_${(0x8f30 + history.length).toString(16)}`;
    setHistory((h) => (h[0]?.id === id ? h : [{ id, sc: sc.label, st, dur: `${(totalMs / 1000).toFixed(1)} s`, when: "now" }, ...h]));
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const decide = (d: "approved" | "rejected") => {
    setDecision(d); setPaused(false);
    if (d === "approved") setStep((v) => v + 1);
  };

  return (
    <div className="relative flex h-full text-[12.5px]" style={{ background: C.bg, color: C.ink, fontFamily: FONT }}>
      {/* icon rail */}
      <nav className="flex w-[52px] shrink-0 flex-col items-center gap-2 border-r py-3" style={{ borderColor: C.line }} aria-label="Relay">
        <span className="mb-2 grid h-8 w-8 place-items-center rounded-xl" style={{ background: `linear-gradient(135deg, ${C.violet}, #4F46E5)` }}><GitBranch className="h-4 w-4 text-white" /></span>
        {([["canvas", ListTree, "Workflow"], ["runs", Clock, "Runs"], ["approvals", Hand, "Approvals"]] as const).map(([id, I, l]) => (
          <button key={id} type="button" onClick={() => setView(id)} aria-label={l} title={l} className="relative grid h-9 w-9 place-items-center rounded-xl transition-colors" style={{ background: view === id ? C.panel2 : "transparent", color: view === id ? C.ink : C.muted }}>
            <I className="h-4 w-4" />
            {id === "approvals" && paused ? <span className="absolute right-1 top-1 h-2 w-2 animate-pulse rounded-full" style={{ background: C.wait }} /> : null}
          </button>
        ))}
      </nav>

      {view === "canvas" ? (
        <div className="relative flex min-w-0 flex-1 flex-col">
          {/* run bar */}
          <div className="absolute left-1/2 top-3 z-10 flex -translate-x-1/2 items-center gap-1 rounded-2xl border p-1 shadow-2xl" style={{ borderColor: C.line, background: "rgba(22,26,48,0.92)", backdropFilter: "blur(8px)" }}>
            <span className="whitespace-nowrap px-2 text-[11px] font-semibold" style={{ color: C.muted }}>Vendor onboarding</span>
            {SCENARIOS.map((s) => (
              <button key={s.id} type="button" onClick={() => start(s)} title={s.desc} className="whitespace-nowrap rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition-colors" style={{ background: sc.id === s.id ? C.violet : "transparent", color: sc.id === s.id ? "#fff" : C.muted }}>{s.label}</button>
            ))}
            <button type="button" onClick={() => start(sc)} aria-label="Re-run" className="ml-1 grid h-7 w-7 place-items-center rounded-xl" style={{ background: C.panel2 }}>{finished ? <RotateCcw className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}</button>
          </div>

          {/* canvas */}
          <div className="relative min-h-0 flex-1 overflow-hidden" style={{ background: C.canvas, backgroundImage: `radial-gradient(${C.line} 1px, transparent 1px)`, backgroundSize: "18px 18px" }}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              {EDGES.map(([a, b]) => {
                const A = NODES[a], B = NODES[b];
                const lit = state[a] === "ok" && state[b] !== "idle";
                const mx = (A.x + B.x) / 2;
                return <path key={a + b} d={`M${A.x} ${A.y} C ${mx} ${A.y}, ${mx} ${B.y}, ${B.x} ${B.y}`} fill="none" stroke={lit ? C.violet : C.line} strokeWidth={lit ? 0.5 : 0.35} vectorEffect="non-scaling-stroke" style={{ strokeWidth: lit ? 2 : 1.4, transition: "stroke .4s" }} />;
              })}
            </svg>
            {lastMsg ? <MsgDot key={`${step}-${lastMsg.join()}`} from={lastMsg[0]} to={lastMsg[1]} /> : null}
            {(Object.keys(NODES) as NodeId[]).map((id) => {
              const n = NODES[id];
              const s = state[id];
              const on = sel === id;
              return (
                <button key={id} type="button" onClick={() => setSel(id)} className="absolute w-[150px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border p-2.5 text-left transition-all"
                  style={{ left: `${n.x}%`, top: `${n.y}%`, borderColor: on ? C.violet : s === "idle" ? C.line : stColor(s), background: C.panel, boxShadow: s === "running" || s === "waiting" || s === "retry" ? `0 0 0 4px ${stColor(s)}22, 0 12px 30px -12px ${stColor(s)}` : "0 10px 30px -18px #000" }}>
                  <div className="flex items-center gap-2">
                    <span className="grid h-6 w-6 place-items-center rounded-lg" style={{ background: C.panel2 }}><Bot className="h-3.5 w-3.5" style={{ color: stColor(s) }} /></span>
                    <span className="text-[12.5px] font-semibold">{n.name}</span>
                    {n.tools.some((t) => t.mode !== "read") ? <Lock className="ml-auto h-3 w-3" style={{ color: C.warn }} aria-label="Has write or send tools" /> : null}
                  </div>
                  <p className="mt-1.5 flex items-center gap-1.5 text-[10.5px] font-medium" style={{ color: stColor(s) }}>
                    <span className={`h-1.5 w-1.5 rounded-full ${s === "running" || s === "waiting" || s === "retry" ? "animate-pulse" : ""}`} style={{ background: stColor(s) }} />{stLabel(s)}
                  </p>
                </button>
              );
            })}
            {paused ? (
              <div className="absolute bottom-3 right-3 z-10 w-[330px] rounded-2xl border p-3 shadow-2xl" style={{ borderColor: C.wait, background: C.panel }}>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: C.wait }}><Hand className="h-3.5 w-3.5" /> Human approval required</p>
                <p className="mt-1 text-[12px]">Finance wants to call <code className="font-mono text-[11px]" style={{ fontFamily: MONO }}>erp.vendor.create</code> for “Orion Freight Ltd” (risk: medium).</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => decide("approved")} className="flex flex-1 items-center justify-center gap-1 rounded-xl py-1.5 text-[12px] font-semibold" style={{ background: C.ok, color: C.bg }}><Check className="h-3.5 w-3.5" /> Approve</button>
                  <button type="button" onClick={() => decide("rejected")} className="flex flex-1 items-center justify-center gap-1 rounded-xl border py-1.5 text-[12px] font-semibold" style={{ borderColor: C.bad, color: C.bad }}><X className="h-3.5 w-3.5" /> Reject</button>
                </div>
              </div>
            ) : null}
          </div>

          {/* trace dock */}
          <div className="h-[150px] shrink-0 border-t" style={{ borderColor: C.line, background: C.bg }}>
            <div className="flex items-center gap-3 px-4 pt-2.5 text-[10.5px]" style={{ color: C.muted }}>
              <span className="font-semibold uppercase tracking-widest">Trace</span>
              <span className="font-mono" style={{ fontFamily: MONO }}>{(clock / 1000).toFixed(1)} s · {spans.length} spans · {evs.filter((e) => e.tool).length} tool calls</span>
              <span className="ml-auto font-mono" style={{ fontFamily: MONO, color: finished ? (decision === "rejected" || sc.id === "blocked" ? C.bad : C.ok) : paused ? C.wait : C.run }}>
                {finished ? (decision === "rejected" ? "ended · rejected by reviewer" : sc.id === "blocked" ? "ended · blocked action" : "completed") : paused ? "paused · waiting for approval" : "running"}
              </span>
            </div>
            <div className="space-y-1 px-4 pt-2">
              {(Object.keys(NODES) as NodeId[]).map((id) => (
                <div key={id} className="flex items-center gap-2">
                  <span className="w-[74px] shrink-0 text-[10.5px]" style={{ color: C.muted }}>{NODES[id].name}</span>
                  <div className="relative h-3.5 flex-1 rounded" style={{ background: C.panel }}>
                    {spans.filter((s) => s.node === id).map((s, i) => (
                      <span key={i} className="absolute top-0 h-full rounded transition-all duration-300" title={s.tool}
                        style={{ left: `${(s.start / totalMs) * 100}%`, width: `${Math.max(1.2, (((s.end ?? clock + 200) - s.start) / totalMs) * 100)}%`, background: s.end === undefined ? stColor(state[id]) : stColor(s.st), opacity: s.end === undefined ? 0.6 : 0.9 }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : view === "runs" ? (
        <Runs history={history} />
      ) : (
        <Approvals paused={paused} decision={decision} sc={sc} onDecide={(d) => { decide(d); setView("canvas"); }} />
      )}

      {/* inspector */}
      {view === "canvas" && sel ? (
        <aside className="w-[260px] shrink-0 overflow-y-auto border-l p-4" style={{ borderColor: C.line, background: C.panel }}>
          <div className="flex items-start justify-between">
            <div><p className="text-[10.5px] uppercase tracking-widest" style={{ color: C.dim }}>Agent</p><p className="text-[16px] font-bold">{NODES[sel].name}</p></div>
            <button type="button" onClick={() => setSel(null)} aria-label="Close inspector" className="rounded-lg p-1" style={{ color: C.muted }}><X className="h-4 w-4" /></button>
          </div>
          <p className="mt-1 text-[11.5px]" style={{ color: C.muted }}>{NODES[sel].role}</p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-semibold" style={{ background: `${stColor(state[sel])}22`, color: stColor(state[sel]) }}>{stLabel(state[sel])}</p>
          <dl className="mt-4 space-y-3 text-[11.5px]">
            <div><dt className="text-[10px] uppercase tracking-widest" style={{ color: C.dim }}>Model</dt><dd className="font-mono" style={{ fontFamily: MONO }}>{NODES[sel].model}</dd></div>
            <div>
              <dt className="text-[10px] uppercase tracking-widest" style={{ color: C.dim }}>Tools</dt>
              {NODES[sel].tools.map((t) => (
                <dd key={t.n} className="mt-1 flex items-center gap-2 font-mono text-[11px]" style={{ fontFamily: MONO }}>
                  <Wrench className="h-3 w-3" style={{ color: C.muted }} />{t.n}
                  <span className="ml-auto rounded px-1.5 text-[9.5px] font-semibold uppercase" style={{ background: t.mode === "read" ? "rgba(52,211,153,0.15)" : "rgba(251,191,36,0.15)", color: t.mode === "read" ? C.ok : C.warn }}>{t.mode}</span>
                </dd>
              ))}
            </div>
            <div>
              <dt className="flex items-center gap-1 text-[10px] uppercase tracking-widest" style={{ color: C.dim }}><ShieldCheck className="h-3 w-3" /> Permission scope</dt>
              {NODES[sel].scope.map((s) => <dd key={s} className="mt-1 font-mono text-[11px]" style={{ fontFamily: MONO, color: C.ink }}>{s}</dd>)}
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-widest" style={{ color: C.dim }}>Events this run</dt>
              <dd className="mt-1 space-y-1.5">
                {evs.filter((e) => e.node === sel).map((e, i) => (
                  <p key={i} className="rounded-lg px-2 py-1.5 text-[11px] leading-snug" style={{ background: C.panel2, borderLeft: `2px solid ${stColor(e.st)}` }}>
                    {e.tool ? <span className="block font-mono text-[10px]" style={{ fontFamily: MONO, color: C.violet }}>{e.tool}()</span> : null}{e.log}
                  </p>
                ))}
                {evs.filter((e) => e.node === sel).length === 0 ? <p className="text-[11px]" style={{ color: C.dim }}>Not reached yet.</p> : null}
                {sel === "finance" && decision === "rejected" ? <p className="rounded-lg px-2 py-1.5 text-[11px]" style={{ background: C.panel2, borderLeft: `2px solid ${C.bad}` }}>Rejected by reviewer · no ERP write made</p> : null}
              </dd>
            </div>
          </dl>
        </aside>
      ) : null}
    </div>
  );
}

function MsgDot({ from, to }: { from: NodeId; to: NodeId }) {
  const [p, setP] = useState(NODES[from]);
  useEffect(() => { const id = requestAnimationFrame(() => requestAnimationFrame(() => setP(NODES[to]))); return () => cancelAnimationFrame(id); }, [to]);
  return <span className="pointer-events-none absolute z-[1] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: C.violet, boxShadow: `0 0 12px ${C.violet}`, left: `${p.x}%`, top: `${p.y}%`, transition: "left .7s cubic-bezier(.22,1,.36,1), top .7s cubic-bezier(.22,1,.36,1)" }} />;
}

function Runs({ history }: { history: { id: string; sc: string; st: St; dur: string; when: string }[] }) {
  const [f, setF] = useState<"all" | "ok" | "failed">("all");
  const list = history.filter((h) => f === "all" || (f === "ok" ? h.st === "ok" : h.st !== "ok"));
  return (
    <div className="min-w-0 flex-1 overflow-y-auto p-5">
      <div className="flex items-center gap-3">
        <h2 className="text-[18px] font-bold">Runs</h2>
        <div className="ml-auto flex rounded-xl border p-0.5" style={{ borderColor: C.line }}>
          {(["all", "ok", "failed"] as const).map((x) => <button key={x} type="button" onClick={() => setF(x)} className="rounded-lg px-3 py-1 text-[11.5px] font-semibold capitalize" style={{ background: f === x ? C.panel2 : "transparent", color: f === x ? C.ink : C.muted }}>{x === "ok" ? "Succeeded" : x === "failed" ? "Failed / rejected" : "All"}</button>)}
        </div>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-3">
        {[["Success rate (24 h)", "92.4%", C.ok], ["Median run", "4.6 s", C.ink], ["Approvals pending", "1", C.wait], ["Blocked actions", "3", C.bad]].map(([k, v, c]) => (
          <div key={k} className="rounded-2xl border p-3.5" style={{ borderColor: C.line, background: C.panel }}><p className="text-[11px]" style={{ color: C.muted }}>{k}</p><p className="mt-1 text-[22px] font-bold" style={{ color: c }}>{v}</p></div>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl border" style={{ borderColor: C.line }}>
        {list.map((h) => (
          <div key={h.id} className="flex items-center gap-4 border-b px-4 py-3 last:border-0" style={{ borderColor: C.line, background: C.panel }}>
            <span className="h-2 w-2 rounded-full" style={{ background: stColor(h.st) }} />
            <span className="font-mono text-[11.5px]" style={{ fontFamily: MONO }}>{h.id}</span>
            <span>{h.sc}</span>
            <span className="ml-auto text-[11px]" style={{ color: stColor(h.st) }}>{stLabel(h.st)}</span>
            <span className="w-14 text-right font-mono text-[11px]" style={{ fontFamily: MONO, color: C.muted }}>{h.dur}</span>
            <span className="w-12 text-right text-[11px]" style={{ color: C.dim }}>{h.when}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Approvals({ paused, decision, sc, onDecide }: { paused: boolean; decision: string | null; sc: Scenario; onDecide: (d: "approved" | "rejected") => void }) {
  return (
    <div className="min-w-0 flex-1 overflow-y-auto p-5">
      <h2 className="text-[18px] font-bold">Approvals</h2>
      <p className="text-[11.5px]" style={{ color: C.muted }}>Write and send tools above their risk tier pause here. Nothing runs until a person decides.</p>
      <div className="mt-4 space-y-3">
        {paused ? (
          <div className="rounded-2xl border p-4" style={{ borderColor: C.wait, background: C.panel }}>
            <p className="text-[10.5px] font-semibold uppercase tracking-widest" style={{ color: C.wait }}>Pending · {sc.label}</p>
            <p className="mt-1 text-[14px] font-semibold">Create ERP vendor “Orion Freight Ltd”</p>
            <pre className="mt-2 overflow-x-auto rounded-xl p-3 font-mono text-[11px] leading-relaxed" style={{ fontFamily: MONO, background: C.bg, color: C.muted }}>{`erp.vendor.create({
  name: "Orion Freight Ltd",
  risk_tier: "medium",
  payment_terms: "net-30",
  bank_country: "offshore"   // ← why this needs review
})`}</pre>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => onDecide("approved")} className="rounded-xl px-4 py-2 text-[12px] font-semibold" style={{ background: C.ok, color: C.bg }}>Approve & continue</button>
              <button type="button" onClick={() => onDecide("rejected")} className="rounded-xl border px-4 py-2 text-[12px] font-semibold" style={{ borderColor: C.bad, color: C.bad }}>Reject</button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border p-6 text-center" style={{ borderColor: C.line, background: C.panel }}>
            <CircleSlash className="mx-auto h-6 w-6" style={{ color: C.dim }} />
            <p className="mt-2 text-[13px] font-semibold">Nothing waiting</p>
            <p className="text-[11.5px]" style={{ color: C.muted }}>{decision ? `Last decision: ${decision}.` : "Run the “Needs approval” scenario to see one arrive."}</p>
          </div>
        )}
        {[["Delete 14 stale vendor records", "Approved by M. Osei", C.ok], ["Email 230 suppliers a terms update", "Rejected · send volume above limit", C.bad]].map(([t, s, c]) => (
          <div key={t} className="flex items-center gap-3 rounded-2xl border px-4 py-3" style={{ borderColor: C.line, background: C.panel }}>
            <span className="h-2 w-2 rounded-full" style={{ background: c }} /><span className="font-medium">{t}</span><span className="ml-auto text-[11px]" style={{ color: C.muted }}>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
