"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useBoxSize } from "@final/lib/useBoxSize";
import { adrs } from "@final/lib/content";
import { prefersReducedMotion } from "@final/lib/gsap";

/**
 * Hero visual: "Architecture evolution", drawn as a blueprint.
 * A slider walks the Solar IoT platform from where it started to 30,000+ devices, one real
 * decision (ADR-001…004) at a time. Components split, move and reconnect between steps.
 */
type N = { id: string; label: string; sub: string; x: number; y: number; tone?: "accent" | "accent2" | "warm" | "muted" };
type Stage = { key: string; title: string; adr?: string; nodes: N[]; edges: [string, string][]; badge?: string };

const dev: N = { id: "dev", label: "Solar sites", sub: "MQTT", x: 9, y: 24, tone: "muted" };
const iot: N = { id: "iot", label: "IoT Core", sub: "ingest", x: 26, y: 50 };
const sqs: N = { id: "sqs", label: "SQS", sub: "buffer", x: 43, y: 50, tone: "accent" };
const pg = (sub: string): N => ({ id: "pg", label: "PostgreSQL", sub, x: 86, y: 54, tone: "accent2" });
const svc = (id: string, label: string, y: number): N => ({ id, label, sub: "λ service", x: 64, y, tone: "accent" });

const STAGES: Stage[] = [
  {
    key: "start",
    title: "Where it started",
    nodes: [dev, { ...iot, x: 30 }, { id: "mono", label: "2 all-in-one λ", sub: "30+ & 21+ jobs, via SNS", x: 56, y: 50, tone: "warm" }, pg("updates + triggers")],
    edges: [["dev", "iot"], ["iot", "mono"], ["mono", "pg"]],
  },
  {
    key: "split",
    title: "Split by message type",
    adr: "ADR-001",
    nodes: [dev, iot, sqs, svc("tel", "Telemetry", 26), svc("cfg", "Commands", 50), svc("wl", "Config · State", 74), pg("updates + triggers")],
    edges: [["dev", "iot"], ["iot", "sqs"], ["sqs", "tel"], ["sqs", "cfg"], ["sqs", "wl"], ["tel", "pg"], ["cfg", "pg"], ["wl", "pg"]],
  },
  {
    key: "insert",
    title: "Insert-only writes",
    adr: "ADR-002",
    badge: "60%+ faster database",
    nodes: [dev, iot, sqs, svc("tel", "Telemetry", 26), svc("cfg", "Commands", 50), svc("wl", "Config · State", 74), pg("insert-only rows")],
    edges: [["dev", "iot"], ["iot", "sqs"], ["sqs", "tel"], ["sqs", "cfg"], ["sqs", "wl"], ["tel", "pg"], ["cfg", "pg"], ["wl", "pg"]],
  },
  {
    key: "pubsub",
    title: "Real-time without triggers",
    adr: "ADR-003",
    nodes: [dev, iot, sqs, svc("tel", "Telemetry", 26), svc("cfg", "Commands", 50), svc("wl", "Config · State", 74), pg("insert-only rows"), { id: "redis", label: "Redis", sub: "Pub/Sub", x: 86, y: 16, tone: "warm" }],
    edges: [["dev", "iot"], ["iot", "sqs"], ["sqs", "tel"], ["sqs", "cfg"], ["sqs", "wl"], ["tel", "pg"], ["cfg", "pg"], ["wl", "pg"], ["tel", "redis"]],
  },
  {
    key: "locks",
    title: "Locks, cache and observability",
    adr: "ADR-004",
    badge: "40% faster Lambdas",
    nodes: [dev, iot, sqs, svc("tel", "Telemetry", 26), svc("cfg", "Commands", 50), svc("wl", "Config · State", 74), pg("insert-only rows"), { id: "redis", label: "Redis", sub: "locks · cache · Pub/Sub", x: 86, y: 16, tone: "warm" }, { id: "cw", label: "CloudWatch", sub: "metrics · RCA", x: 43, y: 84, tone: "muted" }],
    edges: [["dev", "iot"], ["iot", "sqs"], ["sqs", "tel"], ["sqs", "cfg"], ["sqs", "wl"], ["tel", "pg"], ["cfg", "pg"], ["wl", "pg"], ["tel", "redis"], ["cfg", "redis"], ["wl", "redis"], ["sqs", "cw"]],
  },
];

const TONE = { accent: "var(--accent)", accent2: "var(--accent-2)", warm: "var(--warm)", muted: "var(--muted)" };
const ALL_IDS = Array.from(new Set(STAGES.flatMap((s) => s.nodes.map((n) => n.id))));

