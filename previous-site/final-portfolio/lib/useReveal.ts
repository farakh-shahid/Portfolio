"use client";

import { useGSAP } from "@gsap/react";
import type { RefObject } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@final/lib/gsap";

/**
 * Scroll-triggered reveal for every `[data-reveal]` element inside `scope`.
 * `data-reveal="left"|"right"|"scale"` changes the direction; default rises up.
 */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const els = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      els.forEach((el) => {
        const kind = el.dataset.reveal;
        gsap.set(el, {
          opacity: 0,
          y: kind === "left" || kind === "right" || kind === "scale" ? 0 : 48,
          x: kind === "left" ? -48 : kind === "right" ? 48 : 0,
          scale: kind === "scale" ? 0.94 : 1,
        });
      });
      ScrollTrigger.batch(els, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, x: 0, y: 0, scale: 1, duration: 1.1, stagger: 0.09, ease: "expo.out" }),
      });
    },
    { scope },
  );
}
