"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useApp } from "@/components/Providers";
import { IllustrativeTag, type DemoProps } from "@/components/demos/kit";

/**
 * Registry of the product prototypes, the window chrome they sit in, and the full-screen modal.
 * Every prototype is a fictional product built for this portfolio with sample data — never a production screenshot.
 */

/** Loaders for each product, so they can be fetched ahead of time (see preloadDemos). */
const LOAD = {
  tessera: () => import("@/components/products/Tessera"),
  heliograph: () => import("@/components/products/Heliograph"),
  cadence: () => import("@/components/products/Cadence"),
  corpus: () => import("@/components/products/Corpus"),
  relay: () => import("@/components/products/Relay"),
  runway: () => import("@/components/products/Runway"),
  meridian: () => import("@/components/products/Meridian"),
} as const;

type DemoModule = { default: ComponentType<DemoProps> };
const cache: Partial<Record<keyof typeof LOAD, ComponentType<DemoProps>>> = {};
const fetchDemo = (k: keyof typeof LOAD) => (LOAD[k]() as Promise<DemoModule>).then((m) => (cache[k] = m.default));

/**
 * Client-only, code-split product component. Unlike next/dynamic, once a product has been fetched
 * (by preloadDemos or an earlier view) it renders on the very first frame, with no empty window.
 */
function lazyDemo(k: keyof typeof LOAD): ComponentType<DemoProps> {
  function Demo(props: DemoProps) {
    const [C, setC] = useState<ComponentType<DemoProps> | undefined>(() => cache[k]);
    useEffect(() => {
      if (C) return;
      let live = true;
      fetchDemo(k).then((c) => { if (live) setC(() => c); }).catch(() => {});
      return () => { live = false; };
    }, [C]);
    return C ? <C {...props} /> : null;
  }
  Demo.displayName = `Demo(${k})`;
  return Demo;
}

export type Screen = { id: string; label: string };
export type DemoEntry = { name: string; url: string; C: ComponentType<DemoProps>; screens: Screen[] };
const sc = (...x: [string, string][]): Screen[] => x.map(([id, label]) => ({ id, label }));

/** Each product's screens, in order. `id` is passed to the product as its starting `tab`. */
export const DEMOS: Record<string, DemoEntry> = {
  tessera: { name: "Tessera", url: "admin.tessera.example/dashboards", C: lazyDemo("tessera"), screens: sc(["energy", "Energy dashboard"], ["meetings", "Meetings dashboard"], ["ai", "AI platform dashboard"], ["hospital", "Hospital dashboard"], ["charts", "Chart library"], ["tables", "Data tables"]) },
  heliograph: { name: "Heliograph", url: "app.heliograph.example/fleet", C: lazyDemo("heliograph"), screens: sc(["fleet", "Fleet map"], ["site", "Site & tracker array"], ["analytics", "Analytics"], ["alerts", "Alerts"]) },
  cadence: { name: "Cadence", url: "cadence.example/library", C: lazyDemo("cadence"), screens: sc(["m1", "Meeting & transcript"], ["actions", "Action items"], ["search", "Search every meeting"], ["analytics", "Team insights"]) },
  corpus: { name: "Corpus", url: "corpus.example/lab", C: lazyDemo("corpus"), screens: sc(["playground", "Retrieval lab"], ["kb", "Knowledge bases & ingestion"], ["evals", "Evaluations"]) },
  relay: { name: "Relay", url: "relay.example/workflows/vendor-onboarding", C: lazyDemo("relay"), screens: sc(["canvas", "Workflow · needs approval"], ["retry", "Workflow · tool failure + retry"], ["blocked", "Workflow · permission blocked"], ["runs", "Run history"], ["approvals", "Approvals inbox"]) },
  runway: { name: "Runway", url: "runway.example/releases", C: lazyDemo("runway"), screens: sc(["release", "Release pipeline"], ["blocked", "Blocked deploy"], ["reliability", "Error budget & incidents"]) },
  meridian: { name: "Meridian Chart", url: "meridian.example/chart", C: lazyDemo("meridian"), screens: sc(["schedule", "Clinic schedule"], ["summary", "Patient summary"], ["info", "Patient information"], ["insurance", "Insurance & consents"], ["labs", "Labs & results"], ["meds", "Medications"], ["notes", "Notes & care plan"]) },
};

