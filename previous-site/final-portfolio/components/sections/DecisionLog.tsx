"use client";

import { Check, Minus, Plus } from "lucide-react";
import { useRef, useState } from "react";
import SectionHeading from "@final/components/ui/SectionHeading";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";
import { useReveal } from "@final/lib/useReveal";
import { adrs } from "@final/lib/content";

/** Architecture decision records: context, options, decision, consequences — from real decisions. */
export default function DecisionLog() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string>(adrs[0]?.id ?? "");
  useReveal(root);

  const toggle = (id: string) => {
    const next = open === id ? "" : id;
    setOpen(next);
    if (!next || prefersReducedMotion()) return;
    requestAnimationFrame(() => {
      const body = document.getElementById(`adr-${next}`);
      if (body) gsap.from(body.children, { y: 16, opacity: 0, stagger: 0.05, duration: 0.5, ease: "expo.out" });
    });
  };

  return (
    <section id="decisions" ref={root} className="relative border-t hairline py-[clamp(88px,10vw,140px)]">
      <div className="container-x">
        <SectionHeading
          index="07"
          label="Architecture decision log"
          title={<>Decisions, <span className="serif-accent font-normal">written down.</span></>}
          intro="How I record the calls that shape a system: the context, the options on the table, what we chose and what it cost."
        />
        <ol className="mt-14 space-y-3">
          {adrs.map((a) => {
            const on = open === a.id;
            return (
              <li key={a.id} data-reveal className={`overflow-hidden rounded-[24px] border transition-colors duration-300 ${on ? "border-accent/40 bg-fg/[0.03]" : "border-fg/10 hover:border-fg/25"}`}>
                <button type="button" onClick={() => toggle(a.id)} aria-expanded={on} aria-controls={`adr-${a.id}`} className="flex w-full flex-wrap items-center gap-x-5 gap-y-1 px-6 py-5 text-left sm:px-8">
                  <span className="font-mono text-xs text-accent">{a.id}</span>
                  <span className="min-w-0 flex-1 text-lg font-semibold tracking-[-0.02em]">{a.title}</span>
                  <span className="hidden font-mono text-[11px] text-dim md:inline">{a.where}</span>
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-fg/10 transition-transform duration-300 ${on ? "rotate-45" : ""}`}><Plus className="h-4 w-4" /></span>
                </button>
                {on ? (
                  <div id={`adr-${a.id}`} className="grid gap-6 border-t hairline px-6 py-7 sm:px-8 md:grid-cols-2">
                    <div><p className="font-mono text-[11px] text-dim">CONTEXT</p><p className="mt-2 leading-relaxed text-ink/85">{a.context}</p></div>
                    <div>
                      <p className="font-mono text-[11px] text-dim">OPTIONS</p>
                      <ul className="mt-2 space-y-1.5">{a.options.map((o, k) => <li key={o} className={`flex gap-2 ${k === a.options.length - 1 ? "text-ink" : "text-muted"}`}>{k === a.options.length - 1 ? <Check className="mt-1 h-4 w-4 shrink-0 text-accent" /> : <Minus className="mt-1 h-4 w-4 shrink-0 text-dim" />}{o}</li>)}</ul>
                    </div>
                    <div><p className="font-mono text-[11px] text-dim">DECISION</p><p className="mt-2 font-medium leading-relaxed">{a.decision}</p></div>
                    <div>
                      <p className="font-mono text-[11px] text-dim">CONSEQUENCES</p>
                      <ul className="mt-2 space-y-1.5 text-[15px]">
                        {a.consequences.good.map((g) => <li key={g} className="flex gap-2"><span className="font-mono text-accent">+</span>{g}</li>)}
                        {a.consequences.bad.map((b) => <li key={b} className="flex gap-2 text-muted"><span className="font-mono text-warm">−</span>{b}</li>)}
                      </ul>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
        <p className="mt-6 text-xs text-dim">The last option in each record is the one chosen.</p>
      </div>
    </section>
  );
}
