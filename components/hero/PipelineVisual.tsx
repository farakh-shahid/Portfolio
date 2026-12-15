"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Cpu, Database, Radio, Server, Users } from "lucide-react";
import { useApp } from "@/components/Providers";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * Hero visual: "Edge to AI". The whole path a request travels through the systems I've owned, from
 * devices in the field to an AI layer with human approval and the team behind it. Every number is a
 * real one from the case studies; data packets flow down the rail and the active stage cycles.
 */

const STAGES = [
  { icon: Radio, layer: "Edge", value: "30,000+", unit: "IoT devices", tech: "AWS IoT Core · MQTT", detail: "Trackers and controllers report state and receive commands.", target: "solar-iot-platform" },
  { icon: Server, layer: "Ingest", value: "3–4M", unit: "messages a day", tech: "SQS · 4 Lambdas by message type", detail: "Split two all-in-one Lambdas into four queue-backed services.", target: "solar-iot-platform" },
  { icon: Database, layer: "Data", value: "60%+", unit: "less database time", tech: "PostgreSQL · Redis Pub/Sub", detail: "Insert-only telemetry, fewer locks, heavy work in the database.", target: "solar-iot-platform" },
  { icon: Cpu, layer: "APIs", value: "~10 s → 200 ms", unit: "per request", tech: "Node.js · stored procedures", detail: "Sequential round trips replaced by one stored-procedure call.", target: "healthcare-platform" },
  { icon: Bot, layer: "AI", value: "0", unit: "direct AI writes", tech: "Agent proposes · people approve", detail: "Tenant-scoped tools, tamper-evident audit, human approval.", target: "ai-platform" },
  { icon: Users, layer: "Team", value: "10", unit: "engineers led", tech: "Five disciplines", detail: "Design reviews and delivery across the whole path.", target: "leadership" },
] as const;

export default function PipelineVisual() {
  const { openCase } = useApp();
  const [active, setActive] = useState(0);
  const hover = useRef(false);
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = prefersReducedMotion();
    if (reduce.current) return;
    const id = window.setInterval(() => { if (!hover.current) setActive((a) => (a + 1) % STAGES.length); }, 2600);
    return () => window.clearInterval(id);
  }, []);

  const open = (t: string) => {
    if (t === "leadership") document.getElementById("leadership")?.scrollIntoView({ behavior: "smooth" });
    else openCase(t);
  };

  return (
    <div className="absolute inset-0 flex flex-col px-5 pb-16 pt-11 sm:px-7" onMouseLeave={() => (hover.current = false)}>
      <div className="mb-3">
        <p className="text-[clamp(20px,1.9vw,26px)] font-semibold leading-tight tracking-[-0.03em] text-ink">
          From device to decision, <span className="serif-accent font-normal text-accent">owned end to end.</span>
        </p>
        <p className="mt-1 text-[12.5px] text-muted">The path a signal travels through systems I&rsquo;ve designed and led.</p>
      </div>

      <ol className="pl-rail relative flex min-h-0 flex-1 flex-col justify-between">
        {/* rail + flowing packets */}
        <span className="absolute bottom-6 left-[19px] top-6 w-px bg-fg/15" aria-hidden="true" />
        <span className="pl-flow absolute bottom-6 left-[19px] top-6 w-px overflow-hidden" aria-hidden="true">
          {[0, 1, 2, 3].map((k) => <span key={k} className="pl-dot absolute -left-[2px] h-5 w-[5px] rounded-full" style={{ animationDelay: `${k * 0.9}s` }} />)}
        </span>

        {STAGES.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.layer} className="relative">
              <button
                type="button"
                onMouseEnter={() => { hover.current = true; setActive(i); }}
                onFocus={() => setActive(i)}
                onClick={() => open(s.target)}
                className={`group flex w-full items-center gap-3.5 rounded-2xl border py-2 pl-0 pr-3 text-left transition-all duration-500 ${on ? "border-accent/40 bg-accent/[0.07]" : "border-transparent hover:bg-fg/[0.03]"}`}
                aria-label={`${s.layer}: ${s.value} ${s.unit}. ${s.detail}`}
              >
                <span className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition-all duration-500 ${on ? "scale-110 border-accent bg-accent text-bg shadow-[0_0_24px_-4px_var(--accent)]" : "border-fg/15 bg-bg text-muted"}`}>
                  <s.icon className="h-[18px] w-[18px]" />
                </span>
                <span className="w-[54px] shrink-0 font-mono text-[10.5px] uppercase tracking-wider text-dim">{s.layer}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className={`whitespace-nowrap text-[clamp(17px,1.55vw,22px)] font-semibold tracking-[-0.03em] transition-colors duration-500 ${on ? "text-accent" : "text-ink"}`}>{s.value}</span>
                    <span className="truncate text-[12.5px] text-muted">{s.unit}</span>
                  </span>
                  <span className="relative block h-[17px]">
                    <span className={`absolute inset-0 truncate font-mono text-[10.5px] leading-[17px] text-dim transition-all duration-500 ${on ? "-translate-y-1 opacity-0" : "opacity-100"}`}>{s.tech}</span>
                    <span className={`absolute inset-0 truncate text-[12px] leading-[17px] text-ink/75 transition-all duration-500 ${on ? "opacity-100" : "translate-y-1 opacity-0"}`}>{s.detail}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <style>{`
        .pl-dot { top: -20px; background: linear-gradient(to bottom, transparent, var(--accent)); animation: pl-drop 3.6s linear infinite; }
        @keyframes pl-drop { to { top: 100%; } }
        @media (prefers-reduced-motion: reduce) { .pl-dot { display: none; } }
      `}</style>
    </div>
  );
}
