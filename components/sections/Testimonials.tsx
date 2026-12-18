"use client";

import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import SectionHeading from "@/components/ui/SectionHeading";
import { SampleTag } from "@/components/ui/Sample";
import { useApp } from "@/components/Providers";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { testimonials } from "@/lib/content";
import { clean, isSample, keep, tagLabel } from "@/lib/sample";

/**
 * Recommendations. Real quotes only — hidden entirely while the list is empty.
 *
 * Desktop: a card deck. The section pins; one quote stands in front, large and sharp, and the
 * others wait behind it, peeking out above, smaller and softly blurred. Scrolling slides the front
 * card out to the side and tucks it in at the back while the next one rises to the front. Each card holds for part of the scroll, so a reader who
 * stops never sees two cards half-swapped, and nothing snaps: the page stays where it was left.
 * Clicking a card at the back, or a name below the deck, brings that card forward.
 *
 * Mobile and reduced motion: the original grid, with its CSS entrance.
 */
export default function Testimonials() {
  const root = useRef<HTMLElement>(null);
  const items = keep(testimonials, (t) => t.quote);
  const { scrollTo } = useApp();
  const goTo = useRef<(i: number) => void>(() => {});

  // Grid entrance: CSS keyframes switched on by one class when the list scrolls into view.
  useEffect(() => {
    const list = root.current?.querySelector(".tm-list");
    if (!list) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { list.classList.add("tm-in"); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(list);
    return () => io.disconnect();
  }, [items.length]);

  useGSAP(() => {
    const section = root.current;
    const list = section?.querySelector<HTMLElement>(".tm-list");
    if (!section || !list || items.length < 2 || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".tm-card", list);
      const dots = gsap.utils.toArray<HTMLElement>(".tm-dot", section);
      const n = cards.length;
      section.classList.add("tm-pinned");
      list.classList.add("tm-stacked");

      // Hold each card for the first and last fifth of every step; ease the swap in between.
      const hold = 0.2;
      const settle = (raw: number) => {
        const k = Math.min(Math.floor(raw), n - 2);
        const t = raw - k;
        const u = gsap.utils.clamp(0, 1, (t - hold) / (1 - hold * 2));
        return k + u * u * (3 - 2 * u);
      };

      // Depth e: 0 is the front card, n-1 the back of the deck. Waiting cards peek out above the
      // front one, fanned a little left and right.
      const back = n - 1;
      const look = (e: number, w: number) => {
        const fan = e <= 1 ? -e : -1 + (e - 1) * 2; // 0, -1, +1, …
        return {
          x: fan * w * 0.035,
          y: -e * 46,
          scale: 1 - e * 0.07,
          rotation: fan * 2.4,
          opacity: 1 - e * 0.2,
          blur: e * 0.9,
          sat: 1 - Math.min(e, 1) * 0.35,
        };
      };

      const place = (p: number) => {
        const w = cards[0].offsetWidth;
        let front = 0;
        cards.forEach((card, i) => {
          const d = i - p;
          let v, z;
          if (d >= 0) {
            v = look(Math.min(d, back), w);
            z = 100 - Math.round(d * 10);
          } else if (d > -1) {
            // Leaving: slide out to the side, then tuck in at the back of the deck.
            const t = -d, arc = Math.sin(Math.PI * t);
            v = look(t * back, w);
            v.x += arc * w * 0.62;
            v.y += arc * 18;
            v.rotation += arc * 7;
            v.opacity = Math.max(v.opacity, 1 - t * 0.5);
            z = t < 0.5 ? 200 : 100 - back * 10 - 1;
          } else {
            // Already read: waits in the deck and moves forward again as the others pass.
            const e = d + n;
            v = look(e, w);
            z = 100 - Math.round(e * 10);
          }
          const isFront = Math.abs(d) < 0.5;
          if (isFront) front = i;
          gsap.set(card, {
            x: v.x, y: v.y, scale: v.scale, rotation: v.rotation, opacity: v.opacity, zIndex: z,
            filter: `blur(${v.blur.toFixed(2)}px) saturate(${v.sat.toFixed(2)})`,
          });
          card.classList.toggle("is-front", isFront);
          if (isFront) card.removeAttribute("data-cursor");
          else card.setAttribute("data-cursor", "Read");
        });
        dots.forEach((dot, i) => {
          dot.classList.toggle("is-on", i === front);
          dot.style.setProperty("--fill", String(gsap.utils.clamp(0, 1, 1 - Math.abs(i - p))));
        });
      };

      const state = { raw: 0 };
      const tween = gsap.to(state, {
        raw: n - 1,
        ease: "none",
        onUpdate: () => place(settle(state.raw)),
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${(n - 1) * window.innerHeight * 0.9}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          onRefresh: () => place(settle(state.raw)),
        },
      });
      place(0);

      goTo.current = (i: number) => {
        const st = tween.scrollTrigger;
        if (!st) return;
        scrollTo(st.start + (i / (n - 1)) * (st.end - st.start) + 1, { duration: 1.2 });
      };
      const onClick = (e: MouseEvent) => {
        const card = (e.target as HTMLElement).closest<HTMLElement>(".tm-card");
        if (card && !card.classList.contains("is-front")) goTo.current(cards.indexOf(card));
      };
      list.addEventListener("click", onClick);

      return () => {
        list.removeEventListener("click", onClick);
        section.classList.remove("tm-pinned");
        list.classList.remove("tm-stacked");
        cards.forEach((c) => { c.classList.remove("is-front"); c.removeAttribute("data-cursor"); });
        gsap.set(cards, { clearProps: "transform,opacity,filter,zIndex" });
        goTo.current = () => {};
      };
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [items.length] });

  // Re-measure once fonts settle: the pinned height depends on the quote line lengths.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  if (!items.length) return null;
  return (
    <section id="recommendations" ref={root} className="tm-section relative border-t hairline py-[clamp(88px,10vw,140px)]">
      <div className="container-x">
        <SectionHeading index="10" label="Recommendations" title={<>In other people&apos;s <span className="serif-accent font-normal">words.</span></>} />
        <ul className="tm-list mt-14 grid gap-4 md:grid-cols-3">
          {items.map((t, i) => (
            <li
              key={t.quote}
              style={{ ["--i" as string]: i }}
              className="tm-card glass relative flex flex-col overflow-hidden rounded-[28px] p-7"
            >
              {/* Same texture as the Experience cards: soft accent glows under a fine dot grid. */}
              <div className="tm-tex pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />
                <div className="absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-accent-2/10 blur-3xl" />
                <div className="tm-dots absolute inset-0 opacity-[0.6] [background-image:radial-gradient(color-mix(in_srgb,var(--fg)_14%,transparent)_1px,transparent_1.2px)] [background-size:18px_18px]" />
              </div>
              <span className="tm-mark serif-accent pointer-events-none relative block h-10 origin-bottom-left select-none text-[72px] leading-none text-accent/80" aria-hidden="true">“</span>
              <p className="tm-quote serif-accent relative mt-3 text-[22px] leading-snug text-ink/90">
                {clean(t.quote)}”{isSample(t.quote) ? <SampleTag label={tagLabel(t.quote)} /> : null}
              </p>
              <div className="relative mt-auto pt-8">
                <span className="tm-line mb-4 block h-px w-12 origin-left bg-accent/60" aria-hidden="true" />
                <div className="tm-who">
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-sm text-muted">{t.role}{t.relation ? ` · ${t.relation}` : ""}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {items.length > 1 ? (
          <nav className="tm-nav mt-10 items-center justify-center gap-2" aria-label="Recommendations">
            {items.map((t, i) => (
              <button
                key={t.name}
                type="button"
                onClick={() => goTo.current(i)}
                className="tm-dot group relative overflow-hidden rounded-full border border-fg/10 px-4 py-2 text-xs text-muted transition-colors hover:text-ink"
                aria-label={`Show ${t.name}'s recommendation`}
              >
                <span className="tm-dot-fill pointer-events-none absolute inset-0 origin-left bg-accent/10" aria-hidden="true" />
                <span className="relative font-mono tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="relative ml-2">{t.name}</span>
              </button>
            ))}
          </nav>
        ) : null}
      </div>
    </section>
  );
}
