"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@final/lib/gsap";

/**
 * Hero visual: "Isometric layer stack". The platforms I build as stacked glass layers, edge at the
 * bottom, AI on top. A request drops through the stack; each layer carries its real number.
 * Hover a layer (or let it cycle) to lift it and read what lives there.
 */
const LAYERS = [
  { key: "ai", name: "AI", what: "AI meeting assistant · in-app agent · shared AI core designed", metric: "agent in production", tone: "var(--warm)" },
  { key: "data", name: "Data", what: "PostgreSQL insert-only · Redis locks & cache · pgvector", metric: "60%+ faster database", tone: "var(--accent-2)" },
  { key: "svc", name: "Services", what: "Purpose-built Lambdas · NestJS APIs", metric: "40% faster Lambdas", tone: "var(--accent)" },
  { key: "ingest", name: "Ingest", what: "AWS IoT Core → SQS queues", metric: "3–4M messages / day", tone: "var(--accent)" },
  { key: "edge", name: "Edge", what: "Solar devices over MQTT · Next.js clients", metric: "30,000+ devices", tone: "var(--muted)" },
];

export default function LayersVisual() {
  const [hot, setHot] = useState(0);
  const [hover, setHover] = useState(false);
  const [spread, setSpread] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (hover || prefersReducedMotion()) return;
    const t = setInterval(() => setHot((h) => (h + 1) % LAYERS.length), 2600);
    return () => clearInterval(t);
  }, [hover]);

  const gap = spread ? 46 : 34;
  const L = LAYERS[hot];

  return (
    <div
      ref={wrap}
      className="absolute inset-0 overflow-hidden"
      onPointerMove={(e) => {
        const b = wrap.current!.getBoundingClientRect();
        setTilt({ x: (e.clientX - b.left) / b.width - 0.5, y: (e.clientY - b.top) / b.height - 0.5 });
      }}
      onPointerEnter={() => setSpread(true)}
      onPointerLeave={() => { setSpread(false); setHover(false); setTilt({ x: 0, y: 0 }); }}
    >
      <div className="absolute inset-x-0 bottom-[150px] top-10 grid place-items-center" style={{ perspective: "1400px" }}>
        <div
          className="relative h-[200px] w-[200px] transition-transform duration-700 ease-out sm:h-[230px] sm:w-[230px]"
          style={{ transformStyle: "preserve-3d", transform: `rotateX(${58 - tilt.y * 8}deg) rotateZ(${-42 + tilt.x * 10}deg)` }}
        >
          {[...LAYERS].reverse().map((l, k) => {
            const idx = LAYERS.length - 1 - k;
            const on = idx === hot;
            return (
              <div
                key={l.key}
                onMouseEnter={() => { setHover(true); setHot(idx); }}
                className="absolute inset-0 rounded-[22px] border transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
                style={{
                  transform: `translateZ(${k * gap + (on ? 14 : 0)}px)`,
                  borderColor: `color-mix(in srgb, ${l.tone} ${on ? 85 : 35}%, transparent)`,
                  background: `color-mix(in srgb, ${l.tone} ${on ? 18 : 7}%, color-mix(in srgb, var(--panel) 55%, transparent))`,
                  boxShadow: on ? `0 0 50px color-mix(in srgb, ${l.tone} 35%, transparent)` : undefined,
                  backdropFilter: "blur(2px)",
                }}
              >
                <span className="absolute left-4 top-3 font-mono text-[11px] font-semibold uppercase tracking-wider" style={{ color: l.tone }}>{l.name}</span>
                <span className="absolute bottom-3 right-4 font-mono text-[10px] text-muted">{String(LAYERS.length - idx).padStart(2, "0")}</span>
                {/* grid printed on the slab */}
                <span className="absolute inset-6 rounded-xl opacity-40" style={{ backgroundImage: `radial-gradient(circle, ${l.tone} 1px, transparent 1.5px)`, backgroundSize: "14px 14px" }} />
              </div>
            );
          })}
          {/* request travelling down through the layers */}
          {!prefersReducedMotion() ? <span className="lay-drop absolute left-1/2 top-1/2 h-3 w-3 rounded-full bg-accent shadow-[0_0_18px_4px_rgb(var(--glow)/0.6)]" style={{ ["--top" as string]: `${(LAYERS.length - 1) * gap + 30}px` }} /> : null}
        </div>
      </div>

      {/* readout */}
      <div className="absolute inset-x-5 bottom-[62px] sm:inset-x-7">
        <div key={L.key} className="hv-in rounded-2xl border hairline bg-bg/80 p-4 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[10.5px] uppercase tracking-wider" style={{ color: L.tone }}>Layer {String(LAYERS.length - hot).padStart(2, "0")} · {L.name}</p>
            <p className="font-mono text-[11px] font-semibold text-ink">{L.metric}</p>
          </div>
          <p className="mt-1.5 text-[13px] leading-snug text-ink/85">{L.what}</p>
        </div>
        <div className="mt-2 flex justify-center gap-1.5" aria-hidden="true">
          {LAYERS.map((l, k) => <button key={l.key} type="button" tabIndex={-1} onClick={() => { setHover(true); setHot(k); }} className={`h-1 rounded-full transition-all duration-500 ${k === hot ? "w-6 bg-accent" : "w-1.5 bg-fg/20"}`} />)}
        </div>
      </div>
    </div>
  );
}
