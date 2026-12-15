"use client";

import { Check, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { adrs } from "@final/lib/content";
import { prefersReducedMotion } from "@final/lib/gsap";

/**
 * Hero visual: "Decision engine". Cycles through my real architecture decision records:
 * the problem, the options weighed, the chosen path lighting up, and what it gained and cost.
 */
export default function DecisionVisual() {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState(0); // 0 problem, 1 options, 2 chosen, 3 consequences
  const [auto, setAuto] = useState(true);
  const a = adrs[i];

  useEffect(() => {
    if (prefersReducedMotion()) { setAuto(false); setPhase(3); }
  }, []);
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => {
      if (phase < 3) setPhase(phase + 1);
      else { setI((v) => (v + 1) % adrs.length); setPhase(0); }
    }, phase === 3 ? 4200 : 1100);
    return () => clearTimeout(t);
  }, [phase, auto]);

  const jump = (d: number) => { setAuto(false); setI((v) => (v + d + adrs.length) % adrs.length); setPhase(3); };
  const chosen = a.options.length - 1;

  return (
    <div className="absolute inset-0 overflow-hidden px-5 pb-16 pt-11 sm:px-7">
      <div className="flex items-center justify-between font-mono text-[10.5px]">
        <span className="text-accent">{a.id} · {a.where.toUpperCase()}</span>
        <span className="flex items-center gap-1">
          <button type="button" onClick={() => jump(-1)} aria-label="Previous decision" className="grid h-6 w-6 place-items-center rounded-full border border-fg/15 text-muted hover:text-ink"><ChevronLeft className="h-3.5 w-3.5" /></button>
          <span className="w-10 text-center text-dim">{i + 1}/{adrs.length}</span>
          <button type="button" onClick={() => jump(1)} aria-label="Next decision" className="grid h-6 w-6 place-items-center rounded-full border border-fg/15 text-muted hover:text-ink"><ChevronRight className="h-3.5 w-3.5" /></button>
        </span>
      </div>

      <div key={a.id} className="mt-4 grid gap-0">
        {/* problem */}
        <div className="hv-in rounded-2xl border hairline bg-panel/80 p-4">
          <p className="font-mono text-[10px] text-dim">PROBLEM</p>
          <p className="mt-1 text-[14.5px] font-semibold leading-snug tracking-[-0.01em]">{a.title}</p>
          <p className="mt-1.5 hidden text-[12px] leading-snug text-muted sm:block">{a.context}</p>
        </div>

        {/* branches */}
        <div className="relative ml-6 border-l pl-6 pt-4" style={{ borderColor: "color-mix(in srgb, var(--fg) 14%, transparent)" }}>
          {a.options.map((o, k) => {
            const isChosen = k === chosen;
            const show = phase >= 1;
            const lit = phase >= 2 && isChosen;
            const faded = phase >= 2 && !isChosen;
            return (
              <div key={o} className="relative mb-2.5 transition-all duration-700" style={{ opacity: show ? (faded ? 0.4 : 1) : 0, transform: show ? "none" : "translateX(-10px)", transitionDelay: `${k * 120}ms` }}>
                <span className="absolute -left-6 top-1/2 h-px w-6 transition-colors duration-500" style={{ background: lit ? "var(--accent)" : "color-mix(in srgb, var(--fg) 14%, transparent)" }} />
                <div className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-[12.5px] transition-all duration-500 ${lit ? "border-accent bg-accent/10 shadow-[0_0_30px_rgb(var(--glow)/0.18)]" : "border-fg/10"}`}>
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors duration-500 ${lit ? "border-accent bg-accent text-bg" : "border-fg/20 text-dim"}`}>
                    {lit ? <Check className="h-3 w-3" /> : <span className="font-mono text-[9px]">{String.fromCharCode(65 + k)}</span>}
                  </span>
                  <span className={lit ? "font-medium text-ink" : "text-muted"}>{o.replace(" (status quo)", "")}</span>
                  {o.includes("status quo") ? <span className="ml-auto shrink-0 font-mono text-[9px] text-dim">status quo</span> : null}
                  {lit ? <span className="ml-auto shrink-0 font-mono text-[9px] text-accent">chosen</span> : null}
                </div>
              </div>
            );
          })}
        </div>

        {/* consequences */}
        <div className="mt-2 grid grid-cols-2 gap-2 transition-all duration-700" style={{ opacity: phase >= 3 ? 1 : 0, transform: phase >= 3 ? "none" : "translateY(10px)" }}>
          <div className="rounded-xl border border-accent/30 bg-accent/[0.05] p-3">
            <p className="flex items-center gap-1 font-mono text-[10px] text-accent"><Plus className="h-3 w-3" /> GAINED</p>
            {a.consequences.good.map((g) => <p key={g} className="mt-1 text-[11.5px] leading-snug text-ink/85">{g}</p>)}
          </div>
          <div className="rounded-xl border border-warm/40 bg-warm/[0.05] p-3">
            <p className="flex items-center gap-1 font-mono text-[10px] text-warm"><Minus className="h-3 w-3" /> COST</p>
            {a.consequences.bad.map((g) => <p key={g} className="mt-1 text-[11.5px] leading-snug text-ink/85">{g}</p>)}
          </div>
        </div>
      </div>
    </div>
  );
}
