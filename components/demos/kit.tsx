"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/** Shared plumbing for the product prototypes: props, visibility, scaling and the illustrative label. */

export type DemoMode = "card" | "full";
export type DemoProps = { mode: DemoMode; active: boolean; tab?: string };

/** True while the element is on screen — demos pause their timers when it's false. */
export function useInView<T extends Element>(ref: RefObject<T | null>, margin = "0px") {
  const [inView, setInView] = useState(false);
  // Measure once before the first paint, so a remounted window that is already on screen renders its
  // content immediately instead of flashing an empty frame while the observer's first callback is pending.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const m = parseFloat(margin) || 0;
    const r = el.getBoundingClientRect();
    if (r.bottom > -m && r.top < window.innerHeight + m) setInView(true);
  }, [ref, margin]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}

/** setInterval that only runs while `on` is true. */
export function useTicker(fn: () => void, ms: number, on: boolean) {
  const saved = useRef(fn);
  saved.current = fn;
  useEffect(() => {
    if (!on) return;
    const id = window.setInterval(() => saved.current(), ms);
    return () => window.clearInterval(id);
  }, [ms, on]);
}

/** Renders children at a fixed design size and scales them to fit the box (used inside the cards). */
export function Scaled({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setS(Math.min(el.clientWidth / w, el.clientHeight / h));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h]);
  return (
    <div ref={box} className="relative h-full w-full">
      <div
        className="absolute left-1/2 top-1/2"
        style={{ width: w, height: h, transform: `translate(-50%, -50%) scale(${s || 0.001})`, opacity: s ? 1 : 0, transition: "opacity .4s ease" }}
      >
        {children}
      </div>
    </div>
  );
}

/** Label every demo carries so nobody mistakes it for a production screenshot. */
export function IllustrativeTag({ className = "" }: { className?: string }) {
  return <span className={`font-mono text-[10px] uppercase tracking-wide text-dim ${className}`}>Fictional product · sample data</span>;
}

