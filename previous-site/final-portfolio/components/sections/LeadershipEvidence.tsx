"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { T } from "@final/components/ui/Sample";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";
import { leadershipEvidence as ev } from "@final/lib/content";
import { clean, keep } from "@final/lib/sample";

const TONES = ["var(--accent)", "var(--accent-2)", "var(--warm)", "var(--accent)", "var(--accent-2)"];

/** Team shape, operating rhythm and leadership outcomes — the evidence under "How I lead". */
export default function LeadershipEvidence() {
  const root = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<string | null>(null);
  // Per-discipline head counts are shown only when every group has a confirmed number.
  const showCounts = ev.team.groups.every((g) => typeof g.count === "number");
  const cadence = keep(ev.cadence, (c) => c.what);
  const total = ev.team.size;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".le-dot", { scale: 0, opacity: 0, duration: 0.5, stagger: 0.04, ease: "back.out(2)", scrollTrigger: { trigger: ".le-team", start: "top 80%", once: true } });
      gsap.from(".le-beat", { x: -20, opacity: 0, duration: 0.6, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".le-rhythm", start: "top 80%", once: true } });
      gsap.from(".le-rail", { scaleY: 0, transformOrigin: "top", duration: 1.2, ease: "power2.out", scrollTrigger: { trigger: ".le-rhythm", start: "top 80%", once: true } });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="mt-20">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b hairline pb-6">
        <div>
          <p className="eyebrow">The evidence</p>
          <h3 className="mt-3 text-[clamp(24px,2.6vw,34px)] font-semibold tracking-[-0.03em]">Who I lead, and how the team runs.</h3>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        {/* Team shape */}
        <div className="le-team glass rounded-3xl p-7 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-[11px] text-dim">TEAM SHAPE · {ev.team.where.toUpperCase()}</p>
            <p className="font-mono text-[11px] text-accent">{total} ENGINEERS · {ev.team.groups.length} DISCIPLINES</p>
          </div>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-accent/40 bg-accent/[0.06] px-4 py-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-accent font-mono text-xs font-semibold text-bg">TL</span>
            <span className="text-sm font-semibold">{ev.team.lead}</span>
          </div>

          <ul className="mt-3 space-y-2" onMouseLeave={() => setHot(null)}>
            {ev.team.groups.map((g, i) => {
              const on = hot === g.name;
              const off = hot && !on;
              return (
                <li key={g.name}>
                  <button
                    type="button"
                    onMouseEnter={() => setHot(g.name)}
                    onFocus={() => setHot(g.name)}
                    onBlur={() => setHot(null)}
                    className={`grid w-full grid-cols-[96px_1fr] items-center gap-4 rounded-2xl border px-4 py-3 text-left transition-all duration-300 sm:grid-cols-[110px_120px_1fr] ${on ? "border-fg/20 bg-fg/[0.04]" : "border-transparent"} ${off ? "opacity-45" : ""}`}
                    style={{ ["--tone" as string]: TONES[i % TONES.length] }}
                  >
                    <span className="text-sm font-semibold">{g.name}</span>
                    <span className="flex items-center gap-1.5">
                      {Array.from({ length: showCounts ? (g.count ?? 0) : 1 }).map((_, k) => (
                        <span key={k} className={`le-dot h-3 w-3 rounded-full transition-transform duration-300 ${on ? "scale-125" : ""}`} style={{ background: "var(--tone)", boxShadow: on ? "0 0 14px var(--tone)" : undefined }} />
                      ))}
                      {showCounts ? <span className="ml-1 font-mono text-[11px] text-muted">{g.count}</span> : null}
                    </span>
                    <span className="col-span-2 text-xs leading-relaxed text-muted sm:col-span-1 sm:text-[13px]">{g.owns}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-dim">Hover a discipline to see what it owns. Teams integrate through agreed contracts, not assumptions.</p>
        </div>

        {/* Operating rhythm */}
        <div className="le-rhythm glass rounded-3xl p-7 sm:p-8">
          <p className="font-mono text-[11px] text-dim">OPERATING RHYTHM</p>
          <ol className="relative mt-6 space-y-5 pl-7">
            <span className="le-rail absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-accent via-accent-2 to-transparent" aria-hidden="true" />
            {cadence.map((c) => (
              <li key={c.what} className="le-beat relative">
                <span className="absolute -left-7 top-1 grid h-[15px] w-[15px] place-items-center rounded-full border border-accent bg-bg"><span className="h-1.5 w-1.5 rounded-full bg-accent" /></span>
                <p className="font-mono text-[11px] text-accent">{clean(c.when).toUpperCase()}</p>
                <p className="mt-1 leading-relaxed text-ink/85"><T s={c.what} /></p>
              </li>
            ))}
          </ol>
        </div>
      </div>

    </div>
  );
}
