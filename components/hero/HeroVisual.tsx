"use client";

import { ChevronLeft, ChevronRight, LayoutGrid, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import HeroCanvas from "@/components/sections/HeroCanvas";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { siteSettings } from "@/lib/content";

// Only the visual on screen is loaded and running.
const AgentVisual = dynamic(() => import("@/components/hero/AgentVisual"), { ssr: false });
const OrbitVisual = dynamic(() => import("@/components/hero/OrbitVisual"), { ssr: false });
const ConstellationVisual = dynamic(() => import("@/components/hero/ConstellationVisual"), { ssr: false });
const PipelineVisual = dynamic(() => import("@/components/hero/PipelineVisual"), { ssr: false });
const EvolutionVisual = dynamic(() => import("@/components/hero/EvolutionVisual"), { ssr: false });
const BlueprintVisual = dynamic(() => import("@/components/hero/BlueprintVisual"), { ssr: false });
const GovernanceVisual = dynamic(() => import("@/components/hero/GovernanceVisual"), { ssr: false });
const DecisionVisual = dynamic(() => import("@/components/hero/DecisionVisual"), { ssr: false });
const LayersVisual = dynamic(() => import("@/components/hero/LayersVisual"), { ssr: false });
const CommandVisual = dynamic(() => import("@/components/hero/CommandVisual"), { ssr: false });
const MorphVisual = dynamic(() => import("@/components/hero/MorphVisual"), { ssr: false });
const TerrainVisual = dynamic(() => import("@/components/hero/TerrainVisual"), { ssr: false });

export const HERO_VISUALS = [
  { id: "orbit", name: "Stack orbit", tag: "Three flat rings of skills", title: "Skills in orbit", hint: "Hover a ring", isNew: false },
  { id: "pipeline", name: "Edge to AI", tag: "The path a signal travels through systems I’ve owned, with real numbers", title: "Edge to AI", hint: "Click a stage to open its case study", isNew: true },
  { id: "constellation", name: "Stack in 3D", tag: "Case-study stacks on tilted orbits", title: "My stack in 3D", hint: "Drag to spin · click a technology", isNew: false },
  { id: "terrain", name: "Telemetry terrain", tag: "A day of load as a 3D landscape", title: "A day of telemetry", hint: "Hover the terrain for the hour", isNew: false },
  { id: "morph", name: "Particle morph", tag: "7+ years → system graph → globe", title: "From one engineer to global systems", hint: "Move your pointer through the particles", isNew: false },
  { id: "governance", name: "AI governance", tag: "Allowed, approved and blocked calls on a loop", title: "Governed AI, live", hint: "Allowed, approved and blocked calls", isNew: false },
  { id: "evolution", name: "Architecture evolution", tag: "All-in-one Lambdas to 30,000+ devices, one ADR at a time", title: "How the architecture evolved", hint: "Drag the slider through each decision", isNew: false },
  { id: "blueprint", name: "C4 blueprint", tag: "Zoom from context to containers to components", title: "System blueprint", hint: "Click a box to zoom in", isNew: false },
  { id: "decision", name: "Decision engine", tag: "Real trade-offs from my decision log", title: "Decisions I’ve made", hint: "Real trade-offs from my decision log", isNew: false },
  { id: "layers", name: "Layer stack", tag: "Edge to AI as stacked glass layers", title: "The platform, layer by layer", hint: "Hover a layer", isNew: false },
  { id: "command", name: "Command center", tag: "Leadership dashboard from real numbers", title: "Engineering command center", hint: "Real numbers only", isNew: false },
  { id: "graph", name: "System map", tag: "Live architecture graph", title: "Systems I build", hint: "Hover a node", isNew: false },
  { id: "agent", name: "AI agent", tag: "A chat that ends in an approval", title: "An AI agent with a human in the loop", hint: "The AI suggests, a person approves", isNew: false },
] as const;
export type HeroVisualId = (typeof HERO_VISUALS)[number]["id"];
const KEY = "mf-hero-visual-v8";

/** The right-hand hero card. In review mode a switcher lets you flip between visual concepts. */
export default function HeroVisual() {
  const [id, setId] = useState<HeroVisualId>(siteSettings.heroVisual);
  const [picker, setPicker] = useState(false);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!siteSettings.heroVisualSwitcher) return;
    try {
      const v = localStorage.getItem(KEY);
      if (v && HERO_VISUALS.some((h) => h.id === v)) setId(v as HeroVisualId);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const go = (next: HeroVisualId) => {
    if (next === id) return;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable */
    }
    const el = stage.current;
    if (!el || prefersReducedMotion()) return setId(next);
    gsap.to(el, {
      opacity: 0,
      scale: 0.97,
      filter: "blur(6px)",
      duration: 0.28,
      ease: "power2.in",
      onComplete: () => {
        setId(next);
        gsap.fromTo(el, { opacity: 0, scale: 1.03, filter: "blur(6px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.6, ease: "expo.out", delay: 0.05, clearProps: "filter,transform" });
      },
    });
  };

  const i = HERO_VISUALS.findIndex((h) => h.id === id);
  const cur = HERO_VISUALS[i];
  const step = (d: number) => go(HERO_VISUALS[(i + d + HERO_VISUALS.length) % HERO_VISUALS.length].id);

  return (
    <div className="hero-canvas relative h-[520px] sm:h-[560px] lg:h-[640px]">
      <div className="glass absolute inset-0 rounded-[28px]" />
      <div key={cur.id} className={`hv-in absolute left-5 top-3.5 z-10 flex items-baseline gap-2.5 ${cur.id === "constellation" ? "max-w-[calc(100%-12rem)]" : "max-w-[calc(100%-2.5rem)]"}`}>
        <span className="h-2 w-2 shrink-0 -translate-y-px self-center rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" aria-hidden="true" />
        <span className="whitespace-nowrap text-[14px] font-semibold tracking-[-0.01em] text-ink">{cur.title}</span>
        <span className="hidden truncate text-[12.5px] text-muted sm:inline">{cur.hint}</span>
      </div>

      <div ref={stage} className="absolute inset-0 overflow-hidden rounded-[28px]">
        {id === "graph" ? <div className="absolute inset-0 pt-8"><HeroCanvas /></div> : null}
        {id === "agent" ? <AgentVisual /> : null}
        {id === "orbit" ? <OrbitVisual /> : null}
        {id === "pipeline" ? <PipelineVisual /> : null}
        {id === "constellation" ? <ConstellationVisual /> : null}
        {id === "evolution" ? <EvolutionVisual /> : null}
        {id === "blueprint" ? <BlueprintVisual /> : null}
        {id === "governance" ? <GovernanceVisual /> : null}
        {id === "decision" ? <DecisionVisual /> : null}
        {id === "layers" ? <LayersVisual /> : null}
        {id === "command" ? <CommandVisual /> : null}
        {id === "morph" ? <MorphVisual /> : null}
        {id === "terrain" ? <TerrainVisual /> : null}
      </div>

      {siteSettings.heroVisualSwitcher ? (
        <>
          <div className="absolute bottom-4 left-1/2 z-[130] flex -translate-x-1/2 items-center gap-1 rounded-full border hairline bg-bg/85 p-1 shadow-[var(--nav-shadow)] backdrop-blur-xl">
            <button type="button" onClick={() => step(-1)} aria-label="Previous hero visual" className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-fg/[0.06] hover:text-ink"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" onClick={() => setPicker((v) => !v)} aria-expanded={picker} className="flex h-8 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-3.5 text-[12px] font-medium text-bg">
              <LayoutGrid className="h-3.5 w-3.5" />
              <span key={cur.id} className="hv-in">{cur.name}</span>
              <span className="font-mono text-[10px] opacity-75">{i + 1}/{HERO_VISUALS.length}</span>
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next hero visual" className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-fg/[0.06] hover:text-ink"><ChevronRight className="h-4 w-4" /></button>
          </div>

          {picker ? (
            <div className="hv-in absolute inset-0 z-[125] flex flex-col rounded-[28px] bg-bg/90 p-4 pb-16 backdrop-blur-xl sm:p-5 sm:pb-16" role="dialog" aria-label="All hero visuals">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] text-dim">HERO VISUALS · {HERO_VISUALS.length}</p>
                <button type="button" onClick={() => setPicker(false)} aria-label="Close" className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-fg/[0.06] hover:text-ink"><X className="h-4 w-4" /></button>
              </div>
              <div className="mt-3 grid min-h-0 flex-1 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2" data-lenis-prevent>
                {HERO_VISUALS.map((h, k) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => { setPicker(false); go(h.id); }}
                    aria-pressed={h.id === id}
                    className={`group flex items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${h.id === id ? "border-accent bg-accent/10" : "border-fg/10 hover:border-fg/25 hover:bg-fg/[0.03]"}`}
                  >
                    <span className={`mt-0.5 font-mono text-[10px] ${h.id === id ? "text-accent" : "text-dim"}`}>{String(k + 1).padStart(2, "0")}</span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-[13px] font-semibold">
                        {h.name}
                        {h.isNew ? <span className="rounded-full bg-warm/15 px-1.5 py-px font-mono text-[8.5px] uppercase text-warm">new</span> : null}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-snug text-muted">{h.tag}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
