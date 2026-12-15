"use client";

import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-600.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-800.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, Check, GitPullRequest, Loader2, MessageSquareText, Play, ShieldAlert, X } from "lucide-react";
import { LineChart } from "@/components/products/charts";
import type { DemoProps } from "@/components/demos/kit";

/**
 * Runway — a fictional release & reliability control plane (illustrative, simulated pipeline).
 * Promotion board across environments, a vertical gate list with a live log terminal, an advisory
 * AI review, and an SLO / incident view. Manrope; warm white with signal orange.
 */

const C = {
  bg: "#FAFAF7", panel: "#FFFFFF", ink: "#17171A", muted: "#62636B", dim: "#9A9BA3", line: "#E8E7E1",
  orange: "#FF5A1F", orangeSoft: "#FFF0E9", ok: "#16A34A", okSoft: "#EAF7EE", bad: "#DC2626", badSoft: "#FDECEC", warn: "#D97706", term: "#141416",
};
const FONT = '"Manrope", ui-sans-serif, system-ui, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';

type Gate = { id: string; label: string; detail: string; ms: number; logs: string[]; advisory?: boolean };
const GATES: Gate[] = [
  { id: "build", label: "Build image", detail: "Docker · cached layers", ms: 900, logs: ["→ docker build --target runtime", "  layer cache hit 14/17", "✓ image api:4f2c1e (182 MB)"] },
  { id: "unit", label: "Unit tests", detail: "1,284 tests", ms: 1000, logs: ["→ pytest -q -n auto", "  1284 passed in 41.2s", "✓ coverage 86.4%"] },
  { id: "scope", label: "Tenant-scope check", detail: "Every query carries a tenant filter", ms: 700, logs: ["→ scope-lint services/**", "  312 repository methods scanned", "✓ 0 unscoped queries"] },
  { id: "pg", label: "Integration · real Postgres", detail: "Ephemeral DB, migrations applied", ms: 1200, logs: ["→ start postgres:16 (ephemeral)", "→ alembic upgrade head", "  218 integration tests", "✓ all passed"] },
  { id: "rls", label: "RLS coverage gate", detail: "Every tenant table has a policy", ms: 800, logs: ["→ rls-audit --schema app", "  tables with tenant_id: 41"] },
  { id: "review", label: "AI code review", detail: "Advisory · never blocks", ms: 900, advisory: true, logs: ["→ review PR #482 (diff 14 files)", "  2 comments posted (advisory)"] },
  { id: "migrate", label: "Build before migrate", detail: "Image verified, then schema", ms: 800, logs: ["→ verify image signature", "→ alembic upgrade head (prod)", "✓ 2 migrations applied, expand-only"] },
  { id: "canary", label: "Canary deploy · 10%", detail: "Watch error rate + p95", ms: 1300, logs: ["→ shift 10% traffic to api:4f2c1e", "  error rate 0.21% (baseline 0.24%)", "  p95 312ms (baseline 318ms)", "✓ canary healthy"] },
  { id: "promote", label: "Promote · 100%", detail: "Old version kept warm 30 min", ms: 700, logs: ["→ shift 100% traffic", "✓ release r-2026.12.15-3 live"] },
];

type St = "wait" | "run" | "ok" | "fail" | "skip" | "warn";
type View = "release" | "reliability";

