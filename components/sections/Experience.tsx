"use client";

import { useGSAP } from "@gsap/react";
import { ArrowDown, Building2, Compass, MapPin, MoveRight, TrendingUp, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/Providers";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { experience, projects, type Role } from "@/lib/content";

const COLS = [
  { key: "leadership", label: "Leadership", icon: Users },
  { key: "architecture", label: "Architecture decisions", icon: Compass },
  { key: "impact", label: "Impact", icon: TrendingUp },
] as const;

/** The arc the section tells: each role wider in scope than the last. */
const SCOPES = ["Features", "Systems", "Teams", "Direction"] as const;

/** Most recent first, the way recruiters read a career. */
const ROLES = experience;
/** The scope chart in the intro reads oldest to newest, so it shows the climb. */
const CLIMB = [...experience].reverse();
const year = (r: Role) => r.period.match(/\d{4}/)?.[0] ?? "";

/** "30,000+" → { pre: "", n: 30000, post: "+" }; anything with two numbers (ranges, before → after) stays as text. */
function parseMetric(v: string) {
  const m = v.match(/^(\D*?)(\d[\d,]*)(\D*)$/);
  if (!m) return null;
  return { pre: m[1], n: Number(m[2].replace(/,/g, "")), post: m[3], comma: m[2].includes(",") };
}

/**
 * Experience: the career as a pinned, sideways journey on desktop (same scroll language as
 * "Systems in production"), one slide per role, most recent first.
 * - A career rail along the bottom fills as you scroll; its year stops jump straight to a role.
 * - Each slide reveals in steps as it arrives: identity, the scope meter (Features → Direction)
 *   filling segment by segment, headline numbers counting up, then the three columns.
 * - The big ghost number drifts at a different speed from the card (parallax).
 * Tablet and phone get a vertical stack with the same reveals; reduced motion shows everything at once.
 */
export default function Experience() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(-1);
  const [stops, setStops] = useState<number[]>(ROLES.map((_, i) => i / Math.max(1, ROLES.length - 1)));
  const { scrollTo } = useApp();

  /** Pin progress (0–1) at which slide `i` sits in the middle of the screen. */
  const slideProgress = (i: number) => {
    const el = track.current, slide = document.getElementById(`xp-${i}`);
    if (!el || !slide) return 0;
    const centre = slide.offsetLeft + slide.offsetWidth / 2 - window.innerWidth / 2;
    return Math.min(1, Math.max(0, centre / (el.scrollWidth - window.innerWidth)));
  };

  const jump = (i: number) => {
    const st = pin.current;
    if (st && window.matchMedia("(min-width: 1024px)").matches && st.end > st.start) {
      scrollTo(st.start + slideProgress(i) * (st.end - st.start) + 1);
    } else {
      scrollTo(`xp-${i}`);
    }
  };

  useGSAP(
    () => {
      // With `end`, the reveal is tied to scroll position (scrubbed): the card builds in as it
      // arrives instead of showing up empty and then popping its content in on a timer.
      const reveal = (slide: HTMLElement, opts: { containerAnimation?: gsap.core.Animation; start: string; end?: string; wipe?: boolean }) => {
        const { wipe, ...trigger } = opts;
        const tl = gsap.timeline({ scrollTrigger: { trigger: slide, ...(trigger.end ? { scrub: 0.6 } : { once: true }), ...trigger } });
        // Soft diagonal wipe opens the coloured identity panel, then the content follows.
        if (wipe) {
          tl.fromTo(slide.querySelector(".xp-id"),
            { clipPath: "polygon(0% 0%, 0% 0%, -35% 100%, 0% 100%)" },
            { clipPath: "polygon(0% 0%, 135% 0%, 100% 100%, 0% 100%)", duration: 1.1, ease: "power3.inOut", clearProps: "clipPath" }, 0);
        }
        const t0 = wipe ? 0.35 : 0;
        tl.from(slide.querySelectorAll(".xp-in"), { y: 36, opacity: 0, stagger: 0.07, duration: 0.9, ease: "expo.out" }, t0)
          .fromTo(slide.querySelectorAll(".xp-seg-fill"), { scaleX: 0 }, { scaleX: 1, stagger: 0.18, duration: 0.6, ease: "power2.out" }, t0 + 0.25)
          .from(slide.querySelectorAll(".xp-col li"), { y: 14, opacity: 0, stagger: 0.035, duration: 0.6, ease: "power3.out" }, t0 + 0.35);
        slide.querySelectorAll<HTMLElement>(".xp-num[data-n]").forEach((el) => {
          const n = Number(el.dataset.n), comma = el.dataset.comma === "1";
          const o = { v: 0 };
          el.textContent = "0";
          tl.to(o, {
            v: n, duration: 1.4, ease: "power2.out",
            onUpdate: () => { const r = Math.round(o.v); el.textContent = comma ? r.toLocaleString("en-US") : String(r); },
          }, t0 + 0.3);
        });
      };

      const arrive = (slide: HTMLElement) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: slide, start: "top bottom", end: "top 20%", scrub: 0.6 } });
        tl.from(slide.querySelectorAll(".xp-in"), { y: (k: number) => 30 + k * 10, stagger: 0.04, ease: "power2.out" }, 0)
          .from(slide.querySelectorAll(".xp-col li"), { y: (k: number) => 16 + (k % 3) * 8, stagger: 0.02, ease: "power2.out" }, 0.1)
          .fromTo(slide.querySelectorAll(".xp-seg-fill"), { scaleX: 0 }, { scaleX: 1, stagger: 0.12, ease: "power2.out" }, 0.3);
        slide.querySelectorAll<HTMLElement>(".xp-num[data-n]").forEach((el) => {
          const n = Number(el.dataset.n), comma = el.dataset.comma === "1";
          const o = { v: 0 };
          tl.to(o, {
            v: n, ease: "power2.out", duration: 0.8,
            onUpdate: () => { const r = Math.round(o.v); el.textContent = comma ? r.toLocaleString("en-US") : String(r); },
          }, 0.2);
        });
      };

      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const el = track.current!;
        const rail = root.current!.querySelector<HTMLElement>(".xp-rail")!;
        const marker = root.current!.querySelector<HTMLElement>(".xp-marker")!;
        const markerX = gsap.quickTo(marker, "x", { duration: 0.6, ease: "power3.out" });
        const distance = () => el.scrollWidth - window.innerWidth;
        const nearest = (p: number) => {
          let best = 0;
          ROLES.forEach((_, i) => { if (Math.abs(slideProgress(i) - p) < Math.abs(slideProgress(best) - p)) best = i; });
          return best;
        };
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
            onRefresh: (self) => { setStops(ROLES.map((_, i) => slideProgress(i))); gsap.set(marker, { x: self.progress * rail.offsetWidth }); },
            onUpdate: (self) => {
              markerX(self.progress * rail.offsetWidth);
              const cur = nearest(self.progress);
              setActive((prev) => (prev === cur ? prev : cur));
            },
          },
        });
        pin.current = tween.scrollTrigger ?? null;

        // Spotlight: the card in the middle is flat and bright; cards either side turn away, shrink and dim.
        gsap.utils.toArray<HTMLElement>(".xp-card").forEach((card) => {
          gsap.set(card, { transformPerspective: 1800, transformOrigin: "50% 50%" });
          gsap.timeline({ scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true } })
            .fromTo(card, { rotateY: -16, scale: 0.88, opacity: 0.45 }, { rotateY: 0, scale: 1, opacity: 1, ease: "power1.out", duration: 1 })
            .to(card, { rotateY: 16, scale: 0.88, opacity: 0.45, ease: "power1.in", duration: 1 });
        });
        gsap.utils.toArray<HTMLElement>(".xp-ghost").forEach((g) => {
          gsap.fromTo(g, { xPercent: -14 }, {
            xPercent: 14, ease: "none",
            scrollTrigger: { trigger: g, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
          });
        });
        // The first role arrives with the section, scrolling up into view. Its content is never hidden
        // (an empty card frame read as a blink): the text drifts into place at staggered speeds, the
        // scope bar fills and the numbers count, all tied to scroll.
        // Later roles slide in from the right inside the pin, building in as they travel.
        gsap.utils.toArray<HTMLElement>(".xp-card").forEach((slide, i) =>
          i === 0
            ? arrive(slide)
            : reveal(slide, { containerAnimation: tween, start: "left 98%", end: "left 40%", wipe: true }),
        );
        gsap.to(".xp-rail-fill", {
          scaleX: 1, ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        });

      });

      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".xp-card").forEach((slide) => {
          gsap.from(slide, { y: 60, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: slide, start: "top 85%", once: true } });
          reveal(slide, { start: "top 75%" });
        });
      });

      return () => { mm.revert(); pin.current = null; };
    },
    { scope: root },
  );

  // Desktop slides have a fixed height: if a slide's copy doesn't fit, drop the lowest-priority
  // parts one step at a time (summary, third bullet, stack chips, numbers) so nothing is cut off.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const steps = ["xp-fit-1", "xp-fit-2", "xp-fit-3", "xp-fit-4"];
    const fit = () => {
      let changed = false;
      el.querySelectorAll<HTMLElement>(".xp-body").forEach((c) => {
        const before = c.className;
        c.classList.remove(...steps);
        if (!window.matchMedia("(min-width: 1024px)").matches) return;
        const overflows = () => c.scrollHeight > c.clientHeight + 1;
        for (const s of steps) {
          if (!overflows()) break;
          c.classList.add(s);
        }
        if (c.className !== before) changed = true;
      });
      if (changed) ScrollTrigger.refresh();
    };
    fit();
    const ro = new ResizeObserver(() => fit());
    ro.observe(el);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  return (
    <section id="experience" ref={root} className="relative overflow-hidden border-t hairline lg:h-screen">
      <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
        <div className="absolute -left-40 top-1/4 h-[520px] w-[520px] rounded-full bg-accent/[0.07] blur-[120px]" />
        <div className="absolute -right-40 bottom-0 h-[520px] w-[520px] rounded-full bg-accent-2/[0.07] blur-[120px]" />
      </div>

      <div ref={track} className="relative flex flex-col gap-6 px-5 py-24 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-8 lg:px-[6vw] lg:py-0">
        <div className="flex shrink-0 flex-col justify-center lg:w-[34vw] lg:pr-10">
          <div className="mb-6 flex items-center gap-3">
            <span className="font-mono text-xs text-dim">05</span>
            <span className="h-px w-10 bg-accent/60" />
            <span className="eyebrow">Experience & career journey</span>
          </div>
          <h2 className="text-[clamp(40px,5.2vw,84px)] font-semibold leading-[0.98] tracking-[-0.05em]">
            From engineer to <span className="serif-accent font-normal text-accent">engineering leader.</span>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
            Four companies across the US, Canada and Pakistan, newest first. Each role was wider in scope than the one before: features, then systems, then teams and technical direction.
          </p>

          {/* The arc in one glance: scope widening role by role. */}
          <p className="mt-8 font-mono text-[11px] uppercase tracking-wider text-dim">How the scope grew</p>
          <ol className="mt-3 flex max-w-md items-end gap-1.5" aria-label="Scope by role, oldest first">
            {CLIMB.map((r, i) => (
              <li key={r.company} className="flex-1">
                <span className="block rounded-md bg-gradient-to-t from-accent/70 to-accent-2/60" style={{ height: `${10 + r.scope * 12}px`, opacity: 0.35 + r.scope * 0.16 }} />
                <span className="mt-2 block font-mono text-[10px] text-dim">{year(r)}</span>
                <span className="block truncate text-[11px] text-muted">{SCOPES[r.scope - 1]}</span>
                <span className="sr-only">{`${r.company}: ${SCOPES[r.scope - 1]}`}</span>
                {i === CLIMB.length - 1 ? <span className="sr-only"> (current)</span> : null}
              </li>
            ))}
          </ol>

          <nav aria-label="Jump to a role" className="mt-8 flex flex-wrap gap-2 lg:hidden">
            {ROLES.map((r, i) => (
              <button key={r.company} type="button" onClick={() => jump(i)} className="rounded-full border border-fg/10 px-3.5 py-2 text-sm text-muted hover:border-accent hover:text-ink">
                <span className="font-mono text-xs text-accent">{year(r)}</span> {r.company}
              </button>
            ))}
          </nav>
          <p className="mt-10 hidden items-center gap-3 font-mono text-xs text-dim lg:flex">
            keep scrolling <MoveRight className="h-4 w-4 animate-pulse text-accent" />
            <button type="button" onClick={() => scrollTo("leadership")} className="ml-4 flex items-center gap-1.5 rounded-full border border-fg/10 px-3 py-1.5 text-muted transition-colors hover:border-fg/30 hover:text-ink">
              skip journey <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </p>
        </div>

        {ROLES.map((r, i) => <RoleSlide key={r.company} role={r} i={i} current={i === 0} />)}

        <div className="hidden shrink-0 lg:block lg:w-[6vw]" aria-hidden="true" />
      </div>

      {/* Career rail: fills as you scroll; each year jumps to its role. */}
      <div className="xp-rail absolute bottom-10 left-[calc(6vw+48px)] right-[calc(6vw+120px)] hidden h-10 lg:block">
        <div className="absolute left-0 right-0 top-[7px] h-px bg-fg/10" aria-hidden="true">
          <div className="xp-rail-fill h-px origin-left scale-x-0 bg-gradient-to-r from-accent via-accent-2 to-warm" />
        </div>
        {/* Travelling marker: a glowing dot that rides the rail, with the year rolling above it. */}
        <div className="xp-marker pointer-events-none absolute left-0 top-0 z-10 -translate-x-1/2" aria-hidden="true">
          <div className="absolute bottom-[22px] left-1/2 h-6 -translate-x-1/2 overflow-hidden rounded-full border border-accent/40 bg-panel px-2.5 shadow-[0_6px_20px_-8px_rgb(var(--glow)/0.6)]">
            <div className="transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]" style={{ transform: `translateY(${-Math.max(0, active) * 24}px)` }}>
              {ROLES.map((r, i) => (
                <span key={r.company} className="flex h-6 items-center whitespace-nowrap font-mono text-[11px] font-medium text-accent">{year(r)}</span>
              ))}
            </div>
          </div>
          <span className="block h-[15px] w-[15px] rounded-full bg-accent shadow-[0_0_0_6px_rgb(var(--glow)/0.22),0_0_24px_rgb(var(--glow)/0.8)]" />
        </div>
        <nav aria-label="Career timeline">
          {ROLES.map((r, i) => (
            <button
              key={r.company}
              type="button"
              onClick={() => jump(i)}
              aria-current={active === i ? "true" : undefined}
              className="group absolute top-0 flex -translate-x-1/2 flex-col items-center gap-1.5"
              style={{ left: `${(stops[i] ?? 0) * 100}%` }}
            >
              <span className={`h-[15px] w-[15px] rounded-full border-2 transition-all duration-300 ${active >= i ? "scale-110 border-accent bg-accent shadow-[0_0_0_5px_rgb(var(--glow)/0.18)]" : "border-fg/25 bg-bg group-hover:border-accent"}`} />
              <span className={`whitespace-nowrap font-mono text-[11px] transition-colors ${active === i ? "text-ink" : "text-dim group-hover:text-muted"}`}>
                {year(r)} · {r.company}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}

function RoleSlide({ role: r, i, current }: { role: Role; i: number; current: boolean }) {
  const { openCase } = useApp();
  const cases = (r.caseStudies ?? []).map((slug) => projects.find((p) => p.slug === slug)).filter((p): p is (typeof projects)[number] => !!p);
  const openPrototype = () => r.prototype && window.dispatchEvent(new CustomEvent("mf:open-prototype", { detail: r.prototype }));
  // The whole identity panel opens the role's main case study (or its prototype). For keyboard users the
  // company name is the real button, so the heading keeps its meaning.
  const primary = cases[0] ? () => openCase(cases[0].slug) : r.prototype ? openPrototype : undefined;
  return (
    <article
      id={`xp-${i}`}
      className="xp-card relative flex shrink-0 flex-col overflow-hidden elev rounded-[32px] border hairline bg-panel lg:h-[min(74vh,720px)] lg:w-[min(84vw,1240px)] lg:flex-row"
      aria-labelledby={`xp-h-${i}`}
    >
      {/* Identity panel */}
      <div
        onClick={primary}
        data-cursor={cases.length ? "Case study" : r.prototype ? "Dashboard" : undefined}
        className={`xp-id group/id relative flex flex-col justify-between overflow-hidden border-b hairline bg-bg-2 p-7 sm:p-9 lg:w-[36%] lg:border-b-0 lg:border-r lg:p-10 ${primary ? "cursor-pointer" : ""}`}
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />
          <div className="absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-accent-2/10 blur-3xl" />
          <div className="absolute inset-0 opacity-[0.35] [background-image:radial-gradient(color-mix(in_srgb,var(--fg)_14%,transparent)_1px,transparent_1.2px)] [background-size:18px_18px]" />
          <span className="xp-ghost absolute right-0 top-[34%] font-mono text-[clamp(110px,11vw,180px)] font-medium leading-none tracking-[-0.08em] text-fg/[0.06]">{String(i + 1).padStart(2, "0")}</span>
        </div>

        <div className="relative">
          <p className="xp-in flex items-center gap-2 font-mono text-sm text-accent">
            {r.period}
            {current ? <span className="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] uppercase tracking-wider">Now</span> : null}
          </p>
          <h3 id={`xp-h-${i}`} className="xp-in mt-4 flex items-center gap-2.5 text-[clamp(30px,3vw,46px)] font-semibold leading-none tracking-[-0.045em]">
            <Building2 className="h-6 w-6 shrink-0 text-dim" aria-hidden="true" />
            {primary ? (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); primary(); }}
                className="text-left"
                aria-label={cases[0] ? `${r.company}: open case study, ${cases[0].title}` : `${r.company}: open a dashboard UI prototype with fictional data`}
              >
                {r.company}
              </button>
            ) : r.company}
          </h3>
          <p className="xp-in mt-2 flex items-center gap-1.5 text-sm text-muted"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{r.location}</p>
          <p className="xp-in mt-6 text-[clamp(18px,1.6vw,22px)] font-semibold tracking-[-0.02em]">{r.title}</p>
          {r.team ? <span className="xp-in mt-3 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-xs text-accent"><Users className="h-3.5 w-3.5" aria-hidden="true" />{r.team}</span> : null}
        </div>

        {/* Scope meter: how wide this role reached. */}
        <div className="xp-in relative mt-8">
          <p className="font-mono text-[11px] uppercase tracking-wider text-dim">Scope</p>
          <ol className="mt-2.5 grid grid-cols-4 gap-1.5" aria-label={`Scope: ${SCOPES[r.scope - 1]}`}>
            {SCOPES.map((s, k) => (
              <li key={s}>
                <span className="block h-1.5 overflow-hidden rounded-full bg-fg/10">
                  {k < r.scope ? <span className="xp-seg-fill block h-full origin-left rounded-full bg-gradient-to-r from-accent to-accent-2" /> : null}
                </span>
                <span className={`mt-1.5 block text-[11px] ${k < r.scope ? "text-ink/80" : "text-dim"}`}>{s}</span>
              </li>
            ))}
          </ol>

        </div>
      </div>

      {/* Body */}
      <div className="xp-body flex min-h-0 flex-1 flex-col gap-6 p-7 sm:p-9 lg:overflow-hidden lg:p-10">
        <p className="xp-in xp-summary max-w-2xl text-[clamp(16px,1.3vw,19px)] leading-relaxed text-ink/85">{r.summary}</p>

        <dl className="xp-in xp-metrics flex flex-wrap gap-x-10 gap-y-4 border-y hairline py-5">
          {r.metrics.map((m) => {
            const p = parseMetric(m.value);
            return (
              <div key={m.label}>
                <dt className="sr-only">{m.label}</dt>
                <dd className="font-mono text-[clamp(26px,2.4vw,38px)] font-medium leading-none tracking-[-0.04em] text-ink">
                  {p ? <>{p.pre}<span className="xp-num" data-n={p.n} data-comma={p.comma ? "1" : "0"}>{m.value.slice(p.pre.length, m.value.length - p.post.length)}</span>{p.post}</> : m.value}
                </dd>
                <dd className="mt-1.5 text-xs text-muted" aria-hidden="true">{m.label}</dd>
              </div>
            );
          })}
        </dl>

        <div className="grid gap-7 md:grid-cols-3">
          {COLS.map(({ key, label, icon: Icon }) => (
            <div key={key} className="xp-col">
              <p className="xp-in flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-dim"><Icon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />{label}</p>
              <ul className="xp-list mt-3 space-y-2.5">
                {r[key].map((item) => (
                  <li key={item} className="relative pl-3.5 text-[14px] leading-relaxed text-ink/85 before:absolute before:left-0 before:top-[0.62em] before:h-1 before:w-1 before:rounded-full before:bg-accent/70">{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <ul className="xp-in xp-stack mt-auto flex flex-wrap gap-1.5 pt-2" aria-label="Technologies">
          {r.stack.map((s) => <li key={s} className="rounded-full border border-fg/10 px-3 py-1 text-xs text-muted">{s}</li>)}
        </ul>
      </div>
    </article>
  );
}
