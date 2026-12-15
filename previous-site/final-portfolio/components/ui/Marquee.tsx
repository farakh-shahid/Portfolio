"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";

/**
 * Infinite skills ticker. Drifts slowly; on hover it eases down to a crawl and an accent spotlight
 * follows the pointer (the word under it in the accent colour, its neighbours slightly brighter). Decorative, so it stays
 * hidden from screen readers — the same skills are listed in the Expertise cards above.
 */
export default function Marquee({ items, seconds = 75 }: { items: string[]; seconds?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!track.current || prefersReducedMotion()) return;
      const loop = gsap.to(track.current, { xPercent: -50, duration: seconds, ease: "none", repeat: -1 });
      const el = root.current!;
      const slow = () => gsap.to(loop, { timeScale: 0.25, duration: 0.8, ease: "power2.out", overwrite: true });
      const resume = () => gsap.to(loop, { timeScale: 1, duration: 1.2, ease: "power2.inOut", overwrite: true });
      el.addEventListener("pointerenter", slow);
      el.addEventListener("pointerleave", resume);
      return () => {
        el.removeEventListener("pointerenter", slow);
        el.removeEventListener("pointerleave", resume);
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="marquee group/mq mt-24 overflow-hidden border-y hairline py-6" aria-hidden="true">
      <div ref={track} className="flex w-max gap-10 will-change-transform">
        {[...items, ...items].map((m, i) => (
          <span
            key={i}
            className="mq-item group/item flex items-center gap-10 whitespace-nowrap text-[clamp(22px,3vw,40px)] font-semibold tracking-[-0.03em]"
          >
            <span className="mq-word">{m}</span>
            <span className="mq-dot h-2 w-2 rounded-full" />
          </span>
        ))}
      </div>
    </div>
  );
}