export default function Runway({ active, tab }: DemoProps) {
  const [view, setView] = useState<View>(tab === "reliability" ? "reliability" : "release");
  return (
    <div className="flex h-full flex-col text-[13px]" style={{ background: C.bg, color: C.ink, fontFamily: FONT }}>
      <header className="flex items-center gap-6 px-6 py-3.5">
        <span className="flex items-center gap-2 text-[17px] font-extrabold tracking-tight">
          <span className="relative block h-5 w-7 overflow-hidden">
            {[0, 1, 2].map((i) => <span key={i} className="absolute h-[3px] rounded-full" style={{ background: i === 1 ? C.orange : C.ink, width: `${100 - i * 22}%`, top: 3 + i * 6, left: i * 4 }} />)}
          </span>
          Runway
        </span>
        <nav className="flex gap-1 rounded-full p-1" style={{ background: "#F0EFEA" }} aria-label="Runway">
          {([["release", "Release"], ["reliability", "Reliability"]] as const).map(([id, l]) => (
            <button key={id} type="button" onClick={() => setView(id)} className="rounded-full px-4 py-1.5 text-[12.5px] font-bold transition-colors" style={{ background: view === id ? C.panel : "transparent", color: view === id ? C.ink : C.muted, boxShadow: view === id ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }}>{l}</button>
          ))}
        </nav>
        <span className="ml-auto flex items-center gap-2 text-[11.5px] font-semibold" style={{ color: C.muted }}>
          <span className="h-2 w-2 rounded-full" style={{ background: C.ok }} /> All systems normal
        </span>
      </header>
      <div className="min-h-0 flex-1">{view === "release" ? <Release active={active} startBroken={tab === "blocked"} /> : <Reliability />}</div>
    </div>
  );
}

