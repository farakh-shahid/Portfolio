"use client";

import Lenis from "lenis";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { projects, siteSettings } from "@/lib/content";

type Overlay = { kind: "case"; slug: string } | { kind: "resume" } | null;

type AppCtx = {
  scrollTo: (target: string | number, opts?: { duration?: number }) => void;
  overlay: Overlay;
  openCase: (slug: string) => void;
  openResume: () => void;
  closeOverlay: () => void;
  lockScroll: (locked: boolean) => void;
};

const Ctx = createContext<AppCtx | null>(null);

export const useApp = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside <Providers>");
  return v;
};

/** Hash routing is used where real paths can't be pushed (the hosted preview). Real deploys use /work/<slug>/. */
const HASH_ROUTES = process.env.NEXT_PUBLIC_HASH_ROUTES === "1";
const isSlug = (slug: string) => projects.some((p) => p.slug === slug);

/**
 * Overlay state from the URL. On the home page, `/work/<slug>/` (pushed when a case study opens)
 * and the legacy `#case-<slug>` both open the case-study overlay; `#resume-full` opens the resume.
 * On the standalone /work pages (no #projects section) nothing opens as an overlay.
 */
function overlayFromLocation(): Overlay {
  const h = window.location.hash.replace(/^#/, "");
  if (h === "resume-full") return { kind: "resume" };
  if (!document.getElementById("projects")) return null;
  if (h.startsWith("case-") && isSlug(h.slice(5))) return { kind: "case", slug: h.slice(5) };
  const m = window.location.pathname.match(/\/work\/([^/]+)\/?$/);
  if (m && isSlug(m[1])) return { kind: "case", slug: m[1] };
  return null;
}

export default function Providers({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);

  // Smooth scrolling (Lenis) driven by GSAP's ticker so ScrollTrigger stays in sync.
  useEffect(() => {
    if (prefersReducedMotion() || siteSettings.smoothScroll === "off") return;
    // Light smoothing: a high lerp keeps the wheel responsive; touch devices keep native scrolling.
    const lenis = new Lenis({ lerp: 0.16, smoothWheel: true, wheelMultiplier: 1 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Refresh trigger positions once fonts/images settle.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => {});
    return () => window.removeEventListener("load", refresh);
  }, []);

  // Safety net: if anything changes the page height after load (a panel opening, content that
  // loads late), every pinned section further down would start at a stale position and jerk.
  // Re-measure once the height has settled. Pin spacers change the height during a refresh, so
  // changes made while ScrollTrigger is refreshing are ignored.
  useEffect(() => {
    let last = document.documentElement.scrollHeight;
    let timer = 0;
    let refreshing = false;
    const onInit = () => { refreshing = true; };
    const onDone = () => { refreshing = false; last = document.documentElement.scrollHeight; };
    ScrollTrigger.addEventListener("refreshInit", onInit);
    ScrollTrigger.addEventListener("refresh", onDone);
    const ro = new ResizeObserver(() => {
      const h = document.documentElement.scrollHeight;
      if (h === last || refreshing) { last = h; return; }
      last = h;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { ScrollTrigger.refresh(); last = document.documentElement.scrollHeight; }, 250);
    });
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
      ScrollTrigger.removeEventListener("refreshInit", onInit);
      ScrollTrigger.removeEventListener("refresh", onDone);
    };
  }, []);

  // URL ⇄ overlay sync (deep links + browser back button).
  useEffect(() => {
    const sync = () => setOverlay(overlayFromLocation());
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  const push = (url: string) => {
    try { history.pushState(null, "", url); } catch { /* sandboxed frames may refuse history writes */ }
  };
  const homeUrl = () => (HASH_ROUTES ? window.location.pathname + window.location.search : "/");

  const scrollTo = useCallback((target: string | number, opts?: { duration?: number }) => {
    const el = typeof target === "string" ? document.getElementById(target) : null;
    const dest = typeof target === "number" ? target : el;
    if (dest === null) return;
    if (lenisRef.current) lenisRef.current.scrollTo(dest, { offset: typeof target === "string" ? -72 : 0, duration: opts?.duration ?? 1.4 });
    else if (typeof dest === "number") window.scrollTo({ top: dest, behavior: "smooth" });
    else dest.scrollIntoView({ behavior: "smooth" });
  }, []);

  const lockScroll = useCallback((locked: boolean) => {
    if (lenisRef.current) {
      if (locked) lenisRef.current.stop();
      else lenisRef.current.start();
    }
    document.documentElement.style.overflow = locked ? "hidden" : "";
  }, []);

  const value = useMemo<AppCtx>(
    () => ({
      scrollTo,
      overlay,
      lockScroll,
      openCase: (slug) => {
        setOverlay({ kind: "case", slug });
        push(HASH_ROUTES ? `#case-${slug}` : `/work/${slug}/`);
      },
      openResume: () => {
        setOverlay({ kind: "resume" });
        push(`${window.location.pathname}${window.location.search}#resume-full`);
      },
      closeOverlay: () => {
        setOverlay(null);
        // Home page: back to "/" (case studies pushed /work/<slug>/). Standalone pages: just drop the hash.
        push(document.getElementById("projects") ? homeUrl() : window.location.pathname + window.location.search);
      },
    }),
    [overlay, scrollTo, lockScroll],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
