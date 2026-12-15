"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@final/lib/gsap";

/** Dot + trailing ring cursor. Grows over links/buttons, shows a label over [data-cursor] targets. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const d = dot.current!, r = ring.current!, l = label.current!;
    document.documentElement.classList.add("has-cursor");
    gsap.set([d, r], { xPercent: -50, yPercent: -50, opacity: 1 });
    const dx = gsap.quickTo(d, "x", { duration: 0.12 }), dy = gsap.quickTo(d, "y", { duration: 0.12 });
    const rx = gsap.quickTo(r, "x", { duration: 0.45 }), ry = gsap.quickTo(r, "y", { duration: 0.45 });

    const move = (e: PointerEvent) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); };
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("a, button, [data-cursor]");
      const text = t?.dataset.cursor ?? "";
      l.textContent = text;
      gsap.to(r, { width: text ? 96 : t ? 54 : 34, height: text ? 96 : t ? 54 : 34, duration: 0.35 });
      r.style.backgroundColor = text ? "var(--accent)" : "transparent";
      gsap.to(d, { scale: t ? 0 : 1, duration: 0.25 });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div className="cursor-ui pointer-events-none fixed inset-0 z-[100]" aria-hidden="true">
      <div ref={ring} className="absolute left-0 top-0 flex h-[34px] w-[34px] items-center justify-center rounded-full border border-accent/60 opacity-0 transition-[background-color] duration-300">
        <span ref={label} className="font-mono text-[11px] font-medium text-bg" />
      </div>
      <div ref={dot} className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-accent opacity-0" />
    </div>
  );
}