function Release({ active, startBroken = false }: { active: boolean; startBroken?: boolean }) {
  const [breakRls, setBreakRls] = useState(startBroken);
  const [idx, setIdx] = useState(-1);
  const [st, setSt] = useState<St[]>(GATES.map(() => "wait"));
  const [sel, setSel] = useState(4);
  const [env, setEnv] = useState({ dev: "4f2c1e", stage: "4f2c1e", prod: "9b07aa" });
  const run = useRef(0);
  const started = useRef(false);

  const go = () => {
    const id = ++run.current;
    const s: St[] = GATES.map(() => "wait");
    setSt([...s]); setIdx(0); setSel(0);
    let i = 0;
    const step = () => {
      if (run.current !== id) return;
      s[i] = "run"; setSt([...s]); setIdx(i); setSel(i);
      window.setTimeout(() => {
        if (run.current !== id) return;
        const failed = GATES[i].id === "rls" && breakRls;
        s[i] = GATES[i].advisory ? "warn" : failed ? "fail" : "ok";
        if (failed) { for (let j = i + 1; j < s.length; j++) s[j] = "skip"; setSt([...s]); setIdx(GATES.length); return; }
        setSt([...s]);
        i++;
        if (i < GATES.length) step();
        else { setIdx(GATES.length); setEnv((e) => ({ ...e, prod: "4f2c1e" })); }
      }, GATES[i].ms);
    };
    setEnv((e) => ({ ...e, prod: "9b07aa" }));
    step();
  };
  useEffect(() => { if (active && !started.current) { started.current = true; go(); } }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  const running = idx >= 0 && idx < GATES.length;
  const failed = st.includes("fail");
  const shipped = idx >= GATES.length && !failed;
  const g = GATES[sel];
  const logs = useMemo(() => {
    const base = [...g.logs];
    if (g.id === "rls") {
      if (st[sel] === "fail") base.push("  ✗ table app.invoice_notes has tenant_id but NO policy", "  ✗ gate failed — deploy blocked, nothing touched prod");
      else if (st[sel] === "ok") base.push("  policies present: 41/41", "✓ coverage 100%");
    }
    return st[sel] === "wait" || st[sel] === "skip" ? [] : st[sel] === "run" ? base.slice(0, Math.max(1, base.length - 1)) : base;
  }, [g, st, sel]);

  return (
    <div className="flex h-full flex-col gap-4 px-6 pb-5">
      {/* promotion board */}
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-3">
        {(["dev", "stage", "prod"] as const).map((e, i) => {
          const promoting = e === "prod" && running;
          const blocked = e === "prod" && failed;
          return (
            <div key={e} className="contents">
              <div className="rounded-2xl border p-3.5" style={{ borderColor: blocked ? C.bad : e === "prod" && shipped ? C.ok : C.line, background: C.panel }}>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: C.muted }}>{e === "dev" ? "Development" : e === "stage" ? "Staging" : "Production"}</p>
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: blocked ? C.badSoft : promoting ? C.orangeSoft : C.okSoft, color: blocked ? C.bad : promoting ? C.orange : C.ok }}>
                    {blocked ? "Blocked" : promoting ? "Promoting…" : "Healthy"}
                  </span>
                </div>
                <p className="mt-2 font-mono text-[15px] font-semibold" style={{ fontFamily: MONO }}>api:{env[e]}</p>
                <p className="text-[11px]" style={{ color: C.dim }}>{e === "prod" ? (shipped ? "r-2026.12.15-3 · just now" : "r-2026.12.14-2 · 1 d ago") : "r-2026.12.15-3 · 12 min ago"}</p>
              </div>
              {i < 2 ? <ArrowRight className="h-5 w-5" style={{ color: i === 1 && running ? C.orange : C.dim }} /> : null}
            </div>
          );
        })}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[1fr_1.15fr] gap-4">
        {/* gates */}
        <div className="flex min-h-0 flex-col rounded-2xl border" style={{ borderColor: C.line, background: C.panel }}>
          <div className="flex items-center gap-3 border-b px-4 py-3" style={{ borderColor: C.line }}>
            <GitPullRequest className="h-4 w-4" style={{ color: C.orange }} />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold">#482 Add invoice notes to billing</p>
              <p className="text-[11px]" style={{ color: C.dim }}>main ← feature/invoice-notes · 14 files</p>
            </div>
            <button type="button" onClick={go} disabled={running} className="ml-auto flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-bold text-white disabled:opacity-60" style={{ background: C.ink }}>
              {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} {running ? "Running" : "Re-run"}
            </button>
          </div>
          <label className="flex cursor-pointer items-center gap-3 border-b px-4 py-2.5 text-[12px]" style={{ borderColor: C.line, background: breakRls ? C.badSoft : "transparent" }}>
            <span className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors" style={{ background: breakRls ? C.bad : "#D6D5CF" }}>
              <input type="checkbox" checked={breakRls} onChange={() => setBreakRls((b) => !b)} className="peer sr-only" />
              <span className="absolute h-4 w-4 rounded-full bg-white shadow transition-transform" style={{ transform: breakRls ? "translateX(18px)" : "translateX(2px)" }} />
            </span>
            <span><b>Simulate a mistake:</b> the new table ships without a row-level security policy</span>
          </label>
          <ol className="min-h-0 flex-1 overflow-y-auto p-2">
            {GATES.map((gg, i) => {
              const s = st[i];
              return (
                <li key={gg.id}>
                  <button type="button" onClick={() => setSel(i)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors" style={{ background: sel === i ? "#F6F5F1" : "transparent" }}>
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ background: s === "ok" ? C.okSoft : s === "fail" ? C.badSoft : s === "run" ? C.orangeSoft : s === "warn" ? "#FEF3C7" : "#F0EFEA" }}>
                      {s === "ok" ? <Check className="h-3.5 w-3.5" style={{ color: C.ok }} /> : s === "fail" ? <X className="h-3.5 w-3.5" style={{ color: C.bad }} /> : s === "run" ? <Loader2 className="h-3.5 w-3.5 animate-spin" style={{ color: C.orange }} /> : s === "warn" ? <MessageSquareText className="h-3 w-3" style={{ color: C.warn }} /> : <span className="h-1.5 w-1.5 rounded-full" style={{ background: C.dim }} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] font-bold" style={{ color: s === "skip" ? C.dim : C.ink }}>{gg.label}{gg.advisory ? <span className="ml-1.5 rounded px-1 text-[9.5px] font-bold uppercase" style={{ background: "#FEF3C7", color: C.warn }}>advisory</span> : null}</span>
                      <span className="block text-[11px]" style={{ color: C.dim }}>{s === "skip" ? "Skipped — an earlier gate failed" : gg.detail}</span>
                    </span>
                    <span className="font-mono text-[10.5px]" style={{ fontFamily: MONO, color: C.dim }}>{s === "ok" || s === "fail" || s === "warn" ? `${(gg.ms / 1000).toFixed(1)}s` : ""}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* terminal + review */}
        <div className="flex min-h-0 flex-col gap-3">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl" style={{ background: C.term }}>
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
              <span className="font-mono text-[11px] text-white/50" style={{ fontFamily: MONO }}>logs ·</span>
              <span className="text-[12px] font-bold text-white">{g.label}</span>
              {st[sel] === "run" ? <span className="ml-auto h-2 w-2 animate-pulse rounded-full" style={{ background: C.orange }} /> : null}
            </div>
            <pre className="min-h-0 flex-1 overflow-y-auto p-4 font-mono text-[11.5px] leading-[1.75]" style={{ fontFamily: MONO }}>
              {logs.length === 0 ? <span className="text-white/30">{st[sel] === "skip" ? "Not run." : "Waiting for earlier gates…"}</span> : logs.map((l, i) => (
                <div key={i} style={{ color: l.includes("✗") ? "#FCA5A5" : l.startsWith("✓") ? "#86EFAC" : l.startsWith("→") ? "#FDBA74" : "rgba(255,255,255,0.72)" }}>{l}</div>
              ))}
              {st[sel] === "run" ? <span className="inline-block h-3.5 w-2 animate-pulse bg-white/60" /> : null}
            </pre>
          </div>
          {failed ? (
            <div className="flex gap-3 rounded-2xl border p-3.5" style={{ borderColor: C.bad, background: C.badSoft }}>
              <ShieldAlert className="h-5 w-5 shrink-0" style={{ color: C.bad }} />
              <div className="text-[12px]"><p className="font-bold" style={{ color: C.bad }}>Deploy blocked at the RLS gate</p><p style={{ color: C.muted }}>Production still runs api:9b07aa. Add the policy in a migration and re-run — no rollback needed.</p></div>
            </div>
          ) : (
            <div className="rounded-2xl border p-3.5" style={{ borderColor: C.line, background: C.panel }}>
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: C.warn }}><MessageSquareText className="h-3.5 w-3.5" /> AI review · advisory, a person approves the PR</p>
              {st[5] === "warn" || shipped ? (
                <ul className="mt-2 space-y-1.5 text-[12px]">
                  <li className="flex gap-2"><span className="font-mono text-[10.5px]" style={{ fontFamily: MONO, color: C.dim }}>notes.py:42</span>Consider an index on (tenant_id, invoice_id) — the list view filters on both.</li>
                  <li className="flex gap-2"><span className="font-mono text-[10.5px]" style={{ fontFamily: MONO, color: C.dim }}>api.py:118</span>Body length isn&rsquo;t capped; a 10 MB note would be accepted.</li>
                </ul>
              ) : <p className="mt-2 text-[12px]" style={{ color: C.dim }}>Runs after the RLS gate.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Reliability() {
  const [svc, setSvc] = useState<"api" | "ingest" | "web">("api");
  const [inc, setInc] = useState(0);
  const days = Array.from({ length: 30 }, (_, i) => (i < 15 ? `Nov ${i + 16}` : `Dec ${i - 14}`));
  const burn = useMemo(() => {
    let left = 100;
    const drops: Record<string, number[]> = { api: [9, 21], ingest: [4, 12, 25], web: [17] };
    return days.map((_, i) => { left -= 0.9 + (drops[svc].includes(i) ? 14 : 0); return Math.max(0, left); });
  }, [svc]); // eslint-disable-line react-hooks/exhaustive-deps
  const ideal = days.map((_, i) => 100 - (100 / 29) * i);
  const SLO = { api: ["99.9% requests < 500 ms", "99.94%"], ingest: ["99.5% messages processed < 60 s", "99.61%"], web: ["99.9% page loads succeed", "99.97%"] }[svc];
  const INCIDENTS = [
    { t: "Elevated 5xx on invoice export", sev: "SEV-2", dur: "38 min", when: "Dec 10", steps: [["14:02", "Alert: error budget burning 14× normal"], ["14:06", "On-call acknowledged · canary rolled back"], ["14:40", "Root cause: N+1 query on large tenants"]], actions: ["Add query-count assertion to the export test", "Page on burn rate, not raw error count"] },
    { t: "Ingest backlog after deploy", sev: "SEV-3", dur: "22 min", when: "Dec 4", steps: [["09:11", "Queue age > 5 min"], ["09:20", "Consumer scaled from 4 to 10"], ["09:33", "Backlog drained"]], actions: ["Autoscale consumers on queue age"] },
  ];
  const I = INCIDENTS[inc];
  return (
    <div className="grid h-full grid-cols-[1.35fr_1fr] gap-4 overflow-hidden px-6 pb-5">
      <div className="flex min-h-0 flex-col gap-4">
        <div className="rounded-2xl border p-4" style={{ borderColor: C.line, background: C.panel }}>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-[14px] font-extrabold">Error budget · 30 days</p>
            <div className="ml-auto flex gap-1 rounded-full p-1" style={{ background: "#F0EFEA" }}>
              {(["api", "ingest", "web"] as const).map((s) => <button key={s} type="button" onClick={() => setSvc(s)} className="rounded-full px-3 py-1 text-[11.5px] font-bold" style={{ background: svc === s ? C.panel : "transparent", color: svc === s ? C.ink : C.muted }}>{s}</button>)}
            </div>
          </div>
          <p className="mt-0.5 text-[11.5px]" style={{ color: C.muted }}>SLO: {SLO[0]} · current {SLO[1]}</p>
          <div className="mt-3">
            <LineChart font={FONT} height={190} labels={days} min={0} max={100} yFmt={(v) => `${Math.round(v)}%`} grid="#EFEEE9" axis={C.dim}
              thresholds={[{ value: 25, label: "freeze risky deploys", color: C.bad }]}
              series={[{ name: "Budget left", data: burn, color: C.orange, fill: true }, { name: "Even burn", data: ideal, color: C.dim, dashed: true }]} />
          </div>
          <p className="mt-2 text-[12px] font-semibold" style={{ color: burn[29] < 25 ? C.bad : C.ok }}>
            {burn[29] < 25 ? "Budget nearly spent — only fixes and low-risk changes ship until it recovers." : `${Math.round(burn[29])}% of budget left — normal release cadence.`}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[["Deploys this month", "64"], ["Change failure rate", "3.1%"], ["Median time to restore", "24 min"]].map(([k, v]) => (
            <div key={k} className="rounded-2xl border p-3.5" style={{ borderColor: C.line, background: C.panel }}><p className="text-[11px]" style={{ color: C.muted }}>{k}</p><p className="mt-1 text-[22px] font-extrabold tracking-tight">{v}</p></div>
          ))}
        </div>
      </div>
      <div className="flex min-h-0 flex-col rounded-2xl border" style={{ borderColor: C.line, background: C.panel }}>
        <div className="flex gap-1 border-b p-2" style={{ borderColor: C.line }}>
          {INCIDENTS.map((x, i) => (
            <button key={i} type="button" onClick={() => setInc(i)} className="flex-1 rounded-xl px-3 py-2 text-left" style={{ background: inc === i ? C.orangeSoft : "transparent" }}>
              <p className="text-[10px] font-bold" style={{ color: C.orange }}>{x.sev} · {x.when}</p>
              <p className="line-clamp-1 text-[12px] font-bold">{x.t}</p>
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: C.muted }}><AlertTriangle className="h-3.5 w-3.5" /> Timeline · resolved in {I.dur}</p>
          <ol className="mt-3 space-y-3 border-l-2 pl-4" style={{ borderColor: C.line }}>
            {I.steps.map(([t, s]) => (
              <li key={t} className="relative"><span className="absolute -left-[22px] top-1 h-3 w-3 rounded-full border-2 bg-white" style={{ borderColor: C.orange }} /><p className="font-mono text-[10.5px]" style={{ fontFamily: MONO, color: C.dim }}>{t}</p><p className="text-[12.5px] font-semibold">{s}</p></li>
            ))}
          </ol>
          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: C.muted }}>Postmortem actions</p>
          <ul className="mt-2 space-y-2">
            {I.actions.map((a, i) => (
              <li key={a}><label className="flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-[12px]" style={{ borderColor: C.line }}><input type="checkbox" defaultChecked={i === 0 && inc === 1} className="mt-0.5 h-4 w-4 accent-[#FF5A1F]" />{a}</label></li>
            ))}
          </ul>
          <p className="mt-4 text-[11px]" style={{ color: C.dim }}>Blameless format: what happened, why it made sense at the time, what changes.</p>
        </div>
      </div>
    </div>
  );
}
