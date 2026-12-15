"use client";

import "@fontsource/space-grotesk/latin-400.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CornerDownLeft, Database, FileText, FlaskConical, Layers, Play, RotateCcw, Upload } from "lucide-react";
import type { DemoProps } from "@/components/demos/kit";

/**
 * Corpus — a fictional retrieval & knowledge platform (illustrative, sample data).
 * A dark "lab bench": query console on top, the retrieval pipeline as a lit circuit, then chunks,
 * grounded answer and source side by side. Space Grotesk + JetBrains Mono; lime / cyan / magenta.
 */

const C = {
  bg: "#0A0B0D", panel: "#111318", panel2: "#161922", line: "#22262F", ink: "#E8EAEE", muted: "#8A90A0", dim: "#585E6E",
  lime: "#C6F432", cyan: "#3EE6E0", magenta: "#FF4FD8", warn: "#FFB547", bad: "#FF5A5A",
};
const FONT = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';

type Chunk = { id: string; doc: string; kb: string; section: string; text: string; hl: string; bm25: number; vec: number; ce: number };
type Q = { q: string; chunks: Chunk[]; answer: { text: string; cite: string[] }[] };

const KBS = [
  { id: "hr", name: "People handbook", docs: 48, chunks: 1920, model: "embed-v3 · 1024d", updated: "2 h ago", color: C.lime },
  { id: "api", name: "Helix API docs", docs: 212, chunks: 8640, model: "embed-v3 · 1024d", updated: "15 min ago", color: C.cyan },
  { id: "sec", name: "Security policies", docs: 31, chunks: 1102, model: "embed-v3 · 1024d", updated: "yesterday", color: C.magenta },
];

