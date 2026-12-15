"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";

/**
 * Hero visual: "AI governance network". The shared AI Core sits inside a guardrail ring; agents
 * send requests in, tools are reached only through the ring. Pulses show three outcomes on a loop:
 * an allowed read, a write held for human approval, and an out-of-scope call blocked at the ring.
 * A switch shows what is built today versus designed.
 */
type P = { id: string; label: string; x: number; y: number; kind: "core" | "agent" | "tool" | "gate"; state: "built" | "designed" };

const NODES: P[] = [
  { id: "core", label: "Shared AI Core", x: 50, y: 50, kind: "core", state: "designed" },
  { id: "agent", label: "In-app agent", x: 16, y: 30, kind: "agent", state: "built" },
  { id: "profiles", label: "Assistant profiles", x: 16, y: 70, kind: "agent", state: "built" },
  { id: "a2a", label: "External agents · A2A", x: 50, y: 9, kind: "agent", state: "designed" },
  { id: "records", label: "Registered tools", x: 85, y: 30, kind: "tool", state: "designed" },
  { id: "mcp", label: "MCP servers", x: 85, y: 70, kind: "tool", state: "designed" },
  { id: "approve", label: "Human approval", x: 50, y: 91, kind: "gate", state: "built" },
];
const LINKS: [string, string][] = [["agent", "core"], ["profiles", "core"], ["a2a", "core"], ["core", "records"], ["core", "mcp"], ["core", "approve"]];

const SCENES = [
  { key: "read", say: "Read-only question → answered inside the agent's scope", path: ["agent", "core", "records"], tone: "var(--accent)" },
  { key: "write", say: "AI suggests a change → a person approves it before anything is written", path: ["agent", "core", "approve"], tone: "var(--warm)" },
  { key: "block", say: "Out-of-scope tool call → blocked at the guardrail", path: ["agent", "core", "ring"], tone: "var(--danger)" },
  { key: "mcp", say: "External system → reached via MCP with the user's own OAuth scope", path: ["profiles", "core", "mcp"], tone: "var(--accent-2)" },
] as const;

