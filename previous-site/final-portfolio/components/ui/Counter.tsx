"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@final/lib/gsap";
import type { Stat } from "@final/lib/content";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/** Counts up once when scrolled into view; renders the final value for no-JS/reduced motion. */
export default function Counter({ stat }: { stat: Stat }) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = stat.display ?? `${stat.prefix ?? ""}${fmt(stat.value)}${stat.suffix ?? ""}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || stat.display || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const obj = { v: 0 };
    el.textContent = `${stat.prefix ?? ""}0${stat.suffix ?? ""}`;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 90%",
      once: true,
      onEnter: () =>
        gsap.to(obj, {
          v: stat.value,
          duration: 2,
          ease: "power2.out",
          onUpdate: () => { el.textContent = `${stat.prefix ?? ""}${fmt(obj.v)}${stat.suffix ?? ""}`; },
        }),
    });
    return () => st.kill();
  }, [stat]);

  return <span ref={ref}>{final}</span>;
}
