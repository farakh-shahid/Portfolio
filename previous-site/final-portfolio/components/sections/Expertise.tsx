"use client";

import { Brain, Cloud, Code2, Database, Network, Server, type LucideIcon } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import SectionHeading from "@final/components/ui/SectionHeading";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";
import { useReveal } from "@final/lib/useReveal";
import { expertise, marquee, type Domain } from "@final/lib/content";
import Marquee from "@final/components/ui/Marquee";

const ICONS: Record<Domain["icon"], LucideIcon> = { code: Code2, server: Server, cloud: Cloud, database: Database, brain: Brain, network: Network };

export default function Expertise() {
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(expertise[0].id);
  const domain = expertise.find((d) => d.id === active)!;
  const Icon = ICONS[domain.icon];
  useReveal(root);

  // Hover switches tabs only on purpose: when the page scrolls under a resting pointer, browsers fire
  // mouseenter on every tab that slides past it, which used to restart the panel animation over and
  // over during a fast scroll. Ignore hovers during/just after scrolling, and wait for a short dwell.
  const lastScroll = useRef(0);
  const hoverTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    const onScroll = () => { lastScroll.current = performance.now(); window.clearTimeout(hoverTimer.current); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("wheel", onScroll); window.clearTimeout(hoverTimer.current); };
  }, []);
  const hoverTo = (id: string) => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => {
      if (performance.now() - lastScroll.current < 300) return;
      setActive(id);
    }, 140);
  };

  // Domains have different amounts of content: ease the panel's height instead of letting it jump.
  const lastH = useRef(0);
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    const prev = lastH.current;
    gsap.set(el, { height: "auto" });
    const next = el.offsetHeight;
    lastH.current = next;
    if (!prev || prev === next || prefersReducedMotion()) return;
    gsap.fromTo(el, { height: prev }, { height: next, duration: 0.5, ease: "power3.inOut", overwrite: "auto", clearProps: "height" });
  }, [active]);

  useEffect(() => {
    if (!panel.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".xp-anim", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "expo.out" });
      gsap.fromTo(".xp-chip", { y: 14, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.025, ease: "back.out(1.8)", delay: 0.1 });
      gsap.fromTo(".xp-icon", { rotate: -20, scale: 0.6 }, { rotate: 0, scale: 1, duration: 0.8, ease: "elastic.out(1,0.5)" });
    }, panel);
    return () => ctx.revert();
  }, [active]);

  return (
    <section id="expertise" ref={root} className="relative overflow-hidden border-t hairline py-[clamp(88px,10vw,140px)]">
      <div className="pointer-events-none absolute right-[-20%] top-[10%] h-[50vw] w-[50vw] rounded-full bg-accent-2/10 blur-[120px]" aria-hidden="true" />
      <div className="container-x relative">
        <SectionHeading
          index="02"
          label="Technical expertise"
          title={<>A full-stack toolkit, <span className="serif-accent font-normal">proven in production.</span></>}
          intro="Pick a domain to see the tools I use and where I've used them for real."
        />

        <div className="mt-16 grid gap-6 lg:grid-cols-[0.9fr_1.3fr] lg:gap-10">
          <div role="tablist" aria-label="Expertise domains" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0">
            {expertise.map((d, i) => {
              const I = ICONS[d.icon];
              const on = d.id === active;
              return (
                <button
                  key={d.id}
                  role="tab"
                  type="button"
                  id={`tab-${d.id}`}
                  aria-selected={on}
                  aria-controls="xp-panel"
                  onClick={() => setActive(d.id)}
                  onMouseEnter={() => hoverTo(d.id)}
                  onMouseLeave={() => window.clearTimeout(hoverTimer.current)}
                  className={`group relative flex shrink-0 items-center gap-4 rounded-2xl px-4 py-3 text-left transition-colors duration-300 lg:rounded-none lg:border-b lg:border-fg/[0.08] lg:px-2 lg:py-6 ${on ? "bg-fg/[0.06] lg:bg-transparent" : "hover:bg-fg/[0.03] lg:hover:bg-transparent"}`}
                >
                  <span className="hidden font-mono text-xs text-dim lg:block">0{i + 1}</span>
                  <I className={`h-5 w-5 transition-colors ${on ? "text-accent" : "text-dim"}`} />
                  <span className={`whitespace-nowrap text-base font-semibold tracking-[-0.03em] transition-all duration-500 lg:text-[clamp(24px,2.4vw,36px)] ${on ? "text-ink lg:translate-x-2" : "text-dim group-hover:text-muted"}`}>
                    {d.title}
                  </span>
                  <span className={`absolute bottom-[-1px] left-0 hidden h-px bg-accent transition-all duration-700 lg:block ${on ? "w-full" : "w-0"}`} />
                </button>
              );
            })}
          </div>

          <div ref={panel} id="xp-panel" role="tabpanel" aria-labelledby={`tab-${domain.id}`} className="glass relative min-h-[460px] overflow-hidden rounded-[28px] p-7 sm:p-10">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/15 blur-[80px]" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-center justify-between gap-4">
                <span className="xp-anim eyebrow">{domain.kicker}</span>
                <span className="xp-icon grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent"><Icon className="h-6 w-6" /></span>
              </div>
              <h3 className="xp-anim mt-6 max-w-xl text-[clamp(24px,2.6vw,36px)] font-semibold leading-[1.12] tracking-[-0.03em]">{domain.headline}</h3>
              <ul className="mt-8 flex flex-wrap gap-2" aria-label={`${domain.title} skills`}>
                {domain.skills.map((s) => (
                  <li key={s} className="xp-chip rounded-full border border-fg/10 bg-fg/[0.04] px-4 py-2 text-sm text-ink transition-colors duration-300 hover:border-accent/50 hover:bg-accent/10">
                    {s}
                  </li>
                ))}
              </ul>
              <div className="xp-anim mt-10 border-t hairline pt-6">
                <p className="font-mono text-[11px] text-accent">IN PRODUCTION</p>
                <p className="mt-2 max-w-xl leading-relaxed text-muted">{domain.proof}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Marquee items={marquee} />
    </section>
  );
}