export default function GovernanceVisual() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState(0);
  const [showDesigned, setShowDesigned] = useState(true);
  const [flash, setFlash] = useState<string | null>(null);
  const byId = new Map(NODES.map((n) => [n.id, n]));
  const sc = SCENES[scene];

  useEffect(() => {
    const d = dot.current, box = root.current;
    if (!d || !box) return;
    if (prefersReducedMotion()) return;
    const pts = sc.path.map((id) => {
      if (id === "ring") return { x: 74, y: 20 };
      const n = byId.get(id)!;
      return { x: n.x, y: n.y };
    });
    const tl = gsap.timeline({ onComplete: () => setScene((s) => (s + 1) % SCENES.length) });
    tl.set(d, { left: `${pts[0].x}%`, top: `${pts[0].y}%`, opacity: 0, scale: 0.5 });
    tl.to(d, { opacity: 1, scale: 1, duration: 0.3 });
    pts.slice(1).forEach((p, k) => {
      tl.to(d, { left: `${p.x}%`, top: `${p.y}%`, duration: 0.9, ease: "power2.inOut" });
      if (k === pts.length - 2) tl.call(() => setFlash(sc.path[sc.path.length - 1]));
    });
    tl.to(d, { scale: sc.key === "block" ? 2.4 : 1.6, opacity: 0, duration: 0.6, ease: "power2.out" }, "+=0.5");
    tl.call(() => setFlash(null), [], "+=0.9");
    return () => { tl.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-x-5 top-11 z-10 flex items-center justify-between gap-3 sm:inset-x-7">
        <p key={sc.key} className="hv-in min-w-0 text-[12.5px] leading-snug text-ink/90">
          <span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ background: sc.tone }} />
          {sc.say}
        </p>
        <button type="button" onClick={() => setShowDesigned((v) => !v)} aria-pressed={!showDesigned} className="shrink-0 rounded-full border border-fg/15 px-2.5 py-1 font-mono text-[10px] text-muted hover:text-ink">
          {showDesigned ? "show built only" : "show designed"}
        </button>
      </div>

      <div className="absolute inset-x-4 bottom-[64px] top-[84px] sm:inset-x-8">
        {/* guardrail ring */}
        <div className={`gov-ring absolute left-1/2 top-1/2 aspect-square w-[58%] max-w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed transition-colors duration-300 ${flash === "ring" ? "!border-danger" : ""}`} style={{ borderColor: "color-mix(in srgb, var(--warm) 55%, transparent)" }} aria-hidden="true" />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 font-mono text-[9.5px] text-warm" style={{ marginTop: "min(-29%, -150px)" }}>guardrails · tenant scope · registry</span>

        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {LINKS.map(([a, b]) => {
            const p = byId.get(a)!, q = byId.get(b)!;
            const designed = p.state === "designed" || q.state === "designed";
            const active = sc.path.includes(a as never) && sc.path.includes(b as never);
            return (
              <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} vectorEffect="non-scaling-stroke" strokeWidth={active ? 2 : 1.2} strokeDasharray={designed ? "4 5" : undefined}
                style={{ stroke: active ? sc.tone : "var(--accent-2)", opacity: designed && !showDesigned ? 0.08 : active ? 0.95 : 0.35, transition: "opacity .4s, stroke .4s" }} />
            );
          })}
        </svg>

        {NODES.map((n) => {
          const dim = n.state === "designed" && !showDesigned;
          const hot = flash === n.id;
          return (
            <div key={n.id} className="absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500" style={{ left: `${n.x}%`, top: `${n.y}%`, opacity: dim ? 0.18 : 1 }}>
              {n.kind === "core" ? (
                <div className="grid h-[86px] w-[86px] place-items-center rounded-full border border-accent/60 bg-panel text-center shadow-[0_0_60px_rgb(var(--glow)/0.3)]">
                  <span className="text-[11.5px] font-semibold leading-tight">Shared<br />AI Core</span>
                  <span className="absolute inset-0 animate-ping rounded-full border border-accent/25 [animation-duration:3s]" />
                </div>
              ) : (
                <div className={`whitespace-nowrap rounded-xl border bg-panel/90 px-2.5 py-1.5 backdrop-blur transition-all duration-300 ${n.state === "designed" ? "border-dashed" : ""} ${hot ? "scale-110" : ""}`}
                  style={{ borderColor: hot ? sc.tone : n.kind === "gate" ? "var(--warm)" : n.kind === "tool" ? "var(--accent-2)" : "var(--accent)", boxShadow: hot ? `0 0 24px color-mix(in srgb, ${sc.tone} 45%, transparent)` : undefined }}>
                  <p className="text-[11px] font-semibold sm:text-[12px]">{n.label}</p>
                  <p className={`font-mono text-[9px] ${n.state === "built" ? "text-accent" : "text-warm"}`}>{hot && n.kind === "gate" ? "waiting for a decision" : n.state}</p>
                </div>
              )}
            </div>
          );
        })}

        <div ref={dot} className="pointer-events-none absolute z-20 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0" style={{ background: sc.tone, boxShadow: `0 0 16px 4px color-mix(in srgb, ${sc.tone} 60%, transparent)` }} aria-hidden="true" />
        {flash === "ring" ? <span className="hv-in absolute z-20 -translate-x-1/2 rounded-full bg-danger px-2 py-0.5 font-mono text-[9.5px] font-semibold text-bg" style={{ left: "74%", top: "13%" }}>BLOCKED</span> : null}
      </div>

      <div className="absolute inset-x-0 bottom-[62px] flex justify-center gap-1.5" aria-hidden="true">
        {SCENES.map((s, k) => <span key={s.key} className={`h-1 rounded-full transition-all duration-500 ${k === scene ? "w-6 bg-accent" : "w-1.5 bg-fg/20"}`} />)}
      </div>
    </div>
  );
}
