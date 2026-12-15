"use client";

import { useEffect, useRef } from "react";
import SectionHeading from "@final/components/ui/SectionHeading";
import { SampleTag } from "@final/components/ui/Sample";
import { testimonials } from "@final/lib/content";
import { clean, isSample, keep, tagLabel } from "@final/lib/sample";

/**
 * Recommendations. Real quotes only — hidden entirely while the list is empty.
 * Entrance: cards rise in turn, a large quotation mark draws in, then each quote writes on line by
 * line and the name follows. Hover: the card under the pointer lifts and glows, the others step back.
 */
export default function Testimonials() {
  const root = useRef<HTMLElement>(null);
  const items = keep(testimonials, (t) => t.quote);

  // Entrance is CSS keyframes switched on by one class when the list scrolls into view: robust
  // against the pinned Projects section above, which shifts scroll-trigger positions after load.
  useEffect(() => {
    const list = root.current?.querySelector(".tm-list");
    if (!list) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { list.classList.add("tm-in"); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(list);
    return () => io.disconnect();
  }, [items.length]);

  if (!items.length) return null;
  return (
    <section id="recommendations" ref={root} className="relative border-t hairline py-[clamp(88px,10vw,140px)]">
      <div className="container-x">
        <SectionHeading index="09" label="Recommendations" title={<>In other people&apos;s <span className="serif-accent font-normal">words.</span></>} />
        <ul className="tm-list mt-14 grid gap-4 md:grid-cols-3">
          {items.map((t, i) => (
            <li
              key={t.quote}
              style={{ ["--i" as string]: i }}
              className="tm-card glass relative flex flex-col overflow-hidden rounded-[28px] p-7"
            >
              <span className="tm-mark serif-accent pointer-events-none block h-10 origin-bottom-left select-none text-[72px] leading-none text-accent/80" aria-hidden="true">“</span>
              <p className="tm-quote serif-accent mt-3 text-[22px] leading-snug text-ink/90">
                {clean(t.quote)}”{isSample(t.quote) ? <SampleTag label={tagLabel(t.quote)} /> : null}
              </p>
              <div className="mt-auto pt-8">
                <span className="tm-line mb-4 block h-px w-12 origin-left bg-accent/60" aria-hidden="true" />
                <div className="tm-who">
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-sm text-muted">{t.role}{t.relation ? ` · ${t.relation}` : ""}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