const QUERIES: Q[] = [
  {
    q: "How many days of parental leave do new parents get?",
    chunks: [
      { id: "c1", doc: "Leave policy 2026.pdf", kb: "hr", section: "§4.2 Parental leave", text: "All employees who become parents through birth, adoption or surrogacy receive 20 weeks of fully paid parental leave, which can be taken in up to three blocks within the first year.", hl: "20 weeks of fully paid parental leave", bm25: 0.82, vec: 0.91, ce: 0.95 },
      { id: "c2", doc: "Leave policy 2026.pdf", kb: "hr", section: "§4.3 Phased return", text: "After parental leave, employees may return on a phased schedule of 60% hours at full pay for up to four weeks.", hl: "60% hours at full pay for up to four weeks", bm25: 0.61, vec: 0.84, ce: 0.81 },
      { id: "c3", doc: "Benefits FAQ.md", kb: "hr", section: "Leave questions", text: "Parental leave must be requested at least eight weeks before the expected start date through the people portal.", hl: "at least eight weeks before the expected start date", bm25: 0.74, vec: 0.72, ce: 0.66 },
      { id: "c4", doc: "Leave policy 2021 (archived).pdf", kb: "hr", section: "§4 Parental leave", text: "Primary caregivers receive 12 weeks of paid leave; secondary caregivers receive 4 weeks.", hl: "Primary caregivers receive 12 weeks of paid leave", bm25: 0.88, vec: 0.69, ce: 0.31 },
      { id: "c5", doc: "Travel policy.pdf", kb: "hr", section: "§2 Approvals", text: "Days spent travelling on a weekend may be taken back as leave within 30 days.", hl: "taken back as leave within 30 days", bm25: 0.55, vec: 0.38, ce: 0.08 },
    ],
    answer: [
      { text: "New parents get 20 weeks of fully paid parental leave, usable in up to three blocks during the first year.", cite: ["c1"] },
      { text: "After that, you can return at 60% hours on full pay for up to four weeks.", cite: ["c2"] },
      { text: "Request it at least eight weeks before your start date in the people portal.", cite: ["c3"] },
    ],
  },
  {
    q: "What is the rate limit for the Helix search endpoint?",
    chunks: [
      { id: "a1", doc: "rate-limits.md", kb: "api", section: "Search API", text: "The /v2/search endpoint allows 600 requests per minute per API key, with bursts of up to 50 requests per second.", hl: "600 requests per minute per API key, with bursts of up to 50 requests per second", bm25: 0.9, vec: 0.88, ce: 0.97 },
      { id: "a2", doc: "errors.md", kb: "api", section: "429 Too Many Requests", text: "When a limit is exceeded the API returns 429 with a Retry-After header in seconds; clients should back off exponentially.", hl: "429 with a Retry-After header in seconds", bm25: 0.66, vec: 0.79, ce: 0.84 },
      { id: "a3", doc: "plans.md", kb: "api", section: "Enterprise", text: "Enterprise plans can request higher limits; contact support with your expected peak traffic.", hl: "can request higher limits", bm25: 0.48, vec: 0.71, ce: 0.62 },
      { id: "a4", doc: "changelog.md", kb: "api", section: "v1 deprecation", text: "The legacy /v1/search endpoint was limited to 120 requests per minute and is no longer available.", hl: "limited to 120 requests per minute", bm25: 0.86, vec: 0.66, ce: 0.22 },
    ],
    answer: [
      { text: "/v2/search allows 600 requests per minute per API key, with bursts up to 50 requests per second.", cite: ["a1"] },
      { text: "Over the limit you get a 429 with a Retry-After header — back off exponentially.", cite: ["a2"] },
      { text: "Enterprise plans can ask support for higher limits.", cite: ["a3"] },
    ],
  },
  {
    q: "Can contractors access production databases?",
    chunks: [
      { id: "s1", doc: "Access control standard.pdf", kb: "sec", section: "§3.1 Production access", text: "Contractors may not hold standing access to production data stores. Time-boxed access of up to 8 hours may be granted through the break-glass process with a named employee sponsor.", hl: "Contractors may not hold standing access to production data stores", bm25: 0.84, vec: 0.9, ce: 0.96 },
      { id: "s2", doc: "Break-glass runbook.md", kb: "sec", section: "Approval", text: "Break-glass requests need approval from the on-call security engineer and are logged and reviewed within 24 hours.", hl: "approval from the on-call security engineer", bm25: 0.58, vec: 0.81, ce: 0.83 },
      { id: "s3", doc: "Onboarding checklist.md", kb: "sec", section: "Contractors", text: "Contractors receive SSO accounts scoped to staging environments by default.", hl: "scoped to staging environments by default", bm25: 0.7, vec: 0.67, ce: 0.58 },
    ],
    answer: [
      { text: "No standing access: contractors can't hold permanent access to production data stores.", cite: ["s1"] },
      { text: "They can get up to 8 hours of time-boxed access through break-glass, with a named employee sponsor.", cite: ["s1"] },
      { text: "Each request is approved by on-call security, logged, and reviewed within 24 hours.", cite: ["s2"] },
    ],
  },
];

const STAGES = [
  { id: "embed", label: "Embed query", ms: 18 },
  { id: "bm25", label: "BM25 · keyword", ms: 9 },
  { id: "vec", label: "Vector · ANN", ms: 22 },
  { id: "fuse", label: "Hybrid fuse", ms: 2 },
  { id: "rerank", label: "Cross-encoder rerank", ms: 64 },
  { id: "gen", label: "Generate · grounded", ms: 840 },
  { id: "cite", label: "Verify citations", ms: 21 },
];

type View = "playground" | "kb" | "evals";

