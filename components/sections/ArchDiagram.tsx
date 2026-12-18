"use client";

import { AlertTriangle, Check, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, ShieldCheck, Zap } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Segmented from "@/components/ui/Segmented";
import { SampleTag, T } from "@/components/ui/Sample";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { clean, isSample, keep, visible, tagLabel } from "@/lib/sample";
import type { ArchFailure, ArchFlow, ArchNode, ArchSystem } from "@/lib/content";

const W = 1000, H = 460;
const KIND: Record<NonNullable<ArchNode["kind"]> | "default", string> = {
  default: "border-fg/15 text-ink",
  edge: "border-fg/15 text-muted",
  core: "border-accent/50 text-ink shadow-[0_0_30px_rgb(var(--glow)/0.15)]",
  store: "border-accent-2/50 text-ink shadow-[0_0_30px_rgb(var(--glow-2)/0.15)]",
  ai: "border-warm/60 text-ink shadow-[0_0_30px_rgb(var(--glow-warm)/0.18)]",
};

type Mode = "explore" | "flow" | "fail";
type View = "after" | "before";

export function StatusBadge({ state, className = "" }: { state: "built" | "designed"; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-1.5 py-px font-mono text-[9px] font-medium uppercase tracking-wider ${state === "built" ? "bg-accent/15 text-accent" : "border border-dashed border-warm/60 text-warm"} ${className}`}>
      <span className={`h-1 w-1 rounded-full ${state === "built" ? "bg-accent" : "bg-warm"}`} />
      {state}
    </span>
  );
}

/** Point on the same cubic curve the edges are drawn with. */
function bez(p: ArchNode, q: ArchNode, t: number) {
  const mx = (p.x + q.x) / 2, u = 1 - t;
  const x = u * u * u * p.x + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * q.x;
  const y = u * u * u * p.y + 3 * u * u * t * p.y + 3 * u * t * t * q.y + t * t * t * q.y;
  return { x, y };
}
const ekey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/**
 * Interactive system diagram.
 * - Explore: select any component to read the decision behind it.
 * - Replay flow: a packet travels a real request path, hop by hop, with narration.
 * - What if it fails: knock a component out and see the blast radius and the mitigation.
 * - Before / after: the architecture this one replaced.
 */
export default function ArchDiagram({ sys, compact = false }: { sys: ArchSystem; compact?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const packet = useRef<SVGGElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  const flows = sys.flows ?? [];
  const failures = keep(sys.failures, (f) => f.mitigation);
  const [view, setView] = useState<View>("after");
  const [mode, setMode] = useState<Mode>("explore");
  const [flowId, setFlowId] = useState(flows[0]?.id ?? "");
  const [hop, setHop] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [failId, setFailId] = useState(failures[0]?.node ?? "");

  const nodes = view === "before" && sys.before ? sys.before.nodes : sys.nodes;
  const edges = view === "before" && sys.before ? sys.before.edges : sys.edges;
  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const defaultSel = nodes.find((n) => n.kind === "core")?.id ?? nodes[0].id;
  const [sel, setSel] = useState<string>(defaultSel);
  const node = byId.get(sel) ?? byId.get(defaultSel)!;
  const hasStatus = nodes.some((n) => n.status);

  const flow: ArchFlow | undefined = flows.find((f) => f.id === flowId);
  const fail: ArchFailure | undefined = failures.find((f) => f.node === failId);
  const notes = keep(sys.edgeNotes, (n) => n.text);
  const noteFor = (a: string, b: string) => notes.find((n) => ekey(n.a, n.b) === ekey(a, b));

  // Entrance animation whenever the system or before/after view changes.
  useEffect(() => {
    if (!stage.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".arch-node", { opacity: 0, scale: 0.94, y: 6, transition: "none" }, { opacity: 1, scale: 1, y: 0, duration: 0.9, stagger: 0.035, ease: "power3.out", clearProps: "opacity,scale,transform,transition" });
      gsap.fromTo(".arch-edge", { opacity: 0 }, { opacity: 1, duration: 1.1, stagger: 0.03, delay: 0.25, ease: "power2.out" });
      gsap.fromTo(".arch-note", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, delay: 0.55, ease: "power3.out" });
      gsap.fromTo(".arch-step", { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.7, stagger: 0.04, ease: "power3.out" });
    }, stage);
    return () => ctx.revert();
  }, [sys.id, view]);

  // ----- Flow replay ------------------------------------------------------
  const stop = useCallback(() => {
    tl.current?.kill();
    tl.current = null;
    setPlaying(false);
  }, []);

  const placePacket = useCallback(
    (i: number, t = 1) => {
      const h = flow?.hops[i];
      const g = packet.current;
      if (!h || !g) return;
      const p = byId.get(h.from), q = byId.get(h.to);
      if (!p || !q) return;
      const pt = bez(p, q, t);
      g.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
      g.style.opacity = "1";
    },
    [flow, byId],
  );

  const play = useCallback(
    (from = 0) => {
      stop();
      if (!flow) return;
      if (prefersReducedMotion()) {
        setHop(from);
        placePacket(from);
        return;
      }
      const t = gsap.timeline({ onComplete: () => setPlaying(false) });
      flow.hops.forEach((h, i) => {
        if (i < from) return;
        const prev = flow.hops[i - 1];
        const jump = !prev || prev.to !== h.from || i === from;
        const proxy = { t: 0 };
        t.call(() => setHop(i));
        if (jump && packet.current) t.fromTo(packet.current, { opacity: 0 }, { opacity: 1, duration: 0.25, onStart: () => placePacket(i, 0) });
        t.to(proxy, { t: 1, duration: 0.85, ease: "power2.inOut", onUpdate: () => placePacket(i, proxy.t) });
        t.to({}, { duration: 1.7 });
      });
      tl.current = t;
      setPlaying(true);
    },
    [flow, placePacket, stop],
  );

  const go = (i: number) => {
    if (!flow) return;
    const n = Math.max(0, Math.min(flow.hops.length - 1, i));
    stop();
    setHop(n);
    requestAnimationFrame(() => placePacket(n));
  };

  useEffect(() => stop, [stop]);
  // Entering flow mode (or picking another flow) starts the replay; leaving it stops and resets.
  useEffect(() => {
    if (mode === "flow") play(0);
    else {
      stop();
      setHop(-1);
    }
    // play/stop are stable for a given flow; re-running on them would restart mid-replay.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, flowId]);

  const changeMode = (m: Mode) => {
    setMode(m);
    if (m === "fail" && failId) requestAnimationFrame(() => shake(failId));
  };
  const changeFlow = (id: string) => {
    setFlowId(id);
    setHop(-1);
  };

  // ----- Failure simulation ----------------------------------------------
  const shake = (id: string) => {
    if (prefersReducedMotion() || !stage.current) return;
    const el = stage.current.querySelector(`[data-node="${id}"]`);
    if (el) gsap.fromTo(el, { x: -6 }, { x: 0, duration: 0.6, ease: "elastic.out(1.2,0.25)" });
  };
  const pickFail = (id: string) => {
    setFailId(id);
    shake(id);
  };

  const changeView = (v: View) => {
    setView(v);
    setMode("explore");
    const list = v === "before" && sys.before ? sys.before.nodes : sys.nodes;
    setSel(list.find((n) => n.kind === "core")?.id ?? list[0].id);
  };

  // ----- Per-node / per-edge state ----------------------------------------
  const cur = mode === "flow" && flow && hop >= 0 ? flow.hops[hop] : undefined;
  const visited = new Set<string>();
  const visitedEdges = new Set<string>();
  if (mode === "flow" && flow) flow.hops.slice(0, Math.max(hop, 0) + 1).forEach((h) => { visited.add(h.from); visited.add(h.to); visitedEdges.add(ekey(h.from, h.to)); });
  const inFlow = new Set<string>(flow ? flow.hops.flatMap((h) => [h.from, h.to]) : []);
  const affected = new Set(mode === "fail" && fail ? fail.affects ?? [] : []);

  const nodeState = (n: ArchNode) => {
    if (mode === "flow") {
      if (cur && (n.id === cur.from || n.id === cur.to)) return "hot";
      if (visited.has(n.id)) return "seen";
      return inFlow.has(n.id) ? "idle" : "dim";
    }
    if (mode === "fail" && fail) {
      if (n.id === fail.node) return "down";
      if (affected.has(n.id)) return "hurt";
      return "ok";
    }
    return n.id === node.id ? "sel" : "ok";
  };
  const NODE_STATE: Record<string, string> = {
    sel: "!border-accent ring-2 ring-accent/30",
    hot: "!border-accent ring-4 ring-accent/25 scale-[1.06]",
    seen: "!border-accent/60",
    idle: "opacity-80",
    dim: "opacity-35",
    down: "!border-danger !bg-danger/10 ring-4 ring-danger/20",
    hurt: "!border-warm ring-2 ring-warm/25",
    ok: "",
  };

  const linkedSel = (a: string, b: string) => a === node.id || b === node.id;

  const modeOptions = [
    { id: "explore" as Mode, label: "Explore" },
    { id: "flow" as Mode, label: <><Play className="h-3.5 w-3.5" /> <span>Replay<span className="hidden sm:inline"> a request</span></span></>, disabled: !flows.length || view === "before", title: view === "before" ? "Flows describe the current architecture" : undefined },
    { id: "fail" as Mode, label: <><Zap className="h-3.5 w-3.5" /><span><span className="sm:hidden">Failures</span><span className="hidden sm:inline">What if it fails?</span></span></>, disabled: !failures.length || view === "before", title: view === "before" ? "Failure modes describe the current architecture" : undefined },
  ];

  return (
    <div ref={stage} className="grid gap-4">
      <div className="glass relative overflow-hidden rounded-[28px] p-5 sm:p-8">
        {!compact && (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] text-accent">{sys.source.toUpperCase()}</p>
              <h3 className="mt-2 text-[clamp(22px,2.2vw,30px)] font-semibold tracking-[-0.03em]">{sys.title}</h3>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted">{sys.summary}</p>
          </div>
        )}

        {/* Toolbar */}
        <div className={`flex flex-wrap items-center justify-between gap-3 ${compact ? "" : "mt-6"}`}>
          <Segmented label="Diagram mode" size="sm" options={modeOptions} value={mode} onChange={changeMode} />
          {sys.before ? (
            <Segmented
              label="Before or after"
              size="sm"
              options={[{ id: "before" as View, label: sys.before.labels?.[0] ?? "Before" }, { id: "after" as View, label: sys.before.labels?.[1] ?? "After" }]}
              value={view}
              onChange={changeView}
            />
          ) : null}
        </div>

        {mode === "flow" && flows.length > 1 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {flows.map((f) => (
              <button key={f.id} type="button" onClick={() => changeFlow(f.id)} aria-pressed={f.id === flowId} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors ${f.id === flowId ? "border-accent text-ink" : "border-fg/10 text-muted hover:text-ink"}`}>
                {f.label}{f.state ? <StatusBadge state={f.state} /> : null}
              </button>
            ))}
          </div>
        ) : null}
        {mode === "fail" ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {failures.map((f) => (
              <button key={f.node} type="button" onClick={() => pickFail(f.node)} aria-pressed={f.node === failId} className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors ${f.node === failId ? "border-danger text-ink" : "border-fg/10 text-muted hover:text-ink"}`}>
                <Zap className={`h-3 w-3 ${f.node === failId ? "text-danger" : ""}`} /> {byId.get(f.node)?.label ?? f.node} fails
              </button>
            ))}
          </div>
        ) : null}

        {hasStatus && mode === "explore" && view === "after" && (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">
            <span className="font-mono text-[11px] text-dim">LEGEND</span>
            <span className="flex items-center gap-2"><StatusBadge state="built" /> built</span>
            <span className="flex items-center gap-2"><StatusBadge state="designed" /> designed, not yet implemented</span>
          </div>
        )}
        {view === "before" ? (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-dashed border-warm/60 px-3 py-1 font-mono text-[11px] text-warm">{sys.before?.banner ?? "BEFORE · the architecture this replaced"}</p>
        ) : null}

        {/* Desktop / tablet: spatial diagram */}
        <div className="relative mt-6 hidden md:block" style={{ aspectRatio: `${W} / ${H}` }}>
          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <radialGradient id={`pk-${sys.id}`}>
                <stop offset="0%" style={{ stopColor: "var(--accent)", stopOpacity: 0.9 }} />
                <stop offset="100%" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
              </radialGradient>
            </defs>
            {edges.map(([a, b]) => {
              const p = byId.get(a), q = byId.get(b);
              if (!p || !q) return null;
              const mx = (p.x + q.x) / 2;
              const d = `M ${p.x} ${p.y} C ${mx} ${p.y}, ${mx} ${q.y}, ${q.x} ${q.y}`;
              const planned = p.status === "designed" || q.status === "designed";
              const k = ekey(a, b);
              let stroke = "var(--accent-2)", op = 0.4, w = 1.4, anim = !planned, dash: string | undefined = planned ? "3 6" : undefined;
              if (mode === "explore") {
                if (linkedSel(a, b)) { stroke = planned ? "var(--warm)" : "var(--accent)"; op = 0.95; w = 2; }
              } else if (mode === "flow") {
                const isCur = cur && ekey(cur.from, cur.to) === k;
                if (isCur) { stroke = "var(--accent)"; op = 1; w = 2.6; anim = true; }
                else if (visitedEdges.has(k)) { stroke = "var(--accent)"; op = 0.55; w = 1.8; anim = false; }
                else { op = 0.12; anim = false; }
              } else if (mode === "fail" && fail) {
                if (a === fail.node || b === fail.node) { stroke = "var(--danger)"; op = 0.9; w = 1.8; anim = false; dash = "2 5"; }
                else if (affected.has(a) || affected.has(b)) { stroke = "var(--warm)"; op = 0.55; }
              }
              return (
                <g key={k} className="arch-edge">
                  <path d={d} fill="none" style={{ stroke: "color-mix(in srgb, var(--fg) 12%, transparent)" }} strokeWidth="1.5" strokeDasharray={planned ? "3 6" : undefined} />
                  <path d={d} fill="none" style={{ stroke, transition: "stroke-opacity .4s, stroke-width .4s" }} strokeOpacity={op} strokeWidth={w} strokeDasharray={dash} className={anim && !dash ? "edge-flow" : undefined} />
                </g>
              );
            })}
            {mode === "flow" ? (
              <g ref={packet} style={{ opacity: 0 }}>
                <circle r="22" fill={`url(#pk-${sys.id})`} />
                <circle r="5.5" style={{ fill: "var(--accent)" }} />
                <circle r="2.5" style={{ fill: "var(--bg)" }} />
              </g>
            ) : null}
          </svg>

          {view === "after" &&
            notes.map((n) => {
              const p = byId.get(n.a), q = byId.get(n.b);
              if (!p || !q) return null;
              return (
                <span
                  key={ekey(n.a, n.b)}
                  className={`arch-note pointer-events-none absolute z-[5] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border bg-bg/90 px-2 py-0.5 font-mono text-[10px] text-ink/80 backdrop-blur ${isSample(n.text) ? "border-dashed border-warm/60" : "border-accent/30"} ${mode === "fail" ? "opacity-40" : ""}`}
                  style={{ left: `${((p.x + q.x) / 2 / W) * 100}%`, top: `calc(${((p.y + q.y) / 2 / H) * 100}% - ${Math.abs(p.y - q.y) < 40 ? 42 : 14}px)` }}
                >
                  {clean(n.text)}{isSample(n.text) ? <span className="ml-1 text-warm">·S</span> : null}
                </span>
              );
            })}

          {nodes.map((n) => {
            const st = nodeState(n);
            return (
              <button
                key={n.id}
                type="button"
                data-node={n.id}
                onClick={() => (mode === "fail" && failures.some((f) => f.node === n.id) ? pickFail(n.id) : (setMode("explore"), setSel(n.id)))}
                onMouseEnter={() => mode === "explore" && setSel(n.id)}
                aria-pressed={mode === "explore" ? n.id === node.id : undefined}
                className={`arch-node absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-xl border bg-panel/95 px-3 py-2 text-left backdrop-blur transition-[border-color,transform,box-shadow,opacity] duration-300 hover:-translate-y-[55%] ${KIND[n.kind ?? "default"]} ${n.status === "designed" ? "border-dashed" : ""} ${NODE_STATE[st]}`}
                style={{ left: `${(n.x / W) * 100}%`, top: `${(n.y / H) * 100}%` }}
              >
                {n.status ? <span className="absolute -right-2 -top-2.5 rounded-full bg-panel"><StatusBadge state={n.status} /></span> : null}
                {st === "down" ? <span className="absolute -left-2 -top-2.5 rounded-full bg-danger px-1.5 py-px font-mono text-[9px] font-semibold uppercase text-bg">down</span> : null}
                {st === "hurt" ? <span className="absolute -left-2 -top-2.5 rounded-full bg-warm px-1.5 py-px font-mono text-[9px] font-semibold uppercase text-bg">feels it</span> : null}
                <span className={`block text-[13px] font-semibold ${st === "down" ? "line-through decoration-danger/70" : ""}`}>{n.label}</span>
                <span className="block font-mono text-[10px] text-muted">{n.sub}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile: the same system as ordered steps */}
        <ol className="mt-6 space-y-2 md:hidden">
          {nodes.map((n, i) => {
            const st = nodeState(n);
            return (
              <li key={n.id} className="arch-step">
                <button
                  type="button"
                  onClick={() => (mode === "fail" && failures.some((f) => f.node === n.id) ? pickFail(n.id) : (setMode("explore"), setSel(n.id)))}
                  aria-pressed={mode === "explore" ? n.id === node.id : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${st === "sel" || st === "hot" ? "border-accent bg-accent/10" : st === "down" ? "border-danger bg-danger/10" : st === "hurt" ? "border-warm/70" : st === "seen" ? "border-accent/40" : "border-fg/10"} ${st === "dim" ? "opacity-40" : ""}`}
                >
                  <span className="font-mono text-xs text-dim">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1"><span className="block text-sm font-semibold">{n.label}</span><span className="block font-mono text-[10px] text-muted">{n.sub}</span></span>
                  {st === "down" ? <span className="font-mono text-[10px] text-danger">DOWN</span> : st === "hurt" ? <span className="font-mono text-[10px] text-warm">FEELS IT</span> : n.status ? <StatusBadge state={n.status} /> : null}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Detail panel */}
      <aside key={`${mode}-${view}`} className="arch-panel glass rounded-[28px] p-7 md:p-9" aria-live="polite">
        {mode === "flow" && flow ? (
          <FlowPanel flow={flow} hop={hop} playing={playing} onPlay={() => play(hop >= 0 && hop < flow.hops.length - 1 ? hop : 0)} onPause={stop} onGo={go} onRestart={() => play(0)} byId={byId} />
        ) : mode === "fail" && fail ? (
          <div className="grid gap-8 md:grid-cols-[1fr_300px]">
            <div>
              <p className="font-mono text-[11px] text-danger">FAILURE DRILL</p>
              <h4 className="mt-3 text-2xl font-semibold tracking-[-0.03em]">If {byId.get(fail.node)?.label} fails</h4>
              <p className="mt-5 flex gap-3 leading-relaxed text-ink/85"><AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-warm" /><span><T s={fail.impact} /></span></p>
              <p className="mt-4 flex gap-3 leading-relaxed text-ink/85"><ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-accent" /><span><T s={fail.mitigation} /></span></p>
            </div>
            <div>
              <p className="font-mono text-[11px] text-dim">FEELS IT</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {(fail.affects ?? []).map((id) => (
                  <li key={id} className="rounded-full border border-warm/50 px-3 py-1.5 text-xs text-ink/85">{byId.get(id)?.label ?? id}</li>
                ))}
              </ul>
              <p className="mt-6 font-mono text-[11px] text-dim">UNAFFECTED</p>
              <p className="mt-2 text-sm text-muted">{nodes.length - 1 - (fail.affects?.length ?? 0)} other components keep working.</p>
            </div>
          </div>
        ) : (
          // Every component's details share one grid cell and only the selected one is visible, so
          // the panel keeps the height of the longest entry. Hovering the diagram while the page
          // scrolls then never changes the page height (which used to shift every section below).
          <div className="grid">
            {nodes.map((n) => (
              <div key={n.id} style={{ gridArea: "1 / 1" }} className={n.id === node.id ? "" : "invisible"} aria-hidden={n.id === node.id ? undefined : true}>
              <div className="grid gap-8 md:grid-cols-[1fr_320px]">
                <div>
                  {view === "before" && sys.before ? (
                    <div className="mb-8 grid gap-3 sm:grid-cols-2">
                      <p className="rounded-2xl border border-dashed border-warm/50 p-4 text-sm leading-relaxed text-ink/85"><T s={sys.before.summary} /></p>
                      <p className="rounded-2xl border border-accent/40 bg-accent/5 p-4 text-sm leading-relaxed text-ink/85"><T s={sys.before.afterSummary} /></p>
                    </div>
                  ) : null}
                  <p className="font-mono text-[11px] text-dim">SELECTED COMPONENT</p>
                  <h4 className="mt-3 flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-[-0.03em]">
                    {n.label}
                    <span className="font-mono text-xs font-normal text-accent">{n.sub}</span>
                    {n.status ? <StatusBadge state={n.status} /> : null}
                  </h4>
                  <p className="mt-4 max-w-2xl leading-relaxed text-ink/85">{visible(n.detail) ? <T s={n.detail} /> : null}</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-dim">CONNECTS TO</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {edges.filter(([a, b]) => a === n.id || b === n.id).map(([a, b]) => {
                      const other = byId.get(a === n.id ? b : a)!;
                      const note = view === "after" ? noteFor(a, b) : undefined;
                      return (
                        <li key={`${a}-${b}`}>
                          <button type="button" onClick={() => setSel(other.id)} className="rounded-full border border-fg/10 px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent hover:text-ink">
                            {other.label}{note ? <span className="ml-1.5 font-mono text-[10px] text-accent">{clean(note.text)}</span> : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}

function FlowPanel({ flow, hop, playing, onPlay, onPause, onGo, onRestart, byId }: { flow: ArchFlow; hop: number; playing: boolean; onPlay: () => void; onPause: () => void; onGo: (i: number) => void; onRestart: () => void; byId: Map<string, ArchNode> }) {
  const i = Math.max(hop, 0);
  const h = flow.hops[i];
  const done = hop === flow.hops.length - 1 && !playing;
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_340px]">
      <div>
        <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-accent">REQUEST REPLAY · {flow.label.toUpperCase()} {flow.state ? <StatusBadge state={flow.state} /> : null}</p>
        <p className="mt-4 font-mono text-xs text-dim">
          Step {String(i + 1).padStart(2, "0")} / {String(flow.hops.length).padStart(2, "0")} · {byId.get(h.from)?.label} → {byId.get(h.to)?.label}
        </p>
        <p key={hop} className="flow-say mt-3 min-h-[3.4em] max-w-2xl text-[clamp(18px,1.6vw,22px)] leading-snug text-ink"><T s={h.say} /></p>
        <div className="mt-6 h-1 overflow-hidden rounded-full bg-fg/[0.08]">
          <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${((i + 1) / flow.hops.length) * 100}%` }} />
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => onGo(i - 1)} disabled={i === 0} aria-label="Previous step" className="rounded-full border border-fg/10 p-2 text-muted hover:text-ink disabled:opacity-30"><ChevronLeft className="h-4 w-4" /></button>
          {playing ? (
            <button type="button" onClick={onPause} className="flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-bg"><Pause className="h-4 w-4" /> Pause</button>
          ) : done ? (
            <button type="button" onClick={onRestart} className="flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-bg"><RotateCcw className="h-4 w-4" /> Replay</button>
          ) : (
            <button type="button" onClick={onPlay} className="flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-bg"><Play className="h-4 w-4" /> Play</button>
          )}
          <button type="button" onClick={() => onGo(i + 1)} disabled={i === flow.hops.length - 1} aria-label="Next step" className="rounded-full border border-fg/10 p-2 text-muted hover:text-ink disabled:opacity-30"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      <ol className="space-y-1">
        {flow.hops.map((s, k) => (
          <li key={k}>
            <button type="button" onClick={() => onGo(k)} className={`flex w-full items-start gap-3 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${k === hop ? "bg-accent/10 text-ink" : k < hop ? "text-ink/70" : "text-muted hover:text-ink"}`}>
              <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] ${k <= hop ? "border-accent bg-accent text-bg" : "border-fg/20"}`}>{k < hop ? <Check className="h-2.5 w-2.5" /> : k + 1}</span>
              <span>{byId.get(s.from)?.label} → {byId.get(s.to)?.label}{isSample(s.say) ? <SampleTag label={tagLabel(s.say)} /> : null}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
