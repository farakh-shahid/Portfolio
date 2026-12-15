"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText };

/**
 * SplitText masks use overflow:hidden, which crops descenders ("g", "y") and the overhang of
 * italic serif letters. Give each mask some breathing room, offset by negative margins so the
 * layout doesn't move.
 */
export function padMasks(masks: Element[] | undefined) {
  masks?.forEach((m) => {
    const el = m as HTMLElement;
    el.style.padding = "0.04em 0.1em 0.22em";
    el.style.margin = "-0.04em -0.1em -0.22em";
  });
}