export default function Corpus({ active, tab }: DemoProps) {
  const [view, setView] = useState<View>((tab as View) || "playground");
  return (
    <div className="flex h-full flex-col text-[13px]" style={{ background: C.bg, color: C.ink, fontFamily: FONT }}>
      <header className="flex items-center gap-5 border-b px-5 py-3" style={{ borderColor: C.line }}>
        <span className="flex items-center gap-2 text-[16px] font-bold tracking-tight">
          <span className="relative h-5 w-5">
            <span className="absolute inset-0 rounded-sm" style={{ background: C.lime }} />
            <span className="absolute inset-[5px] rounded-[2px]" style={{ background: C.bg }} />
          </span>
          corpus<span style={{ color: C.lime }}>.</span>
        </span>
        <nav className="flex gap-4 text-[12.5px]" aria-label="Corpus">
          {([["playground", "Retrieval lab"], ["kb", "Knowledge bases"], ["evals", "Evaluations"]] as const).map(([id, l]) => (
            <button key={id} type="button" onClick={() => setView(id)} className="relative py-1 font-medium transition-colors" style={{ color: view === id ? C.ink : C.muted }}>
              {l}
              <span className="absolute -bottom-[13px] left-0 h-[2px] w-full transition-transform" style={{ background: C.lime, transform: view === id ? "scaleX(1)" : "scaleX(0)" }} />
            </button>
          ))}
        </nav>
        <span className="ml-auto font-mono text-[10.5px]" style={{ fontFamily: MONO, color: C.dim }}>workspace: acme-internal · region eu-1</span>
      </header>
      <div className="min-h-0 flex-1">
        {view === "playground" ? <Lab active={active} /> : view === "kb" ? <KnowledgeBases active={active} /> : <Evals />}
      </div>
    </div>
  );
}

/* ───────────── Retrieval lab ───────────── */

