"use client";

import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowRight, ArrowUpRight, MoveRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/Providers";
import Magnetic from "@/components/ui/Magnetic";
import ProjectArt from "@/components/sections/ProjectArt";
import { StatusBadge } from "@/components/sections/ArchDiagram";
import { gsap, type ScrollTrigger } from "@/lib/gsap";
import { projects, type Project } from "@/lib/content";

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(-1);
  const { scrollTo } = useApp();

  /** Where the pinned track must be to bring slide `i` to the left edge (0–1 of the pin). */
  const slideProgress = (i: number) => {
    const el = track.current, slide = document.getElementById(`project-${projects[i].slug}`);
    if (!el || !slide) return 0;
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    return Math.min(1, Math.max(0, (slide.offsetLeft - pad) / (el.scrollWidth - window.innerWidth)));
  };

  /** Jump straight to a project — through the pinned scroll on desktop, plain scroll elsewhere. */
  const jump = (i: number) => {
    const st = pin.current;
    if (st && st.isActive !== undefined && window.matchMedia("(min-width: 1024px)").matches && st.end > st.start) {
      scrollTo(st.start + slideProgress(i) * (st.end - st.start) + 2);
    } else {
      scrollTo(`project-${projects[i].slug}`);
    }
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Desktop: pin the section and scroll the showcase sideways.
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              let cur = -1;
              projects.forEach((_, i) => { if (self.progress >= slideProgress(i) - 0.08) cur = i; });
              setActive((prev) => (prev === cur ? prev : cur));
            },
          },
        });
        pin.current = tween.scrollTrigger ?? null;
        gsap.utils.toArray<HTMLElement>(".pj-art-inner").forEach((art) => {
          gsap.fromTo(art, { xPercent: -8, scale: 1.12 }, {
            xPercent: 8, scale: 1.12, ease: "none",
            scrollTrigger: { trigger: art, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
          });
        });
        gsap.utils.toArray<HTMLElement>(".pj-copy").forEach((copy) => {
          gsap.from(copy.querySelectorAll(".pj-in"), {
            y: 40, opacity: 0, stagger: 0.06, duration: 0.9, ease: "expo.out",
            scrollTrigger: { trigger: copy, containerAnimation: tween, start: "left 75%", once: true },
          });
        });
        gsap.to(".pj-progress", {
          scaleX: 1, ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });
      });
      // Tablet / mobile: simple reveals.
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".pj-card").forEach((c) =>
          gsap.from(c, { y: 60, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 85%", once: true } }),
        );
      });
      return () => { mm.revert(); pin.current = null; };
    },
    { scope: root },
  );

  // Desktop cards have a fixed height (horizontal scroll). If a card's copy doesn't fit, drop the
  // lowest-priority lines one step at a time (description, third highlight, status, tech chips,
  // tagline, highlights) so the
  // "View case study" button is always fully visible, whatever the content or screen height.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const steps = ["pj-fit-1", "pj-fit-2", "pj-fit-3", "pj-fit-4", "pj-fit-5", "pj-fit-6"];
    const fit = () => {
      el.querySelectorAll<HTMLElement>(".pj-copy").forEach((c) => {
        c.classList.remove(...steps);
        if (!window.matchMedia("(min-width: 1024px)").matches) return;
        // Measure layout boxes (offsetHeight ignores the reveal animation's transforms).
        const overflows = () => {
          const cs = getComputedStyle(c);
          const avail = c.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
          const kids = [...c.children] as HTMLElement[];
          const used = kids.reduce((n, k) => n + k.offsetHeight, 0) + (parseFloat(cs.rowGap) || 0) * Math.max(0, kids.length - 1);
          return used > avail + 1;
        };
        for (const s of steps) {
          if (!overflows()) break;
          c.classList.add(s);
        }
      });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  return (
    <section id="projects" ref={root} className="relative overflow-hidden border-t hairline bg-bg-2 lg:h-screen">
      <div ref={track} className="flex flex-col gap-6 px-5 py-24 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-8 lg:px-[6vw] lg:py-0">
        <div className="flex shrink-0 flex-col justify-center lg:w-[34vw] lg:pr-10">
          <div className="mb-6 flex items-center gap-3">
            <span className="font-mono text-xs text-dim">03</span>
            <span className="h-px w-10 bg-accent/60" />
            <span className="eyebrow">Featured projects</span>
          </div>
          <h2 className="text-[clamp(40px,5.6vw,88px)] font-semibold leading-[0.98] tracking-[-0.05em]">
            Systems in <span className="serif-accent font-normal text-accent">production.</span>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            Four engagements, each with the architecture, my role and the outcome. Jump to one, or open any case study for the full story.
          </p>
          <nav aria-label="Jump to a project" className="mt-8 flex flex-wrap gap-2 lg:hidden">
            {projects.map((p, i) => (
              <button key={p.slug} type="button" onClick={() => jump(i)} className="rounded-full border border-fg/10 px-3.5 py-2 text-sm text-muted hover:border-accent hover:text-ink">
                <span className="font-mono text-xs text-accent">{p.index}</span> {p.title}
              </button>
            ))}
          </nav>
          <p className="mt-10 hidden items-center gap-3 font-mono text-xs text-dim lg:flex">
            keep scrolling <MoveRight className="h-4 w-4 animate-pulse text-accent" />
            <button type="button" onClick={() => scrollTo("experience")} className="ml-4 flex items-center gap-1.5 rounded-full border border-fg/10 px-3 py-1.5 text-muted transition-colors hover:border-fg/30 hover:text-ink">
              skip projects <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </p>
        </div>

        {projects.map((p, i) => <Slide key={p.slug} project={p} flip={i % 2 === 1} />)}

        <div className="hidden shrink-0 lg:block lg:w-[6vw]" aria-hidden="true" />
      </div>

      {/* Project index: jump between slides without scrolling through all of them. */}
      <nav aria-label="Project index" className="absolute bottom-12 right-[6vw] z-10 hidden items-center gap-2 lg:flex">
        {projects.map((p, i) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => jump(i)}
            aria-current={active === i ? "true" : undefined}
            className={`glass flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 ${active === i ? "!border-accent text-ink" : "text-muted hover:text-ink"}`}
          >
            <span className={`font-mono ${active === i ? "text-accent" : "text-dim"}`}>{p.index}</span>
            <span className="max-w-[18ch] truncate">{p.title}</span>
          </button>
        ))}
      </nav>
      <div className="absolute bottom-8 left-[6vw] right-[6vw] hidden h-px bg-fg/10 lg:block" aria-hidden="true">
        <div className="pj-progress h-px origin-left scale-x-0 bg-gradient-to-r from-accent to-accent-2" />
      </div>
    </section>
  );
}

