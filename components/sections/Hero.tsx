"use client";

import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowUpRight, FileText, Mail } from "lucide-react";
import { useRef } from "react";
import { useApp } from "@/components/Providers";
import Magnetic from "@/components/ui/Magnetic";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/Icons";
import HeroVisual from "@/components/hero/HeroVisual";
import { gsap, ScrollTrigger, SplitText, padMasks, prefersReducedMotion } from "@/lib/gsap";
import { heroProof, profile, rotatingWords } from "@/lib/content";

export default function Hero() {
  const { scrollTo, openResume, openCase } = useApp();
  const root = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();

      // Rotating capability word.
      const words = gsap.utils.toArray<HTMLElement>(".rot-word");
      if (!reduced && words.length) {
        gsap.set(words, { yPercent: 110, opacity: 0 });
        gsap.set(words[0], { yPercent: 0, opacity: 1 });
        const tl = gsap.timeline({ repeat: -1, delay: 2.6 });
        words.forEach((w, i) => {
          const next = words[(i + 1) % words.length];
          tl.to(w, { yPercent: -110, opacity: 0, duration: 0.6, ease: "power3.in" }, "+=1.6")
            .fromTo(next, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out", immediateRender: false }, "<0.35");
        });
      }
      // The hero starts hidden by CSS (html[data-intro="pending"]) so the server-rendered text never
      // flashes before the entrance. Clear the flag in the same task the timeline sets its start
      // values, so there's no frame where the content is visible.
      const release = () => { delete document.documentElement.dataset.intro; };
      if (reduced || !title.current) { release(); return; }

      // Cinematic entrance: characters rise from masked lines.
      const split = SplitText.create(title.current, { type: "lines,chars", mask: "lines" });
      // Give each line mask room for descenders (the "g" in "engineer"), then
      // drop the masks once the entrance is done so nothing stays clipped.
      padMasks(split.masks);
      release();
      const intro = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: () => split.revert() });
      intro
        .from(".hero-aurora > span", { scale: 0.4, opacity: 0, duration: 2.4, stagger: 0.15, ease: "power2.out" }, 0)
        .from(".hero-eyebrow", { y: 20, opacity: 0, duration: 1 }, 0.25)
        .from(split.chars, { yPercent: 115, rotate: 6, duration: 1.3, stagger: 0.018 }, 0.35)
        .from(".hero-fade", { y: 28, opacity: 0, duration: 1.1, stagger: 0.09 }, 0.95)
        .from(".hero-canvas", { opacity: 0, scale: 0.94, duration: 1.8, ease: "power2.out" }, 0.6);

      // Parallax out on scroll.
      gsap.to(".hero-content", {
        yPercent: -18, opacity: 0.2, ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(".hero-canvas", {
        yPercent: 12, ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      return () => { split.revert(); ScrollTrigger.refresh(); };
    },
    { scope: root },
  );

  return (
    <section id="home" ref={root} className="noise relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28">
      <div className="hero-aurora aurora" aria-hidden="true">
        <span className="orb-1 left-[-10%] top-[-20%] h-[55vw] w-[55vw]" />
        <span className="orb-2 right-[-15%] top-[5%] h-[45vw] w-[45vw]" style={{ animationDelay: "-6s" }} />
        <span className="orb-3 bottom-[-30%] left-[30%] h-[40vw] w-[40vw]" style={{ animationDelay: "-12s" }} />
      </div>
      <div className="grid-bg absolute inset-0" aria-hidden="true" />

      <div className="container-x relative grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16 xl:gap-24">
        <div className="hero-content relative z-10">
          <div className="hero-eyebrow mb-6 flex flex-wrap items-center gap-3">
            <span className="glass flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] text-muted">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-accent" /></span>
              {profile.availability ? <span className="text-accent">{profile.availability}</span> : "Tech Lead @ Terrasmart · leading 10 engineers"}
            </span>
            {profile.availability ? <span className="font-mono text-[11px] text-dim">Tech Lead @ Terrasmart · leading 10 engineers</span> : null}
          </div>

          <h1 ref={title} className="text-[clamp(40px,4.4vw,70px)] font-semibold leading-[0.98] tracking-[-0.055em] text-ink">
            <span className="sm:whitespace-nowrap">Technical Lead &amp;</span>
            <br />
            <span className="text-ink/60 sm:whitespace-nowrap">Software Architect.</span>
            <br />
            <span className="serif-accent mt-2 inline-block text-[0.7em] font-normal leading-[1.02] tracking-[-0.02em] text-accent">distributed IoT and AI platforms.</span>
          </h1>

          <div className="hero-fade mt-6 flex flex-wrap items-baseline gap-x-3 text-[clamp(18px,1.8vw,24px)] text-muted">
            <span>I build</span>
            <span className="relative inline-grid h-[1.3em] min-w-[12ch] overflow-hidden align-bottom text-ink">
              {rotatingWords.map((w, i) => (
                <span key={w} className="rot-word col-start-1 row-start-1 whitespace-nowrap font-medium" style={i === 0 ? undefined : { opacity: 0 }} aria-hidden={i !== 0}>
                  {w}
                </span>
              ))}
            </span>
          </div>

          <p className="hero-fade mt-4 max-w-xl text-[17px] leading-relaxed text-muted [text-wrap:pretty]">{profile.statement}</p>

          <div className="hero-fade mt-7 flex flex-wrap items-center gap-3">
            <Magnetic>
              <button type="button" onClick={() => scrollTo("projects")} data-cursor="Explore" className="group flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-[15px] font-semibold text-bg glow-accent transition-shadow">
                Explore my work
                <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
            </Magnetic>
            <Magnetic>
              <button type="button" onClick={openResume} className="glass group flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold text-ink hover:bg-fg/10">
                <FileText className="h-4 w-4" />
                View resume
              </button>
            </Magnetic>
            <Magnetic>
              <button type="button" onClick={() => scrollTo("contact")} className="group flex items-center gap-1.5 px-4 py-3.5 text-[15px] font-semibold text-ink">
                Let&apos;s talk
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </Magnetic>
          </div>

          <ul id="hero-proof" className="hero-fade mt-7 grid max-w-2xl grid-cols-2 overflow-hidden rounded-2xl border hairline sm:grid-cols-4" aria-label="Key results">
            {heroProof.map((p, i) => (
              <li key={p.label} className={`border-line ${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t sm:border-t-0" : ""} ${i === 2 ? "sm:border-l" : ""}`}>
                <button
                  type="button"
                  onClick={() => (p.target.kind === "case" ? openCase(p.target.id) : scrollTo(p.target.id))}
                  data-cursor="Proof"
                  className="proof-cell group relative flex h-full w-full flex-col items-start px-4 py-3.5 text-left transition-colors hover:bg-fg/[0.04] focus-visible:bg-fg/[0.04]"
                  aria-label={`${p.value} ${p.label} — open ${p.cta}`}
                >
                  <span className="flex w-full items-start justify-between gap-2">
                    <span className="text-[clamp(19px,1.6vw,23px)] font-semibold tracking-[-0.03em] text-ink">{p.value}</span>
                    <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-accent opacity-50 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </span>
                  <span className="mt-1 text-[12.5px] leading-snug text-muted">{p.label}</span>
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <div className="hero-fade mt-8 flex items-center gap-5 text-muted">
            <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="transition-colors hover:text-ink"><LinkedInIcon className="h-5 w-5" /></a>
            {profile.github ? <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub profile" className="transition-colors hover:text-ink"><GitHubIcon className="h-5 w-5" /></a> : null}
            <a href={`mailto:${profile.email}`} aria-label="Email" className="flex items-center gap-2 text-sm transition-colors hover:text-ink"><Mail className="h-5 w-5" /><span className="hidden sm:inline">{profile.email}</span></a>
          </div>
        </div>

        <HeroVisual />
      </div>

      <button type="button" onClick={() => scrollTo("about")} className="hero-fade absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[11px] text-dim md:flex" aria-label="Scroll to About">
        scroll
        <span className="relative h-10 w-px overflow-hidden bg-fg/10"><span className="absolute inset-x-0 top-0 h-4 animate-[scrollcue_1.8s_ease-in-out_infinite] bg-accent" /></span>
      </button>
      <style>{`@keyframes scrollcue{0%{transform:translateY(-100%)}100%{transform:translateY(250%)}}`}</style>
    </section>
  );
}
