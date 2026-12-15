"use client";

import { useEffect, useState } from "react";

/**
 * Hero visual: the stack as three orbits around the core — product engineering, cloud & data,
 * and AI. Rings drift slowly; hovering a ring pauses it and names it.
 */
const RINGS = [
  { name: "Product engineering", r: 25, dur: 70, tone: "var(--accent)", items: ["TypeScript", "Node.js", "NestJS", "Next.js", "React"], small: ["TypeScript", "NestJS", "Next.js"] },
  { name: "Cloud & data", r: 36, dur: 95, tone: "var(--accent-2)", items: ["AWS IoT", "SQS", "Lambda", "Redis", "PostgreSQL", "CloudWatch"], small: ["AWS IoT", "SQS", "Redis", "PostgreSQL"] },
  { name: "AI systems", r: 46, dur: 120, tone: "var(--warm)", items: ["LLMs", "RAG", "pgvector", "MCP", "A2A", "Guardrails", "Approvals"], small: ["LLMs", "RAG", "MCP", "A2A"] },
];

// Real numbers the centre rotates through; hovering a ring shows that ring instead.
const FACTS = [
  { v: "7+ yrs", k: "in production" },
  { v: "10", k: "engineers led" },
  { v: "30,000+", k: "devices" },
  { v: "3–4M", k: "msgs / day" },
];

export default function OrbitVisual() {
  const [hot, setHot] = useState<number | null>(null);
  const [fact, setFact] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setFact((f) => (f + 1) % FACTS.length), 3000);
    return () => clearInterval(t);
  }, []);
  const centre = hot !== null ? { v: String(RINGS[hot].items.length), k: RINGS[hot].name.toLowerCase() } : FACTS[fact];
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const on = () => setSmall(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden pt-8">
      <div className="absolute left-1/2 top-[calc(50%+4px)] aspect-square w-[min(84%,520px)] -translate-x-1/2 -translate-y-1/2 sm:w-[min(80%,520px)]">
        {RINGS.map((ring, ri) => (
          <div key={ring.name} className="pointer-events-none absolute inset-0">
            {/* track */}
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[border-color,opacity] duration-500"
              style={{ width: `${ring.r * 2}%`, height: `${ring.r * 2}%`, borderColor: hot === ri ? ring.tone : "color-mix(in srgb, var(--fg) 10%, transparent)", borderStyle: ri === 2 ? "dashed" : "solid", opacity: hot !== null && hot !== ri ? 0.4 : 1 }}
            />
            {/* rotating carrier */}
            <div className="orbit-spin absolute inset-0" style={{ animationDuration: `${ring.dur}s`, animationDirection: ri % 2 ? "reverse" : "normal", animationPlayState: hot === ri ? "paused" : "running" }}>
              {(small ? ring.small : ring.items).map((it, k, list) => {
                const a = (k / list.length) * Math.PI * 2 + ri;
                const x = 50 + ring.r * Math.cos(a), y = 50 + ring.r * Math.sin(a);
                return (
                  <div key={it} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
                    <span
                      onMouseEnter={() => setHot(ri)}
                      onMouseLeave={() => setHot(null)}
                      className="orbit-spin pointer-events-auto block cursor-default whitespace-nowrap rounded-full border bg-panel/90 px-2 py-1 text-[11px] font-medium sm:px-3 sm:py-1.5 sm:text-[12px] backdrop-blur transition-[transform,box-shadow,opacity] duration-300 hover:scale-110"
                      style={{ animationDuration: `${ring.dur}s`, animationDirection: ri % 2 ? "normal" : "reverse", animationPlayState: hot === ri ? "paused" : "running", borderColor: `color-mix(in srgb, ${ring.tone} 45%, transparent)`, boxShadow: hot === ri ? `0 0 22px color-mix(in srgb, ${ring.tone} 35%, transparent)` : undefined, opacity: hot !== null && hot !== ri ? 0.45 : 1 }}
                    >
                      <span className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-px rounded-full" style={{ background: ring.tone }} />
                      {it}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* core */}
        <div className="absolute left-1/2 top-1/2 grid h-[24%] w-[24%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-accent/50 bg-panel shadow-[0_0_60px_rgb(var(--glow)/0.3)]">
          <div key={centre.v + centre.k} className="hv-in px-1 text-center">
            <p className="whitespace-nowrap text-[clamp(15px,1.7vw,22px)] font-semibold leading-none tracking-[-0.04em]">{centre.v}</p>
            <p className="mt-1 font-mono text-[9px] leading-tight text-dim">{centre.k}</p>
          </div>
          <span className="absolute inset-0 animate-ping rounded-full border border-accent/30 [animation-duration:3s]" />
        </div>
      </div>

      <div className="absolute right-5 top-4 z-10 hidden flex-col items-end gap-1 font-mono text-[10.5px] sm:flex">
        {RINGS.map((r, i) => (
          <button key={r.name} type="button" onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(i)} onBlur={() => setHot(null)} className={`flex items-center gap-1.5 transition-colors ${hot === i ? "text-ink" : "text-dim"}`}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: r.tone }} /> {r.name}
          </button>
        ))}
      </div>
    </div>
  );
}
