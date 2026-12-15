"use client";

import { useGSAP } from "@gsap/react";
import { FileText, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/Providers";
import Magnetic from "@/components/ui/Magnetic";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ThemeStudioButton from "@/components/ui/ThemeStudioButton";
import { LinkedInIcon, GitHubIcon } from "@/components/ui/Icons";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { navItems, profile, siteSettings } from "@/lib/content";

export default function Nav() {
  const { scrollTo, openResume } = useApp();
  const [active, setActive] = useState<string>("home");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const linksRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);

  // Active section tracking + scroll progress bar.
  useEffect(() => {
    // Active section = the last one whose top has crossed 45% of the viewport. Reading live rects
    // (instead of precomputed trigger positions) stays correct around the pinned Projects section.
    const ids = navItems.map((n) => n.id).filter((id) => document.getElementById(id));
    let raf = 0;
    const measure = () => {
      raf = 0;
      const line = window.innerHeight * 0.45;
      let cur = ids[0];
      for (const id of ids) if (document.getElementById(id)!.getBoundingClientRect().top <= line) cur = id;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = ids[ids.length - 1];
      setActive(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    window.addEventListener("scroll", onScroll, { passive: true });
    measure();
    const bar = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${self.progress})`;
        setScrolled(self.scroll() > 24);
      },
    });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); bar.kill(); };
  }, []);

  // Slide the highlight pill under the active link.
  useEffect(() => {
    const wrap = linksRef.current, pill = pillRef.current;
    if (!wrap || !pill) return;
    const link = wrap.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!link) return;
    gsap.to(pill, { x: link.offsetLeft, width: link.offsetWidth, opacity: 1, duration: prefersReducedMotion() ? 0 : 0.55, ease: "expo.out" });
  }, [active]);

  // Entrance.
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    // Starts hidden by CSS while html[data-nav-intro] is set (see the theme init script), so the
    // server-rendered nav doesn't flash before its entrance.
    gsap.from("[data-nav-in]", { y: -24, opacity: 0, duration: 1, stagger: 0.08, delay: 0.9, ease: "expo.out" });
    delete document.documentElement.dataset.navIntro;
  });

  // Mobile menu timeline.
  useGSAP(
    () => {
      menuTl.current = gsap
        .timeline({ paused: true })
        .set(menuRef.current, { display: "flex" })
        .fromTo(menuRef.current, { clipPath: "circle(0% at 100% 0%)" }, { clipPath: "circle(150% at 100% 0%)", duration: 0.8, ease: "power3.inOut" })
        .from(".m-link", { yPercent: 120, opacity: 0, stagger: 0.05, duration: 0.7, ease: "expo.out" }, "-=0.35")
        .from(".m-foot", { opacity: 0, y: 12, duration: 0.5 }, "-=0.4");
    },
    { scope: menuRef },
  );

  useEffect(() => {
    if (!menuTl.current) return;
    if (open) menuTl.current.timeScale(1).play();
    else menuTl.current.timeScale(1.6).reverse();
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    // On standalone pages (e.g. /work/<slug>/) the sections live on the home page.
    if (!document.getElementById(id)) { window.location.href = `/#${id}`; return; }
    scrollTo(id);
  };

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "border-b border-fg/[0.06] bg-bg/70 py-3 backdrop-blur-xl" : "border-b border-transparent py-5"}`}>
        <div ref={progressRef} className="absolute left-0 top-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-accent to-accent-2" />
        <div className="container-x flex items-center justify-between gap-4">
          <button data-nav-in type="button" onClick={() => go("home")} className="group flex shrink-0 items-center gap-3" aria-label="Back to home">
            <span className="glass grid h-10 w-10 place-items-center rounded-xl font-mono text-sm font-semibold tracking-tight text-ink transition-transform duration-500 group-hover:rotate-[8deg]">{profile.monogram}</span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block whitespace-nowrap text-sm font-semibold text-ink">{profile.name}</span>
              <span className="block font-mono text-[11px] text-muted">{profile.title}</span>
            </span>
          </button>

          <nav data-nav-in aria-label="Primary" className={`glass relative hidden rounded-full p-1 transition-shadow duration-500 xl:block ${scrolled ? "shadow-[var(--nav-shadow)]" : ""}`}>
            <div ref={linksRef} className="relative flex items-center">
              <span ref={pillRef} className="absolute left-0 top-0 h-full rounded-full bg-fg/[0.09] opacity-0" aria-hidden="true" />
              {navItems.map((item) => (
                <a
                  key={item.id}
                  data-id={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => { e.preventDefault(); go(item.id); }}
                  aria-current={active === item.id ? "true" : undefined}
                  className={`relative z-10 rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300 ${active === item.id ? "text-ink" : "text-muted hover:text-ink"}`}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          <div data-nav-in className="flex items-center gap-2">
            {/* Below 360px there is no room for both; the studio panel has the same Light / System / Dark choice. */}
            <ThemeToggle className={siteSettings.themeStudio ? "max-[359px]:hidden" : ""} />
            {siteSettings.themeStudio ? <ThemeStudioButton /> : null}
            <Magnetic strength={0.25}>
              <button
                type="button"
                onClick={openResume}
                aria-label="View resume"
                data-cursor="Open"
                className="group flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[13px] font-semibold text-bg transition-colors hover:bg-accent sm:px-5"
              >
                <FileText className="h-4 w-4" />
                <span className="hidden min-[420px]:inline">Resume</span>
              </button>
            </Magnetic>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="glass grid h-11 w-11 place-items-center rounded-full xl:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        ref={menuRef}
        className="fixed inset-0 z-40 hidden flex-col justify-between bg-bg/95 px-6 pb-10 pt-28 backdrop-blur-xl xl:!hidden"
        style={{ clipPath: "circle(0% at 100% 0%)" }}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-1">
          {navItems.map((item, i) => (
            <div key={item.id} className="overflow-hidden">
              <a
                href={`#${item.id}`}
                onClick={(e) => { e.preventDefault(); go(item.id); }}
                className={`m-link flex items-baseline gap-4 py-1.5 text-[clamp(32px,9vw,56px)] font-semibold tracking-[-0.03em] ${active === item.id ? "text-accent" : "text-ink"}`}
              >
                <span className="font-mono text-xs text-dim">0{i + 1}</span>
                {item.label}
              </a>
            </div>
          ))}
        </nav>
        <div className="m-foot flex flex-wrap items-center gap-5 text-sm text-muted">
          <a href={`mailto:${profile.email}`} className="hover:text-ink">{profile.email}</a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-ink"><LinkedInIcon className="h-4 w-4" />LinkedIn</a>
          {profile.github ? <a href={profile.github} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-ink"><GitHubIcon className="h-4 w-4" />GitHub</a> : null}
        </div>
      </div>
    </>
  );
}