function Lab({ active }: { active: boolean }) {
  const [qi, setQi] = useState(0);
  const [text, setText] = useState(QUERIES[0].q);
  const [alpha, setAlpha] = useState(0.6);
  const [k, setK] = useState(3);
  const [rerank, setRerank] = useState(true);
  const [stage, setStage] = useState(-1);
  const [stream, setStream] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const run = useRef(0);
  const Q = QUERIES[qi];

  const ranked = useMemo(() => {
    return Q.chunks.map((c) => {
      const hybrid = alpha * c.vec + (1 - alpha) * c.bm25;
      const score = rerank ? 0.35 * hybrid + 0.65 * c.ce : hybrid;
      return { ...c, hybrid, score };
    }).sort((a, b) => b.score - a.score);
  }, [Q, alpha, rerank]);
  const kept = new Set(ranked.slice(0, k).map((c) => c.id));
  const stale = ranked.slice(0, k).find((c) => c.doc.includes("archived") || c.doc.includes("changelog"));

  const go = (i: number) => {
    const id = ++run.current;
    setQi(i); setText(QUERIES[i].q); setStage(0); setStream(0); setSel(null);
    let s = 0;
    const tick = () => {
      if (run.current !== id) return;
      s++;
      setStage(s);
      if (s < STAGES.length) window.setTimeout(tick, s === 5 ? 520 : 230);
    };
    window.setTimeout(tick, 230);
  };
  useEffect(() => { if (active && stage === -1) go(0); }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  const generating = stage >= 5;
  const allWords = Q.answer.map((a) => a.text.split(" ").length).reduce((a, b) => a + b, 0);
  useEffect(() => {
    if (!generating || stream >= allWords) return;
    const id = window.setTimeout(() => setStream((v) => v + 2), 28);
    return () => window.clearTimeout(id);
  }, [generating, stream, allWords]);
  const done = stage >= STAGES.length;
  const selChunk = Q.chunks.find((c) => c.id === (sel ?? ranked[0].id))!;
  const total = STAGES.reduce((a, s) => a + s.ms, 0);

  let budget = stream;
  return (
    <div className="flex h-full flex-col gap-3 p-4">
      {/* console */}
      <form onSubmit={(e) => { e.preventDefault(); const i = QUERIES.findIndex((x) => x.q === text); go(i >= 0 ? i : qi); }} className="flex items-center gap-3 rounded-xl border px-4 py-2.5" style={{ borderColor: C.line, background: C.panel }}>
        <span className="font-mono text-[12px]" style={{ fontFamily: MONO, color: C.lime }}>›</span>
        <input value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 bg-transparent text-[14px] outline-none" aria-label="Query" />
        <button type="submit" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold" style={{ background: C.lime, color: C.bg }}>Run <CornerDownLeft className="h-3.5 w-3.5" /></button>
      </form>
      <div className="flex flex-wrap items-center gap-2">
        {QUERIES.map((x, i) => (
          <button key={i} type="button" onClick={() => go(i)} className="rounded-full border px-3 py-1 text-[11.5px] transition-colors" style={{ borderColor: i === qi ? C.lime : C.line, color: i === qi ? C.lime : C.muted }}>
            {x.q.length > 44 ? x.q.slice(0, 44) + "…" : x.q}
          </button>
        ))}
      </div>

      {/* pipeline circuit */}
      <div className="flex items-stretch gap-0 overflow-x-auto rounded-xl border p-2" style={{ borderColor: C.line, background: C.panel }}>
        {STAGES.map((s, i) => {
          const st = stage > i ? "done" : stage === i ? "run" : "wait";
          return (
            <div key={s.id} className="flex min-w-[110px] flex-1 items-center">
              <div className="flex-1 rounded-lg px-2.5 py-2 transition-colors" style={{ background: st === "run" ? "rgba(198,244,50,0.08)" : "transparent" }}>
                <p className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: st === "wait" ? C.dim : C.ink }}>
                  <span className={`h-1.5 w-1.5 rounded-full ${st === "run" ? "animate-pulse" : ""}`} style={{ background: st === "done" ? C.lime : st === "run" ? C.cyan : C.dim }} />{s.label}
                </p>
                <p className="mt-0.5 font-mono text-[10px]" style={{ fontFamily: MONO, color: st === "done" ? C.lime : C.dim }}>{st === "done" ? `${s.ms} ms` : st === "run" ? "running…" : "—"}</p>
              </div>
              {i < STAGES.length - 1 ? <ArrowRight className="mx-0.5 h-3 w-3 shrink-0" style={{ color: stage > i ? C.lime : C.dim }} /> : null}
            </div>
          );
        })}
        <div className="ml-2 flex shrink-0 flex-col justify-center border-l pl-3" style={{ borderColor: C.line }}>
          <p className="text-[10px]" style={{ color: C.dim }}>p50 total</p>
          <p className="font-mono text-[13px] font-semibold" style={{ fontFamily: MONO, color: done ? C.lime : C.muted }}>{done ? `${total} ms` : "…"}</p>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[1.05fr_1fr_0.9fr] gap-3">
        {/* chunks */}
        <section className="flex min-h-0 flex-col rounded-xl border" style={{ borderColor: C.line, background: C.panel }}>
          <div className="border-b px-3 py-2.5" style={{ borderColor: C.line }}>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest" style={{ color: C.muted }}><Layers className="h-3.5 w-3.5" /> Retrieved chunks</p>
            <div className="mt-2 grid grid-cols-2 gap-3 font-mono text-[10.5px]" style={{ fontFamily: MONO }}>
              <label className="block" style={{ color: C.muted }}>
                <span className="flex justify-between"><span>keyword</span><span style={{ color: C.cyan }}>α {alpha.toFixed(2)}</span><span>vector</span></span>
                <input type="range" min={0} max={1} step={0.05} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="mt-1 w-full accent-[#3EE6E0]" aria-label="Hybrid weight" />
              </label>
              <label className="block" style={{ color: C.muted }}>
                <span className="flex justify-between"><span>top-k</span><span style={{ color: C.lime }}>{k}</span></span>
                <input type="range" min={1} max={Q.chunks.length} value={k} onChange={(e) => setK(Number(e.target.value))} className="mt-1 w-full accent-[#C6F432]" aria-label="Top K" />
              </label>
            </div>
            <label className="mt-1.5 flex items-center gap-2 text-[11px]" style={{ color: C.muted }}>
              <input type="checkbox" checked={rerank} onChange={() => setRerank((r) => !r)} className="accent-[#FF4FD8]" /> Cross-encoder rerank
            </label>
          </div>
          <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2">
            {ranked.map((c, i) => {
              const inK = kept.has(c.id);
              const on = (sel ?? ranked[0].id) === c.id;
              return (
                <li key={c.id} style={{ transition: "transform .4s", opacity: stage >= 3 ? 1 : 0.25 }}>
                  <button type="button" onClick={() => setSel(c.id)} className="w-full rounded-lg border p-2.5 text-left transition-colors" style={{ borderColor: on ? C.cyan : C.line, background: on ? C.panel2 : "transparent", opacity: inK ? 1 : 0.42 }}>
                    <div className="flex items-center gap-2 font-mono text-[10px]" style={{ fontFamily: MONO }}>
                      <span style={{ color: inK ? C.lime : C.dim }}>#{i + 1}</span>
                      <span className="truncate" style={{ color: C.muted }}>{c.doc}</span>
                      <span className="ml-auto font-semibold" style={{ color: C.ink }}>{c.score.toFixed(3)}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug" style={{ color: C.ink }}>{c.text}</p>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5 font-mono text-[9.5px]" style={{ fontFamily: MONO, color: C.dim }}>
                      {([["bm25", c.bm25, C.warn], ["vec", c.vec, C.cyan], ["rerank", c.ce, C.magenta]] as const).map(([l, v, col]) => (
                        <span key={l}>
                          {l} {v.toFixed(2)}
                          <span className="mt-0.5 block h-1 rounded-full" style={{ background: C.line }}><span className="block h-full rounded-full" style={{ width: `${v * 100}%`, background: col, opacity: l === "rerank" && !rerank ? 0.3 : 1 }} /></span>
                        </span>
                      ))}
                    </div>
                    {!inK ? <p className="mt-1 text-[10px]" style={{ color: C.dim }}>Outside top-k · not sent to the model</p> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* answer */}
        <section className="flex min-h-0 flex-col rounded-xl border" style={{ borderColor: C.line, background: C.panel }}>
          <p className="border-b px-3 py-2.5 text-[11px] font-semibold uppercase tracking-widest" style={{ borderColor: C.line, color: C.muted }}>Grounded answer</p>
          <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
            {!generating ? (
              <div className="space-y-2">{[80, 92, 60].map((w, i) => <div key={i} className="h-3 animate-pulse rounded" style={{ width: `${w}%`, background: C.line }} />)}</div>
            ) : (
              <div className="space-y-2.5 text-[13.5px] leading-relaxed">
                {Q.answer.map((a, i) => {
                  const words = a.text.split(" ");
                  const show = Math.max(0, Math.min(words.length, budget));
                  budget -= words.length;
                  if (show === 0) return null;
                  const supported = a.cite.every((c) => kept.has(c));
                  return (
                    <p key={i} style={{ opacity: supported ? 1 : 0.5 }}>
                      <span style={{ textDecoration: supported ? "none" : "line-through", textDecorationColor: C.bad }}>{words.slice(0, show).join(" ")}</span>
                      {show === words.length ? a.cite.map((c) => {
                        const n = ranked.findIndex((r) => r.id === c) + 1;
                        return (
                          <button key={c} type="button" onClick={() => setSel(c)} className="ml-1 rounded px-1 align-super font-mono text-[9.5px] font-semibold" style={{ fontFamily: MONO, background: supported ? "rgba(62,230,224,0.15)" : "rgba(255,90,90,0.15)", color: supported ? C.cyan : C.bad }}>
                            {n}
                          </button>
                        );
                      }) : <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse align-middle" style={{ background: C.lime }} />}
                      {!supported && show === words.length ? <span className="ml-1 text-[10.5px]" style={{ color: C.bad }}>source outside top-k · claim dropped</span> : null}
                    </p>
                  );
                })}
              </div>
            )}
            {done && stale ? (
              <p className="mt-3 rounded-lg border px-2.5 py-2 text-[11px]" style={{ borderColor: "rgba(255,181,71,0.4)", color: C.warn }}>
                Heads-up: “{stale.doc}” is in the context window. It’s outdated — turn rerank back on or lower α.
              </p>
            ) : null}
          </div>
          {done ? (
            <div className="grid grid-cols-3 gap-px border-t font-mono text-[10px]" style={{ fontFamily: MONO, borderColor: C.line, background: C.line }}>
              {[["faithfulness", Q.answer.every((a) => a.cite.every((c) => kept.has(c))) ? "0.97" : "0.71"], ["context tokens", String(k * 182)], ["cost", `$${(0.0004 + k * 0.00011).toFixed(4)}`]].map(([l, v]) => (
                <div key={l} className="px-2.5 py-2" style={{ background: C.panel }}><p style={{ color: C.dim }}>{l}</p><p className="font-semibold" style={{ color: C.ink }}>{v}</p></div>
              ))}
            </div>
          ) : null}
        </section>

        {/* source */}
        <section className="flex min-h-0 flex-col rounded-xl border" style={{ borderColor: C.line, background: C.panel }}>
          <p className="flex items-center gap-1.5 border-b px-3 py-2.5 text-[11px] font-semibold uppercase tracking-widest" style={{ borderColor: C.line, color: C.muted }}><FileText className="h-3.5 w-3.5" /> Source</p>
          <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
            <p className="font-mono text-[10.5px]" style={{ fontFamily: MONO, color: KBS.find((b) => b.id === selChunk.kb)!.color }}>{KBS.find((b) => b.id === selChunk.kb)!.name}</p>
            <p className="mt-1 text-[14px] font-semibold">{selChunk.doc}</p>
            <p className="text-[11px]" style={{ color: C.muted }}>{selChunk.section}</p>
            <div className="mt-3 space-y-2 text-[12.5px] leading-relaxed" style={{ color: C.muted }}>
              <p className="opacity-50">…</p>
              <p style={{ color: C.ink }}>
                {(() => { const i = Math.max(0, selChunk.text.indexOf(selChunk.hl)); const j = i + selChunk.hl.length; return (<>
                  {selChunk.text.slice(0, i)}
                  <mark className="rounded px-0.5" style={{ background: "rgba(198,244,50,0.22)", color: C.ink, boxShadow: `inset 0 -2px 0 ${C.lime}` }}>{selChunk.text.slice(i, j)}</mark>
                  {selChunk.text.slice(j)}
                </>); })()}
              </p>
              <p className="opacity-50">…</p>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-2 font-mono text-[10px]" style={{ fontFamily: MONO }}>
              {[["chunk", selChunk.id], ["tokens", String(40 + selChunk.text.length / 5 | 0)], ["overlap", "64 tok"], ["acl", selChunk.kb === "sec" ? "security-team" : "all-staff"]].map(([kk, v]) => (
                <div key={kk}><dt style={{ color: C.dim }}>{kk}</dt><dd style={{ color: C.ink }}>{v}</dd></div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
}

/* ───────────── Knowledge bases + ingestion ───────────── */

const INGEST = ["Upload", "Parse", "Chunk", "Embed", "Index"];

function KnowledgeBases({ active }: { active: boolean }) {
  const [jobs, setJobs] = useState([
    { name: "Remote work policy v3.pdf", kb: "hr", stage: 5, chunks: 64 },
    { name: "webhooks.md", kb: "api", stage: 5, chunks: 38 },
  ]);
  const [kb, setKb] = useState("api");
  const add = () => {
    const name = ["Incident response plan.pdf", "pagination.md", "Expense policy 2026.docx"][jobs.length % 3];
    setJobs((j) => [{ name, kb, stage: 0, chunks: 0 }, ...j]);
  };
  useEffect(() => {
    if (!active || !jobs.some((j) => j.stage < 5)) return;
    const id = window.setTimeout(() => setJobs((js) => js.map((j) => (j.stage < 5 ? { ...j, stage: j.stage + 1, chunks: j.stage + 1 >= 3 ? 20 + (j.name.length * 3) % 50 : 0 } : j))), 650);
    return () => window.clearTimeout(id);
  }, [jobs, active]);
  return (
    <div className="grid h-full grid-cols-[1fr_1.3fr] gap-4 p-4">
      <div className="space-y-3">
        {KBS.map((b) => (
          <button key={b.id} type="button" onClick={() => setKb(b.id)} className="w-full rounded-xl border p-4 text-left transition-colors" style={{ borderColor: kb === b.id ? b.color : C.line, background: C.panel }}>
            <div className="flex items-center gap-2"><Database className="h-4 w-4" style={{ color: b.color }} /><p className="text-[15px] font-semibold">{b.name}</p><span className="ml-auto font-mono text-[10px]" style={{ fontFamily: MONO, color: C.dim }}>synced {b.updated}</span></div>
            <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px]" style={{ fontFamily: MONO }}>
              <div><p style={{ color: C.dim }}>docs</p><p>{b.docs + jobs.filter((j) => j.kb === b.id && j.stage >= 5).length}</p></div>
              <div><p style={{ color: C.dim }}>chunks</p><p>{(b.chunks + jobs.filter((j) => j.kb === b.id && j.stage >= 5).reduce((a, j) => a + j.chunks, 0)).toLocaleString()}</p></div>
              <div><p style={{ color: C.dim }}>model</p><p className="truncate">{b.model}</p></div>
            </div>
            <div className="mt-3 flex h-6 items-end gap-[2px]" aria-hidden="true">
              {Array.from({ length: 36 }, (_, i) => <span key={i} className="flex-1 rounded-sm" style={{ height: `${25 + ((i * 37 + b.docs) % 70)}%`, background: b.color, opacity: 0.25 + ((i * 13) % 10) / 20 }} />)}
            </div>
          </button>
        ))}
      </div>
      <div className="flex min-h-0 flex-col rounded-xl border" style={{ borderColor: C.line, background: C.panel }}>
        <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: C.line }}>
          <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: C.muted }}>Ingestion jobs</p>
          <button type="button" onClick={add} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold" style={{ background: C.lime, color: C.bg }}><Upload className="h-3.5 w-3.5" /> Add document to {KBS.find((b) => b.id === kb)!.name}</button>
        </div>
        <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
          {jobs.map((j, i) => (
            <li key={i} className="rounded-lg border p-3" style={{ borderColor: C.line }}>
              <div className="flex items-center gap-2"><FileText className="h-4 w-4" style={{ color: KBS.find((b) => b.id === j.kb)!.color }} /><span className="font-medium">{j.name}</span>
                <span className="ml-auto font-mono text-[10.5px]" style={{ fontFamily: MONO, color: j.stage >= 5 ? C.lime : C.cyan }}>{j.stage >= 5 ? `indexed · ${j.chunks} chunks` : `${INGEST[j.stage]}…`}</span></div>
              <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                {INGEST.map((s, k) => (
                  <div key={s}>
                    <div className="h-1.5 overflow-hidden rounded-full" style={{ background: C.line }}><div className="h-full rounded-full transition-all duration-500" style={{ width: j.stage > k ? "100%" : j.stage === k ? "55%" : "0%", background: j.stage > k ? C.lime : C.cyan }} /></div>
                    <p className="mt-1 font-mono text-[9.5px]" style={{ fontFamily: MONO, color: j.stage > k ? C.ink : C.dim }}>{s}</p>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <p className="border-t px-4 py-2.5 font-mono text-[10.5px]" style={{ fontFamily: MONO, borderColor: C.line, color: C.dim }}>chunking: 512 tok · 64 overlap · headings kept · PII scrubbed before embedding</p>
      </div>
    </div>
  );
}

/* ───────────── Evaluations ───────────── */

const METRICS = [
  { k: "Faithfulness", v: 0.94, prev: 0.89, c: C.lime },
  { k: "Answer relevance", v: 0.91, prev: 0.9, c: C.cyan },
  { k: "Context precision", v: 0.86, prev: 0.78, c: C.magenta },
  { k: "Context recall", v: 0.88, prev: 0.84, c: C.warn },
];

function Evals() {
  const [running, setRunning] = useState(false);
  const [pct, setPct] = useState(100);
  const [cfg, setCfg] = useState<"a" | "b">("b");
  useEffect(() => {
    if (!running) return;
    if (pct >= 100) { setRunning(false); return; }
    const id = window.setTimeout(() => setPct((p) => Math.min(100, p + 4)), 60);
    return () => window.clearTimeout(id);
  }, [running, pct]);
  const factor = cfg === "a" ? 0.93 : 1;
  const cases = [
    { q: "Parental leave length", exp: "20 weeks", got: "20 weeks", ok: true },
    { q: "Search rate limit", exp: "600 / min", got: "600 / min", ok: true },
    { q: "Contractor prod access", exp: "No standing access", got: "No standing access", ok: true },
    { q: "Expense approval threshold", exp: "$500", got: cfg === "a" ? "$250 (2021 policy)" : "$500", ok: cfg !== "a" },
    { q: "Webhook retry count", exp: "5 retries", got: "5 retries", ok: true },
  ];
  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-lg border p-0.5 font-mono text-[11px]" style={{ fontFamily: MONO, borderColor: C.line }}>
          {([["a", "config A · vector only"], ["b", "config B · hybrid + rerank"]] as const).map(([id, l]) => (
            <button key={id} type="button" onClick={() => setCfg(id)} className="rounded-md px-3 py-1.5" style={{ background: cfg === id ? C.panel2 : "transparent", color: cfg === id ? C.lime : C.muted }}>{l}</button>
          ))}
        </div>
        <button type="button" onClick={() => { setPct(0); setRunning(true); }} disabled={running} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold disabled:opacity-60" style={{ background: C.lime, color: C.bg }}>
          {running ? <RotateCcw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} {running ? `Running ${pct}%` : "Run eval set (120 cases)"}
        </button>
        <span className="flex items-center gap-1.5 text-[11.5px]" style={{ color: C.muted }}><FlaskConical className="h-3.5 w-3.5" /> golden set · judged by a separate model + spot-checked by humans</span>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {METRICS.map((m) => {
          const v = m.v * factor * (pct / 100);
          return (
            <div key={m.k} className="rounded-xl border p-4" style={{ borderColor: C.line, background: C.panel }}>
              <p className="text-[11.5px]" style={{ color: C.muted }}>{m.k}</p>
              <p className="mt-1 font-mono text-[28px] font-semibold tabular-nums" style={{ fontFamily: MONO, color: m.c }}>{v.toFixed(2)}</p>
              <div className="mt-2 h-1.5 rounded-full" style={{ background: C.line }}><div className="h-full rounded-full" style={{ width: `${v * 100}%`, background: m.c, transition: "width .2s" }} /></div>
              <p className="mt-1.5 font-mono text-[10.5px]" style={{ fontFamily: MONO, color: v >= m.prev ? C.lime : C.bad }}>{v >= m.prev ? "▲" : "▼"} {(v - m.prev).toFixed(2)} vs last run</p>
            </div>
          );
        })}
      </div>
      <div className="rounded-xl border" style={{ borderColor: C.line, background: C.panel }}>
        <div className="grid grid-cols-[1.4fr_1fr_1.2fr_70px] gap-3 border-b px-4 py-2.5 font-mono text-[10.5px] uppercase" style={{ fontFamily: MONO, borderColor: C.line, color: C.dim }}>
          <span>case</span><span>expected</span><span>got</span><span>result</span>
        </div>
        {cases.map((c) => (
          <div key={c.q} className="grid grid-cols-[1.4fr_1fr_1.2fr_70px] gap-3 border-b px-4 py-2.5 text-[12.5px] last:border-0" style={{ borderColor: C.line, opacity: pct >= 100 ? 1 : 0.4 }}>
            <span>{c.q}</span><span style={{ color: C.muted }}>{c.exp}</span><span style={{ color: c.ok ? C.ink : C.bad }}>{c.got}</span>
            <span className="font-mono text-[11px] font-semibold" style={{ fontFamily: MONO, color: c.ok ? C.lime : C.bad }}>{c.ok ? "PASS" : "FAIL"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
