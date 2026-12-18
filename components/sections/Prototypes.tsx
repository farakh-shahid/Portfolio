"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, MousePointerClick } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import Showcase from "@/components/demos/Showcase";
import { DEMOS, DemoModal, preloadDemos } from "@/components/demos/ProjectDemo";
import { useApp } from "@/components/Providers";
import { projects, protoSlugs, prototypes } from "@/lib/content";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useReveal } from "@/lib/useReveal";

/**
 * UI prototypes: a showcase carousel of seven fictional products, each with its own identity, for visitors
 * who want to see how I design interfaces. Sample data only, never production screenshots.
 */
export default function Prototypes() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { openCase } = useApp();
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(false);
  const [screen, setScreen] = useState<string | undefined>(undefined);
  const first = useRef(true);
  useReveal(root);

  // Fetch every product while the visitor is still near the top of the page (shortly after load,
  // in idle time), not while they scroll towards this section, where the work showed as stutter.
  // Coming close to the section still starts it, for anyone who scrolls down immediately.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let timer = 0;
    const soon = () => { timer = window.setTimeout(preloadDemos, 1800); };
    if (document.readyState === "complete") soon(); else window.addEventListener("load", soon, { once: true });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { preloadDemos(); io.disconnect(); } }, { rootMargin: "1500px 0px" });
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(timer); window.removeEventListener("load", soon); };
  }, []);

  const items = prototypes.filter((u) => projects.some((p) => protoSlugs(u).includes(p.slug)) && DEMOS[u.id]);
  const ui = items[idx];
  const p = ui ? projects.find((x) => protoSlugs(ui).includes(x.slug)) : undefined;
  const multi = ui ? protoSlugs(ui).length > 1 : false;
  const go = (d: number) => { setScreen(undefined); setIdx((i) => (i + d + items.length) % items.length); };
  // Other sections can ask for a product full screen: window.dispatchEvent(new CustomEvent("mf:open-prototype", { detail: "tessera" })).
  const itemsRef = useRef(items);
  itemsRef.current = items;
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const i = itemsRef.current.findIndex((it) => it.id === id);
      if (i < 0) return;
      setScreen(undefined);
      setIdx(i);
      setOpen(true);
    };
    window.addEventListener("mf:open-prototype", onOpen);
    return () => window.removeEventListener("mf:open-prototype", onOpen);
  }, []);

  // Slide transition: the main window rises in, the side screens slide in from each side.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (prefersReducedMotion() || !stage.current) return;
    const q = gsap.utils.selector(stage.current);
    gsap.fromTo(q(".sc-deck"), { y: 36, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 1.25, ease: "power3.out", clearProps: "transform,opacity" });
    gsap.fromTo(q(".sc-bar"), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", delay: 0.2 });
    gsap.fromTo(q(".sc-caption > *"), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.95, stagger: 0.07, ease: "power3.out" });
  }, [idx]);

  if (!ui || !p) return null;
  const d = DEMOS[ui.id];

  return (
    <section id="interfaces" ref={root} className="relative overflow-hidden border-t hairline py-[clamp(88px,10vw,140px)]">
      <div className="container-x relative">
        <SectionHeading
          index="04"
          label="UI prototypes"
          title={<>Seven products, <span className="serif-accent font-normal">seven identities.</span></>}
          intro="Fictional products I designed and built to show the interfaces behind the kinds of systems in my case studies — from a classic admin dashboard to clinical records. Each has its own brand, layout and type, and they all work: click around, or open one full screen. Every name and number inside is sample data."
        />

        <div ref={stage} data-reveal="scale" className="mt-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-5">
            <div className="sc-caption max-w-2xl">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
                <span className="text-accent">{multi ? "All" : p.index}</span>
                <span>{ui.kind}</span>
                <span className="h-1 w-1 rounded-full bg-fg/25" />
                <span>{multi ? "Covers all four case studies" : <>Related case study: {p.title.replace(/\u2011/g, "-")}</>}</span>
              </div>
              <h3 className="mt-2 text-[clamp(24px,2.4vw,34px)] font-semibold tracking-[-0.03em]">{ui.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{ui.blurb}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-dim">{String(idx + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
              <button type="button" onClick={() => go(-1)} aria-label="Previous prototype" className="grid h-11 w-11 place-items-center rounded-full border border-fg/15 text-ink transition-colors hover:border-accent hover:text-accent"><ArrowLeft className="h-4 w-4" /></button>
              <button type="button" onClick={() => go(1)} aria-label="Next prototype" className="grid h-11 w-11 place-items-center rounded-full border border-fg/15 text-ink transition-colors hover:border-accent hover:text-accent"><ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>

          <div
            className="relative"
            role="region"
            aria-roledescription="carousel"
            aria-label="UI prototypes"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); }}
          >
            <Showcase key={ui.id} id={ui.id} stack={ui.stack ?? p.stack} screenStack={ui.screenStack} onScreen={setScreen} onExpand={(s) => { setScreen(s); setOpen(true); }} />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <ul className="flex flex-wrap gap-1.5" aria-label="Things to try">
              {ui.tryThis.map((t) => (
                <li key={t} className="flex items-center gap-1.5 rounded-full border border-fg/10 px-3 py-1.5 text-xs text-muted">
                  <MousePointerClick className="h-3 w-3 text-accent" /> {t}
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full border border-fg/15 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent">
                <Maximize2 className="h-4 w-4" /> Open full screen
              </button>
              {multi ? null : <button type="button" onClick={() => openCase(p.slug)} className="flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-accent">
                Case study <ArrowUpRight className="h-4 w-4" />
              </button>}
            </div>
          </div>

          <div className="mt-6 flex justify-center gap-2" role="tablist" aria-label="Choose a prototype">
            {items.map((u, i) => (
              <button
                key={u.id}
                type="button"
                role="tab"
                aria-selected={i === idx}
                aria-label={u.name}
                onClick={() => { setScreen(undefined); setIdx(i); }}
                className={`h-2 rounded-full transition-all duration-500 ${i === idx ? "w-8 bg-accent" : "w-2 bg-fg/20 hover:bg-fg/40"}`}
              />
            ))}
          </div>
        </div>
      </div>
      {open ? <DemoModal name={d.name} url={d.url} C={d.C} screens={d.screens} tab={screen} onClose={() => setOpen(false)} /> : null}
    </section>
  );
}
