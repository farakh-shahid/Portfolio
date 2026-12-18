"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { DEMOS, Chrome, demosReady, whenIdle } from "@/components/demos/ProjectDemo";
import { Scaled, useInView } from "@/components/demos/kit";

/**
 * Product showcase stage, built as a sliding deck. Every screen within two steps of the current one
 * stays mounted; moving to the next screen glides the right-hand screen into the centre while the
 * centre one slides back to the left — nothing unmounts or fades to blank, so there is no blink.
 */

const DW = 1080;
const DH = 680;

/** Offset of a screen from the current one, wrapped so the deck is circular. */
const offset = (k: number, i: number, n: number) => {
  let d = (((k - i) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
};

// Side screens are 36% of the stage wide vs 70% for the centre, centred at 20.5% / 79.5%, a little higher.
const SIDE_SCALE = 36 / 70;
const place = (d: number) => {
  if (d === 0) return { transform: "translate3d(0,0,0) scale(1)", opacity: 1, z: 3 };
  const s = Math.sign(d);
  if (Math.abs(d) === 1) return { transform: `translate3d(${s * 42.1}%, -10.5%, 0) scale(${SIDE_SCALE})`, opacity: 0.55, z: 2 };
  return { transform: `translate3d(${s * 58}%, -12%, 0) scale(0.4)`, opacity: 0, z: 1 };
};

export default function Showcase({ id, stack, screenStack, tab, onExpand, onScreen }: {
  id: string; stack: string[]; screenStack?: Record<string, string[]>; tab?: string; onExpand: (screen: string) => void; onScreen?: (screen: string) => void;
}) {
  const d = DEMOS[id];
  const box = useRef<HTMLDivElement>(null);
  const items = useRef<Record<string, HTMLDivElement | null>>({});
  const lastD = useRef<Record<string, number>>({});
  const inView = useInView(box, "120px");
  // Build the product screens once, in idle time after their code has loaded, and keep them: building
  // them as they scrolled into view cost ~100ms of frames, and it repeated on every pass.
  const [built, setBuilt] = useState(false);
  useEffect(() => { if (inView) setBuilt(true); }, [inView]);
  useEffect(() => {
    let live = true;
    demosReady.then(() => whenIdle(() => { if (live) setBuilt(true); }, 3000));
    return () => { live = false; };
  }, []);
  const screens = d?.screens ?? [];
  const n = screens.length;
  const [i, setI] = useState(() => Math.max(0, screens.findIndex((s) => s.id === tab)));

  const go = (step: number) => {
    if (n < 2) return;
    const next = (i + step + n) % n;
    onScreen?.(screens[next].id);
    setI(next);
  };

  // A screen that wraps around the back of the deck (left ↔ right) must not travel across the stage:
  // snap it, hidden, to the far edge on its new side first, then let it transition into place.
  useLayoutEffect(() => {
    screens.forEach((s, k) => {
      const now = offset(k, i, n);
      const was = lastD.current[s.id];
      lastD.current[s.id] = now;
      const el = items.current[s.id];
      if (!el || was === undefined || Math.sign(was) === Math.sign(now) || (Math.abs(was) < 2 && Math.abs(now) < 2)) return;
      const target = place(now);
      el.style.transition = "none";
      el.style.transform = place(Math.sign(now) * 2).transform;
      el.style.opacity = "0";
      void el.offsetWidth;
      el.style.transition = "";
      el.style.transform = target.transform;
      el.style.opacity = String(target.opacity);
    });
  }, [i, n, screens]);

  if (!d) return null;
  const { C } = d;
  const cur = screens[i];
  const prev = screens[(i - 1 + n) % n];
  const next = screens[(i + 1) % n];

  return (
    <div ref={box} className="sc-stage group/sc relative overflow-hidden rounded-[28px] sm:rounded-[36px]">
      <div className="sc-grid absolute inset-0" aria-hidden="true" />
      <div className="sc-arc absolute left-1/2 top-[34%] h-[120%] w-[130%] -translate-x-1/2 rounded-[50%]" aria-hidden="true" />

      <div className="relative mx-auto aspect-[1080/600] w-full max-sm:aspect-[1080/900]">
        <div className="sc-deck absolute inset-0">
          {screens.map((s, k) => {
            const off = offset(k, i, n);
            if (Math.abs(off) > 2) return null;
            const p = place(off);
            const center = off === 0;
            return (
              <div
                key={s.id}
                ref={(el) => { items.current[s.id] = el; }}
                data-d={off}
                className={`sc-item absolute left-[15%] top-[5%] w-[70%] max-sm:left-[3%] max-sm:top-[4%] max-sm:w-[94%] ${center ? "sc-main" : off === -1 ? "sc-side-l" : off === 1 ? "sc-side-r" : ""}`}
                style={{ aspectRatio: `${DW} / ${DH}`, transform: p.transform, opacity: p.opacity, zIndex: p.z }}
                aria-hidden={!center}
              >
                <div className={center ? "h-full w-full" : "pointer-events-none h-full w-full"}>
                  <Scaled w={DW} h={DH}>
                    <Chrome title={d.name} url={s.label} onExpand={center ? () => onExpand(s.id) : undefined}>
                      {built ? <C mode="full" active={center && inView} tab={s.id} /> : null}
                    </Chrome>
                  </Scaled>
                </div>
                {!center && Math.abs(off) === 1 ? (
                  <button type="button" tabIndex={-1} onClick={() => go(off)} className="absolute inset-0 z-10 cursor-pointer rounded-[22px]" aria-label={s.label} />
                ) : null}
              </div>
            );
          })}

          {/* Screen HUD over the centre window. */}
          {n > 1 ? (
            <div className="pointer-events-none absolute left-[15%] top-[5%] z-[4] w-[70%] max-sm:left-[3%] max-sm:top-[4%] max-sm:w-[94%]" style={{ aspectRatio: `${DW} / ${DH}` }}>
              <div className="sc-hud absolute inset-x-0 bottom-[5%] flex justify-center">
                <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-[#0b0e18]/85 p-1 text-white shadow-2xl backdrop-blur-md">
                  <button type="button" onClick={() => go(-1)} aria-label={`Previous screen: ${prev.label}`} className="grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-white/15 max-sm:hidden"><ChevronLeft className="h-4 w-4" /></button>
                  <div className="flex items-center gap-2 px-1.5 max-sm:hidden">
                    <span className="flex gap-1" aria-hidden="true">
                      {screens.map((s, k) => <span key={s.id} className={`h-1.5 rounded-full transition-all duration-500 ${k === i ? "w-4 bg-white" : "w-1.5 bg-white/35"}`} />)}
                    </span>
                    <span className="relative inline-grid whitespace-nowrap text-[12px] font-medium" aria-live="polite">
                      <span key={cur.id} className="sc-label"><span className="font-mono text-white/55">{i + 1}/{n}</span> {cur.label}</span>
                    </span>
                  </div>
                  <button type="button" onClick={() => go(1)} aria-label={`Next screen: ${next.label}`} className="grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-white/15 max-sm:hidden"><ChevronRight className="h-4 w-4" /></button>
                  <button type="button" onClick={() => onExpand(cur.id)} className="ml-1 flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-[#0b0e18] max-sm:ml-0">View <ArrowUpRight className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Big side arrows over the side screens. */}
        {n > 1 ? (
          <>
            <button type="button" onClick={() => go(-1)} aria-label={`Previous screen: ${prev.label}`} className="sc-arrow sc-prev absolute left-[15%] top-[36%] z-20 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full border border-white/20 bg-[#0b0e18]/75 text-white shadow-2xl backdrop-blur-md max-sm:left-[8%] max-sm:top-[30%] max-sm:h-9 max-sm:w-9"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => go(1)} aria-label={`Next screen: ${next.label}`} className="sc-arrow sc-next absolute right-[15%] top-[36%] z-20 grid h-12 w-12 translate-x-1/2 place-items-center rounded-full border border-white/20 bg-[#0b0e18]/75 text-white shadow-2xl backdrop-blur-md max-sm:right-[8%] max-sm:top-[30%] max-sm:h-9 max-sm:w-9"><ChevronRight className="h-5 w-5" /></button>
          </>
        ) : null}

        {/* Stack bar */}
        {/* Stack bar: follows the screen. Chips that stay put don't move; new ones fade in. */}
        <div
          className="sc-bar absolute bottom-[4%] left-1/2 z-[5] flex w-[62%] -translate-x-1/2 flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-2xl border border-fg/10 bg-panel px-5 py-3 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)] max-sm:w-[92%] max-sm:gap-x-3 max-sm:px-3"
          title={screenStack ? "What I use for this kind of screen in production. The prototype itself is React + TypeScript with hand-built SVG charts." : undefined}
        >
          {screenStack?.[cur.id] ? <span className="font-mono text-[clamp(9px,0.8vw,11px)] uppercase tracking-[0.12em] text-accent max-sm:hidden">Production stack</span> : null}
          {(screenStack?.[cur.id] ?? stack).slice(0, 6).map((t, k) => (
            <span key={`${cur.id}-${t}`} style={{ ["--k" as string]: k }} className="sc-chip font-mono text-[clamp(10px,1vw,13px)] font-medium tracking-tight text-ink/80">{t}</span>
          ))}
          <span className="sr-only" aria-live="polite">{`${cur.label}: ${(screenStack?.[cur.id] ?? stack).slice(0, 6).join(", ")}`}</span>
        </div>
      </div>
    </div>
  );
}