function Slide({ project: p, flip }: { project: Project; flip: boolean }) {
  const { openCase } = useApp();
  return (
    <article
      id={`project-${p.slug}`}
      className={`pj-card group relative flex shrink-0 flex-col overflow-hidden elev rounded-[32px] border hairline bg-panel lg:h-[min(80vh,780px)] lg:w-[min(84vw,1240px)] ${flip ? "lg:flex-row-reverse" : "lg:flex-row"}`}
      aria-labelledby={`pj-${p.slug}`}
    >
      <button
        type="button"
        onClick={() => openCase(p.slug)}
        data-cursor="View"
        aria-label={`Open case study: ${p.title}`}
        className="relative aspect-[4/3] w-full overflow-hidden lg:aspect-auto lg:h-full lg:w-[46%]"
      >
        <div className="pj-art-inner absolute inset-0 transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]">
          <ProjectArt kind={p.art} />
        </div>
        <span className="absolute left-6 top-6 font-mono text-[clamp(56px,7vw,120px)] font-medium leading-none tracking-[-0.06em] text-fg/[0.07]">{p.index}</span>
      </button>

      <div className="pj-copy flex min-h-0 flex-1 flex-col justify-between gap-5 p-7 sm:p-10 lg:px-12 lg:py-[min(40px,4vh)]">
        <div>
          <div className="pj-in flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted">
            <span className="text-accent">{p.company}</span>
            <span>{p.period}</span>
            <span className="text-dim">{p.role}</span>
          </div>
          {p.status ? (
            <ul className="pj-in pj-status mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-muted" aria-label="Delivery status">
              {p.status.slice(0, 2).map((st) => <li key={st.label} className="flex items-center gap-1.5">{st.label}<StatusBadge state={st.state} /></li>)}
              {p.status.length > 2 ? <li className="text-dim">+{p.status.length - 2} more in the case study</li> : null}
            </ul>
          ) : null}
          <h3 id={`pj-${p.slug}`} className="pj-in mt-5 text-[clamp(28px,min(3.2vw,5.4vh),50px)] font-semibold leading-[1] tracking-[-0.045em]">{p.title}</h3>
          <p className="pj-in pj-tag serif-accent mt-3 text-[clamp(18px,min(1.8vw,2.9vh),26px)] text-ink/80">{p.tagline}</p>
          <p className="pj-in pj-desc mt-4 max-w-xl text-[15px] leading-relaxed text-muted lg:line-clamp-3">{p.description}</p>
          <ul className="pj-in pj-hls mt-5 space-y-2">
            {p.highlights.map((h) => (
              <li key={h} className="pj-hl flex gap-3 text-[15px] leading-snug text-ink/85">
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{h}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <dl className="pj-in grid grid-cols-3 gap-4 border-y hairline py-4">
            {p.outcomes.map((o) => (
              <div key={o.label}>
                <dt className="sr-only">{o.label}</dt>
                <dd className="font-mono text-[clamp(20px,min(2.4vw,3.8vh),36px)] font-medium tracking-[-0.04em] text-ink">{o.value}</dd>
                <dd className="mt-1 text-xs leading-snug text-muted">{o.label}</dd>
              </div>
            ))}
          </dl>
          <div className="pj-in mt-5 flex flex-wrap items-center justify-between gap-4">
            <ul className="pj-tech flex flex-wrap gap-1.5" aria-label="Technologies">
              {p.stack.slice(0, 5).map((s) => <li key={s} className="rounded-full border border-fg/10 px-3 py-1 text-xs text-muted">{s}</li>)}
            </ul>
            <div className="flex shrink-0 items-center gap-2">
              <Magnetic strength={0.3}>
                <button type="button" onClick={() => openCase(p.slug)} className="flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-bg transition-colors hover:bg-accent">
                  View case study <ArrowUpRight className="h-4 w-4" />
                </button>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
