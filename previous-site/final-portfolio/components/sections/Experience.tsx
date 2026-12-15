"use client";

import { useGSAP } from "@gsap/react";
import { Building2, Compass, TrendingUp, Users } from "lucide-react";
import { useRef } from "react";
import SectionHeading from "@final/components/ui/SectionHeading";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@final/lib/gsap";
import { useReveal } from "@final/lib/useReveal";
import { experience } from "@final/lib/content";

const COLS = [
  { key: "leadership", label: "Leadership", icon: Users },
  { key: "architecture", label: "Architecture decisions", icon: Compass },
  { key: "impact", label: "Impact", icon: TrendingUp },
] as const;

export default function Experience() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.utils.toArray<HTMLElement>(".xp-dot").forEach((d) => d.classList.add("is-on"));
        return;
      }
      gsap.fromTo(".xp-line", { scaleY: 0 }, {
        scaleY: 1, ease: "none",
        scrollTrigger: { trigger: ".xp-list", start: "top 60%", end: "bottom 60%", scrub: true },
      });
      // Nodes light up as the line reaches them (colour comes from theme tokens via .is-on).
      gsap.utils.toArray<HTMLElement>(".xp-dot").forEach((dot) => {
        ScrollTrigger.create({ trigger: dot, start: "top 60%", end: "max", onToggle: (self) => dot.classList.toggle("is-on", self.isActive) });
      });
    },
    { scope: root },
  );

  return (
    <section id="experience" ref={root} className="relative border-t hairline py-[clamp(88px,10vw,140px)]">
      <div className="container-x">
        <SectionHeading
          index="04"
          label="Experience & career journey"
          title={<>From engineer to <span className="serif-accent font-normal">engineering leader.</span></>}
          intro="Four companies across the US, Canada and Pakistan — each role wider in scope: features, then systems, then teams and technical direction."
        />

        <div className="xp-list relative mt-20">
          <div className="absolute bottom-0 left-[7px] top-0 w-px bg-fg/10 lg:left-[calc(30%+7px)]" aria-hidden="true" />
          <div className="xp-line absolute bottom-0 left-[7px] top-0 w-px origin-top bg-gradient-to-b from-accent via-accent-2 to-warm lg:left-[calc(30%+7px)]" aria-hidden="true" />

          <ol className="space-y-20">
            {experience.map((r) => (
              <li key={r.company} className="relative grid gap-6 pl-10 lg:grid-cols-[30%_1fr] lg:gap-0 lg:pl-0">
                <span className="xp-dot absolute left-0 top-2 h-[15px] w-[15px] rounded-full border-2 border-accent bg-bg-2 lg:left-[30%]" aria-hidden="true" />
                <div data-reveal="left" className="lg:sticky lg:top-32 lg:self-start lg:pr-12">
                  <p className="font-mono text-sm text-accent">{r.period}</p>
                  <h3 className="mt-3 flex items-center gap-2 text-[clamp(26px,2.6vw,38px)] font-semibold tracking-[-0.04em]">
                    <Building2 className="h-6 w-6 text-dim" aria-hidden="true" />{r.company}
                  </h3>
                  <p className="mt-1 text-muted">{r.location}</p>
                  {r.team ? <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-xs text-accent"><Users className="h-3.5 w-3.5" />{r.team}</span> : null}
                </div>

                <div data-reveal className="glass rounded-[28px] p-7 sm:p-9 lg:ml-12">
                  <h4 className="text-[clamp(20px,1.8vw,26px)] font-semibold tracking-[-0.03em]">{r.title}</h4>
                  <p className="mt-2 max-w-2xl leading-relaxed text-muted">{r.summary}</p>
                  <div className="mt-8 grid gap-8 md:grid-cols-3">
                    {COLS.map(({ key, label, icon: Icon }) => (
                      <div key={key}>
                        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-dim"><Icon className="h-3.5 w-3.5 text-accent" />{label}</p>
                        <ul className="mt-3 space-y-3">
                          {r[key].map((item) => <li key={item} className="text-[14.5px] leading-relaxed text-ink/85">{item}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <ul className="mt-8 flex flex-wrap gap-1.5 border-t hairline pt-6" aria-label="Technologies">
                    {r.stack.map((s) => <li key={s} className="rounded-full bg-fg/[0.05] px-3 py-1 text-xs text-muted">{s}</li>)}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