const FAMILIES: [string, string[]][] = [
  ["Plus Jakarta Sans", ["400", "500", "600", "700", "800"]],
  ["IBM Plex Sans", ["400", "600"]], ["IBM Plex Mono", ["400"]], ["DM Sans", ["400", "600"]],
  ["Space Grotesk", ["400", "600"]], ["JetBrains Mono", ["400", "500"]], ["Sora", ["400", "600"]],
  ["Manrope", ["400", "600"]], ["Source Sans 3", ["400", "600"]],
];
type Idle = (cb: () => void, o?: { timeout: number }) => number;
/** Run `fn` when the browser is idle (or soon, where requestIdleCallback is missing). */
export const whenIdle = (fn: () => void, timeout = 1500) => {
  const ric = typeof window !== "undefined" ? (window as Window & { requestIdleCallback?: Idle }).requestIdleCallback : undefined;
  if (ric) ric(fn, { timeout }); else window.setTimeout(fn, 200);
};

let preloaded = false;
let ready: () => void = () => {};
/** Resolves once every product's code and fonts have been fetched by preloadDemos. */
export const demosReady: Promise<void> = new Promise((r) => { ready = r; });
/**
 * Fetch every product's code and fonts in the background, so switching products shows a finished
 * window straight away instead of an empty frame while a chunk and its typeface download.
 * One product per idle period: evaluating all of them at once used to cost ~170ms of frames,
 * which a visitor felt as stutter if it happened while they were scrolling.
 */
export function preloadDemos() {
  if (preloaded || typeof window === "undefined") return;
  preloaded = true;
  const keys = Object.keys(LOAD) as (keyof typeof LOAD)[];
  const next = (i: number) => {
    if (i >= keys.length) {
      Promise.all(FAMILIES.flatMap(([f, ws]) => ws.map((w) => document.fonts?.load(`${w} 13px "${f}"`).catch(() => null))))
        .finally(() => ready());
      return;
    }
    whenIdle(() => { fetchDemo(keys[i]).catch(() => null).finally(() => next(i + 1)); });
  };
  next(0);
}

export const hasDemo = (slug: string) => slug in DEMOS;

export function Chrome({ title, url, onExpand, onClose, children }: { title: string; url?: string; onExpand?: () => void; onClose?: () => void; children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[22px] border border-fg/10 bg-bg shadow-[0_30px_80px_-30px_rgba(0,0,0,0.35)]">
      <div className="flex items-center justify-between gap-3 border-b border-fg/10 bg-fg/[0.025] px-4 py-2">
        <div className="flex items-center gap-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-fg/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-fg/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-fg/15" />
          </span>
          <span className="font-mono text-[11px] text-muted"><span className="text-ink/80">{title}</span>{url ? <span className="hidden sm:inline"> · {url}</span> : null}</span>
        </div>
        <div className="flex items-center gap-3">
          <IllustrativeTag className="hidden sm:inline" />
          {onExpand ? (
            <button type="button" onClick={onExpand} className="rounded-full border border-fg/15 px-3 py-1 text-[11.5px] font-medium text-ink transition-colors hover:border-accent hover:text-accent">
              Open full screen ↗
            </button>
          ) : null}
          {onClose ? (
            <button type="button" onClick={onClose} aria-label="Close demo" className="grid h-8 w-8 place-items-center rounded-full border border-fg/15 text-ink transition-colors hover:border-accent hover:text-accent">✕</button>
          ) : null}
        </div>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}

const isEditable = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
};