export default function EvolutionVisual() {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const area = useRef<HTMLDivElement>(null);
  const { w, h } = useBoxSize(area);
  const st = STAGES[i];
  const adr = st.adr ? adrs.find((a) => a.id === st.adr) : undefined;

  useEffect(() => {
    if (prefersReducedMotion()) setPlaying(false);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setI((v) => (v + 1) % STAGES.length), i === STAGES.length - 1 ? 5200 : 3400);
    return () => clearTimeout(t);
  }, [i, playing]);

  const byId = new Map(st.nodes.map((n) => [n.id, n]));
  // A node that isn't in this step keeps the position it has in the nearest step that has it,
  // so it fades out where it was (or fades in where it will be).
  const origin = (id: string): N | undefined => {
    for (let d = 1; d < STAGES.length; d++) {
      const back = STAGES[i - d]?.nodes.find((n) => n.id === id);
      if (back) return back;
      const fwd = STAGES[i + d]?.nodes.find((n) => n.id === id);
      if (fwd) return fwd;
    }
    return undefined;
  };

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* blueprint grid */}
      <div className="bp-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />

      <div className="absolute inset-x-5 top-12 flex items-start justify-between gap-3 sm:inset-x-7">
        <div key={st.key} className="hv-in min-w-0">
          <p className="font-mono text-[10.5px] text-accent">{st.adr ?? "BASELINE"} · STEP {i + 1}/{STAGES.length}</p>
          <p className="mt-1 text-[15px] font-semibold tracking-[-0.01em]">{st.title}</p>
          <p className="mt-1 max-w-[46ch] text-[12px] leading-snug text-muted">{adr ? adr.decision : "One function for every workload, writing with updates and database triggers."}</p>
        </div>
        {st.badge ? <span key={st.badge} className="hv-in shrink-0 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 font-mono text-[10.5px] text-accent">{st.badge}</span> : null}
      </div>

      {/* drawing */}
      <div ref={area} className="absolute inset-x-4 bottom-[132px] top-[128px] sm:inset-x-6">
        <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${w || 1} ${h || 1}`} aria-hidden="true">
          {st.edges.map(([a, b]) => {
            const p = byId.get(a)!, q = byId.get(b)!;
            return <line key={`${st.key}-${a}-${b}-${w}`} x1={(p.x / 100) * w} y1={(p.y / 100) * h} x2={(q.x / 100) * w} y2={(q.y / 100) * h} pathLength={1} className="evo-edge" style={{ stroke: "var(--accent-2)" }} />;
          })}
        </svg>
        {ALL_IDS.map((id) => {
          const n = byId.get(id);
          const o = n ?? origin(id);
          if (!o) return null;
          const on = !!n;
          return (
            <div
              key={id}
              className="evo-node absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${o.x}%`, top: `${o.y}%`, opacity: on ? 1 : 0, scale: on ? "1" : "0.6", pointerEvents: on ? "auto" : "none" }}
            >
              <div className="relative whitespace-nowrap rounded-md border bg-panel/90 px-1.5 py-1 backdrop-blur sm:px-2.5 sm:py-1.5" style={{ borderColor: `color-mix(in srgb, ${TONE[o.tone ?? "muted"]} 55%, transparent)` }}>
                <span className="bp-tick bp-tl" /><span className="bp-tick bp-br" />
                <p className="text-[10px] font-semibold leading-tight sm:text-[12.5px]">{o.label}</p>
                <p key={o.sub} className="hv-in hidden font-mono text-[9.5px] text-muted sm:block">{o.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* dimension line + slider */}
      <div className="absolute inset-x-5 bottom-[66px] sm:inset-x-7">
        <div className="flex items-center justify-between font-mono text-[10px] text-dim">
          <span>baseline</span>
          <span className="text-accent">30,000+ devices · 3–4M msgs / day</span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <button type="button" onClick={() => (i === STAGES.length - 1 && !playing ? (setI(0), setPlaying(true)) : setPlaying((p) => !p))} aria-label={playing ? "Pause" : "Play"} className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-fg/15 text-muted hover:text-ink">
            {playing ? <Pause className="h-3.5 w-3.5" /> : i === STAGES.length - 1 ? <RotateCcw className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <div className="relative flex-1">
            <input
              type="range"
              min={0}
              max={STAGES.length - 1}
              step={1}
              value={i}
              onChange={(e) => { setPlaying(false); setI(Number(e.target.value)); }}
              aria-label="Architecture step"
              className="evo-range w-full"
              style={{ ["--p" as string]: `${(i / (STAGES.length - 1)) * 100}%` }}
            />
            <div className="pointer-events-none mt-1 flex justify-between font-mono text-[9.5px] text-dim">
              {STAGES.map((s, k) => <span key={s.key} className={k === i ? "text-accent" : ""}>{s.adr ? s.adr.replace("ADR-00", "0") : "00"}</span>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
