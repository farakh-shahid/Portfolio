"use client";

import { ChevronLeft, ChevronRight, LayoutGrid, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import HeroCanvas from "@final/components/sections/HeroCanvas";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";
import { siteSettings } from "@final/lib/content";

// Only the visual on screen is loaded and running.
const AgentVisual = dynamic(() => import("@final/components/hero/AgentVisual"), { ssr: false });
const OrbitVisual = dynamic(() => import("@final/components/hero/OrbitVisual"), { ssr: false });
const ConstellationVisual = dynamic(() => import("@final/components/hero/ConstellationVisual"), { ssr: false });
const EvolutionVisual = dynamic(() => import("@final/components/hero/EvolutionVisual"), { ssr: false });
const BlueprintVisual = dynamic(() => import("@final/components/hero/BlueprintVisual"), { ssr: false });
const GovernanceVisual = dynamic(() => import("@final/components/hero/GovernanceVisual"), { ssr: false });
const DecisionVisual = dynamic(() => import("@final/components/hero/DecisionVisual"), { ssr: false });
const LayersVisual = dynamic(() => import("@final/components/hero/LayersVisual"), { ssr: false });
const CommandVisual = dynamic(() => import("@final/components/hero/CommandVisual"), { ssr: false });
const MorphVisual = dynamic(() => import("@final/components/hero/MorphVisual"), { ssr: false });
const TerrainVisual = dynamic(() => import("@final/components/hero/TerrainVisual"), { ssr: false });

export const HERO_VISUALS = [
  { id: "constellation", name: "Stack in 3D", tag: "Case-study stacks on tilted orbits", caption: "stack.3d — every tech from my case studies", isNew: false },
  { id: "terrain", name: "Telemetry terrain", tag: "A day of load as a 3D landscape", caption: "telemetry.terrain — hover for the hour", isNew: true },
  { id: "morph", name: "Particle morph", tag: "7+ years → system graph → globe", caption: "identity.morph — move the pointer through it", isNew: true },
  { id: "governance", name: "AI governance", tag: "Allowed, approved and blocked calls on a loop", caption: "ai.governance — built vs designed", isNew: true },
  { id: "evolution", name: "Architecture evolution", tag: "All-in-one Lambdas to 30,000+ devices, one ADR at a time", caption: "architecture.evolution — drag the slider", isNew: true },
  { id: "blueprint", name: "C4 blueprint", tag: "Zoom from context to containers to components", caption: "c4.blueprint — click a box to zoom", isNew: true },
  { id: "decision", name: "Decision engine", tag: "Real trade-offs from my decision log", caption: "decision.engine — ADR-001 to ADR-005", isNew: true },
  { id: "layers", name: "Layer stack", tag: "Edge to AI as stacked glass layers", caption: "platform.layers — hover a layer", isNew: true },
  { id: "command", name: "Command center", tag: "Leadership dashboard from real numbers", caption: "command.center — real numbers only", isNew: true },
  { id: "orbit", name: "Stack orbit", tag: "Three flat rings of skills", caption: "stack.orbit — hover a ring", isNew: false },
  { id: "graph", name: "System map", tag: "Live architecture graph", caption: "systems_i_build.live — hover a node", isNew: false },
  { id: "agent", name: "AI agent", tag: "A chat that ends in an approval", caption: "in-app agent · AI suggests, a person approves", isNew: false },
] as const;
export type HeroVisualId = (typeof HERO_VISUALS)[number]["id"];
const KEY = "mf-hero-visual-v4";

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
      <div className="absolute left-5 top-4 z-10 flex items-center gap-2 font-mono text-[11px] text-dim">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {cur.caption}
      </div>

      <div ref={stage} className="absolute inset-0 overflow-hidden rounded-[28px]">
        {id === "graph" ? <div className="absolute inset-0 pt-8"><HeroCanvas /></div> : null}
        {id === "agent" ? <AgentVisual /> : null}
        {id === "orbit" ? <OrbitVisual /> : null}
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