export function DemoModal({ name, url, C, tab, screens = [], onClose }: { name: string; url?: string; C: ComponentType<DemoProps>; tab?: string; screens?: Screen[]; onClose: () => void }) {
  const { lockScroll } = useApp();
  const shell = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const n = screens.length;
  const [i, setI] = useState(() => Math.max(0, screens.findIndex((s) => s.id === tab)));
  // The outgoing screen stays rendered while the new one slides in, so the window is never empty.
  const [out, setOut] = useState<{ k: number; dir: number; key: number } | null>(null);
  const cur = screens[i];

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (prefersReducedMotion() || !shell.current) return onClose();
    gsap.to(card.current, { y: 24, scale: 0.96, opacity: 0, duration: 0.35, ease: "power2.in" });
    gsap.to(shell.current, { opacity: 0, duration: 0.35, ease: "power2.in", onComplete: onClose });
  };

  const to = (next: number, dirHint?: number) => {
    if (n < 2 || next === i) return;
    const dir = dirHint ?? (next > i ? 1 : -1);
    if (!prefersReducedMotion()) setOut({ k: i, dir, key: Date.now() });
    setI(next);
  };
  const go = (step: number) => to((i + step + n) % n, step);
  const goRef = useRef(go);
  goRef.current = go;

  useEffect(() => {
    if (!out) return;
    const id = window.setTimeout(() => setOut(null), 860);
    return () => window.clearTimeout(id);
  }, [out]);

  useLayoutEffect(() => {
    strip.current?.querySelector<HTMLElement>(`[data-screen="${i}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [i]);

  useEffect(() => {
    // If something else (a case-study overlay) already locked scrolling, leave it locked on close.
    const wasLocked = document.documentElement.style.overflow === "hidden";
    lockScroll(true);
    const prev = document.activeElement as HTMLElement | null;
    card.current?.focus();
    if (!prefersReducedMotion()) {
      gsap.fromTo(shell.current, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" });
      gsap.fromTo(card.current, { y: 30, scale: 0.94, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: "power3.out" });
    }
    // Capture phase + stop: Esc closes only this demo, not a case-study overlay underneath it.
    // ← / → move between screens unless the visitor is typing or using a control that needs arrows.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopImmediatePropagation(); close(); return; }
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !isEditable(e.target) && !e.altKey && !e.metaKey && !e.ctrlKey) {
        e.preventDefault(); e.stopImmediatePropagation(); goRef.current(e.key === "ArrowLeft" ? -1 : 1);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => { window.removeEventListener("keydown", onKey, true); if (!wasLocked) lockScroll(false); prev?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createPortal(
    <div ref={shell} className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-3 bg-bg/70 p-3 backdrop-blur-md sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }} data-lenis-prevent>
      <div ref={card} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`${name}: fictional product prototype`} className={`${n > 1 ? "h-[min(82vh,780px)]" : "h-[min(88vh,820px)]"} w-[min(96vw,1240px)] outline-none`}>
        <Chrome title={name} url={cur ? cur.label : url} onClose={close}>
          <div className="h-full overflow-auto">
            <div ref={stage} className="relative h-full min-h-[640px] min-w-[1040px] overflow-hidden">
              {out ? (
                <div key={`out-${out.key}`} aria-hidden="true" className="dm-out pointer-events-none absolute inset-0" style={{ ["--dir" as string]: out.dir }}>
                  <C key={screens[out.k].id} mode="full" active={false} tab={screens[out.k].id} />
                </div>
              ) : null}
              <div key={cur?.id ?? "main"} className={`${out ? "dm-in" : ""} absolute inset-0`} style={{ ["--dir" as string]: out?.dir ?? 1 }}>
                <C mode="full" active tab={cur?.id ?? tab} />
              </div>
            </div>
          </div>
        </Chrome>
      </div>
      {n > 1 ? (
        <nav className="flex w-[min(96vw,1240px)] items-center gap-2" aria-label={`${name} screens`} onMouseDown={(e) => e.stopPropagation()}>
          <button type="button" onClick={() => go(-1)} aria-label="Previous screen" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-fg/15 bg-bg text-ink shadow-lg transition-colors hover:border-accent hover:text-accent">‹</button>
          <div ref={strip} className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto rounded-full border border-fg/10 bg-bg/90 p-1 shadow-lg [scrollbar-width:none]" role="tablist">
            {screens.map((s, k) => (
              <button key={s.id} data-screen={k} type="button" role="tab" aria-selected={k === i} onClick={() => to(k)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[12.5px] font-medium transition-colors ${k === i ? "bg-ink text-bg" : "text-muted hover:bg-fg/[0.06] hover:text-ink"}`}>
                <span className={`font-mono text-[10.5px] ${k === i ? "opacity-70" : "text-dim"}`}>{String(k + 1).padStart(2, "0")}</span>{s.label}
              </button>
            ))}
          </div>
          <span className="hidden shrink-0 font-mono text-[11px] text-dim sm:inline">← → to switch</span>
          <button type="button" onClick={() => go(1)} aria-label="Next screen" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-fg/15 bg-bg text-ink shadow-lg transition-colors hover:border-accent hover:text-accent">›</button>
        </nav>
      ) : null}
      <IllustrativeTag className="absolute bottom-3 left-1/2 -translate-x-1/2 sm:hidden" />
      <style>{`.dm-in { animation: dm-in .85s cubic-bezier(.45,0,.15,1) both; z-index: 1; }
.dm-out { animation: dm-out .75s cubic-bezier(.45,0,.15,1) both; }
@keyframes dm-in { from { transform: translate3d(calc(var(--dir) * 8%), 0, 0); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes dm-out { from { transform: none; opacity: 1; } to { transform: translate3d(calc(var(--dir) * -6%), 0, 0) scale(.98); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .dm-in, .dm-out { animation: none; } }`}</style>
    </div>,
    document.body,
  );
}
